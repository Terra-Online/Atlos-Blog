import { providers, tiers, type Entitlement, type PollingProvider, type Sponsor } from './model';

const leaseDurationMs = 30 * 60 * 1_000;

export async function acquireLease(db: D1Database, provider: PollingProvider) {
  const lease = crypto.randomUUID();
  const now = Date.now();
  const result = await db.prepare(`
    INSERT INTO sponsor_poll_state (provider, lease, lease_until) VALUES (?, ?, ?)
    ON CONFLICT (provider) DO UPDATE SET lease = excluded.lease, lease_until = excluded.lease_until
    WHERE sponsor_poll_state.lease_until <= ?
  `).bind(provider, lease, now + leaseDurationMs, now).run();
  return result.meta.changes === 1 ? lease : undefined;
}

export async function releaseLease(db: D1Database, provider: PollingProvider, lease: string) {
  await db.prepare(`
    UPDATE sponsor_poll_state SET lease = NULL, lease_until = 0 WHERE provider = ? AND lease = ?
  `).bind(provider, lease).run();
}

export async function replaceSnapshot(
  db: D1Database, provider: PollingProvider, lease: string, rows: Entitlement[],
) {
  const now = Date.now();
  const currentLease = 'SELECT 1 FROM sponsor_poll_state WHERE provider = ? AND lease = ? AND lease_until > ?';
  const [result] = await db.batch([
    db.prepare(`
      UPDATE sponsor_poll_state SET synced_at = ? WHERE provider = ? AND lease = ? AND lease_until > ?
    `).bind(now, provider, lease, now),
    db.prepare(`
      DELETE FROM sponsor_poll_members WHERE provider = ? AND EXISTS (${currentLease})
    `).bind(provider, provider, lease, now),
    db.prepare(`
      INSERT INTO sponsor_poll_members (provider, source_id, rank)
      SELECT ?, json_extract(value, '$[0]'), json_extract(value, '$[1]')
      FROM json_each(?) WHERE EXISTS (${currentLease})
    `).bind(provider, JSON.stringify(rows.map(({ sourceId, rank }) => [sourceId, rank])), provider, lease, now),
  ]);
  if (result.meta.changes !== 1) throw new Error('Sponsor sync lease expired.');
}

type PatreonTokens = { accessToken: string; refreshToken: string; expiresAt: number };

export function readPatreonTokens(db: D1Database, clientId: string, campaignId: string) {
  return db.prepare(`
    SELECT access_token AS accessToken, refresh_token AS refreshToken, expires_at AS expiresAt
    FROM sponsor_patreon_oauth WHERE client_id = ? AND campaign_id = ?
  `).bind(clientId, campaignId).first<PatreonTokens>();
}

export async function savePatreonTokens(
  db: D1Database, clientId: string, campaignId: string, lease: string, tokens: PatreonTokens,
) {
  const result = await db.prepare(`
    INSERT INTO sponsor_patreon_oauth (client_id, campaign_id, access_token, refresh_token, expires_at)
    SELECT ?, ?, ?, ?, ? WHERE EXISTS (
      SELECT 1 FROM sponsor_poll_state WHERE provider = 'patreon' AND lease = ? AND lease_until > ?
    )
    ON CONFLICT (client_id, campaign_id) DO UPDATE SET access_token = excluded.access_token,
      refresh_token = excluded.refresh_token, expires_at = excluded.expires_at
  `).bind(clientId, campaignId, tokens.accessToken, tokens.refreshToken, tokens.expiresAt, lease, Date.now()).run();
  if (result.meta.changes !== 1) throw new Error('Patreon token refresh lease expired.');
}

function publicAvatar(url: string | null) {
  if (!url || /[\s\\]/u.test(url)) return;
  if (url.startsWith('/') && !url.startsWith('//')) return url;

  const parsed = URL.parse(url);
  if (parsed?.protocol === 'https:' && !parsed.username && !parsed.password) return parsed.href;
}

const entitlements = `
  SELECT provider, source_id, rank FROM sponsor_poll_members
  UNION ALL
  SELECT 'kofi', source_id, rank FROM sponsor_kofi_payments WHERE rank IS NOT NULL
`;

// Unlinked records cannot be deduplicated into people across platforms.
export async function countAnonymousSupport(db: D1Database): Promise<number> {
  const row = await db.prepare(`
    SELECT COUNT(*) AS total FROM (${entitlements}) AS e
    WHERE NOT EXISTS (
      SELECT 1 FROM sponsor_links AS l WHERE l.provider = e.provider AND l.source_id = e.source_id
    )
  `).first<{ total: number }>();
  return row?.total ?? 0;
}

export async function getPublicSponsors(db: D1Database): Promise<Sponsor[]> {
  const { results } = await db.prepare(`
    WITH entitlements AS (${entitlements})
    SELECT people.public_alias AS alias, people.public_avatar_url AS avatar,
           people.public_amount AS amount, people.public_currency AS currency, MAX(entitlements.rank) AS rank,
           GROUP_CONCAT(DISTINCT entitlements.provider) AS providers
    FROM sponsor_people AS people
    JOIN sponsor_links AS links ON people.id = links.person_id
    JOIN entitlements ON links.provider = entitlements.provider AND links.source_id = entitlements.source_id
    GROUP BY people.id
    ORDER BY rank DESC, people.public_alias COLLATE NOCASE, people.id
  `).all<{ alias: string; avatar: string | null; amount: number | null; currency: string | null; rank: number; providers: string }>();

  return results.map((row) => {
    const platforms = row.providers.split(',');
    const avatar = publicAvatar(row.avatar);
    return {
      alias: row.alias,
      ...(avatar ? { avatar } : {}),
      ...(row.amount && row.currency ? { amount: { value: row.amount, currency: row.currency } } : {}),
      tier: tiers[row.rank],
      providers: providers.filter((provider) => platforms.includes(provider)),
    };
  });
}
