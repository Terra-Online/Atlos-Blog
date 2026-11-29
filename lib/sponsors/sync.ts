import { identifier, rankMap, type Entitlement, type PollingProvider, type SponsorsEnv } from './model';
import { ProviderResponseError, pullAfdian, pullPatreon, refreshPatreon } from './polling';
import { acquireLease, readPatreonTokens, releaseLease, replaceSnapshot, savePatreonTokens } from './store';

async function syncProvider(
  db: D1Database, provider: PollingProvider, pull: (lease: string) => Promise<Entitlement[]>,
) {
  const lease = await acquireLease(db, provider);
  if (!lease) return;

  try {
    await replaceSnapshot(db, provider, lease, await pull(lease));
  } finally {
    await releaseLease(db, provider, lease);
  }
}

async function syncAfdian(db: D1Database, env: SponsorsEnv, fetcher: typeof fetch) {
  const { AFDIAN_USER_ID: userId, AFDIAN_API_TOKEN: token, AFDIAN_PLAN_TIERS: mapping } = env;
  if (userId === undefined && token === undefined && mapping === undefined) return;
  if (!identifier(userId) || !token?.trim() || mapping === undefined) throw new Error('Invalid Afdian config.');
  const ranks = rankMap(mapping);
  if (![...ranks.keys()].every(identifier)) throw new Error('Invalid Afdian plan ID.');
  await syncProvider(db, 'afdian', () => pullAfdian(userId, token, ranks, fetcher));
}

async function syncPatreon(db: D1Database, env: SponsorsEnv, fetcher: typeof fetch) {
  const {
    PATREON_CAMPAIGN_ID: campaignId,
    PATREON_CLIENT_ID: clientId,
    PATREON_CLIENT_SECRET: clientSecret,
    PATREON_ACCESS_TOKEN: initialAccess,
    PATREON_REFRESH_TOKEN: initialRefresh,
    PATREON_TIER_IDS: mapping,
  } = env;
  if ([campaignId, clientId, clientSecret, initialAccess, initialRefresh, mapping].every((value) => value === undefined)) return;
  if (!identifier(campaignId) || !identifier(clientId) || !clientSecret?.trim() || !initialRefresh?.trim()
    || mapping === undefined || initialAccess?.trim() === '') {
    throw new Error('Invalid Patreon config.');
  }
  const ranks = rankMap(mapping);
  if (![...ranks.keys()].every(identifier)) throw new Error('Invalid Patreon tier ID.');

  await syncProvider(db, 'patreon', async (lease) => {
    const saved = await readPatreonTokens(db, clientId, campaignId);
    const refresh = async () => {
      const tokens = await refreshPatreon(clientId, clientSecret, saved?.refreshToken ?? initialRefresh, fetcher);
      // Commit rotated credentials even when the subsequent roster pull fails.
      await savePatreonTokens(db, clientId, campaignId, lease, tokens);
      return tokens.accessToken;
    };

    const accessToken = saved
      ? (saved.expiresAt > Date.now() + 60_000 ? saved.accessToken : undefined)
      : initialAccess;
    if (!accessToken) return pullPatreon(campaignId, await refresh(), ranks, fetcher);

    try {
      return await pullPatreon(campaignId, accessToken, ranks, fetcher);
    } catch (error) {
      if (!(error instanceof ProviderResponseError) || error.status !== 401) throw error;
      return pullPatreon(campaignId, await refresh(), ranks, fetcher);
    }
  });
}

export async function syncSponsors(env: SponsorsEnv, fetcher = fetch) {
  const db = env.SPONSORS_DB;
  if (!db) return;

  const results = await Promise.allSettled([syncAfdian(db, env, fetcher), syncPatreon(db, env, fetcher)]);
  const failed = (['Afdian', 'Patreon'] as const).filter((_, index) => results[index].status === 'rejected');
  // Worker logs must not contain API payloads, private identifiers, or OAuth credentials.
  if (failed.length) throw new Error(`Sponsor sync failed: ${failed.join(', ')}.`);
}
