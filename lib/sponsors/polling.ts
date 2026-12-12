import { createHash } from 'node:crypto';
import { identifier, record, type Entitlement } from './model';

const maxPages = 100;
const timeoutMs = 12_000;
// Patreon uses null for members without a patron status. An omitted field is an incomplete response.
const patreonStatuses = new Set<unknown>([null, 'active_patron', 'declined_patron', 'former_patron']);

async function requestJson(fetcher: typeof fetch, url: string | URL, init: RequestInit) {
  const response = await fetcher(url, {
    ...init,
    // The Workers runtime rejects 'error'. Check the status without forwarding credentials on redirects.
    redirect: 'manual',
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!response.ok) throw new ProviderResponseError(response.status);

  const body = record(await response.json());
  if (!body) throw new Error('Invalid provider response.');
  return body;
}

export class ProviderResponseError extends Error {
  constructor(readonly status: number) {
    super('Provider request failed.');
  }
}

function count(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

function track(seen: Set<string>, id: unknown): asserts id is string {
  if (!identifier(id) || seen.has(id)) throw new Error('Invalid or duplicate provider identity.');
  seen.add(id);
}

export async function pullAfdian(
  userId: string,
  token: string,
  ranks: Map<string, number>,
  fetcher = fetch,
): Promise<Entitlement[]> {
  const seen = new Set<string>();
  const rows: Entitlement[] = [];
  let totals: { pages: number; supporters: number } | undefined;
  for (let page = 1; page <= (totals?.pages ?? 1); page++) {
    const params = JSON.stringify({ page });
    const ts = Math.floor(Date.now() / 1000);
    // Afdian's API requires MD5 over these fields in this order.
    const sign = createHash('md5').update(`${token}params${params}ts${ts}user_id${userId}`).digest('hex');
    const body = await requestJson(fetcher, 'https://afdian.com/api/open/query-sponsor', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: userId, params, ts, sign }),
    });
    const data = record(body.data);
    if (body.ec !== 200 || !data || !Array.isArray(data.list)
      || !count(data.total_page) || data.total_page > maxPages || !count(data.total_count)
      || (data.total_count > 0 && (data.total_page === 0 || data.list.length === 0))
      || (totals && (totals.pages !== data.total_page || totals.supporters !== data.total_count))) {
      throw new Error('Invalid Afdian pagination.');
    }
    totals ??= { pages: data.total_page, supporters: data.total_count };

    for (const entry of data.list) {
      const sponsor = record(entry);
      const sourceId = record(sponsor?.user)?.user_id;
      track(seen, sourceId);
      const plan = record(sponsor?.current_plan);
      const planId = plan?.plan_id;
      const amount = sponsor?.all_sum_amount;
      if ((sponsor?.current_plan != null && !plan)
        || (planId != null && planId !== '' && !identifier(planId))
        || typeof amount !== 'string' || !/^\d+(\.\d{1,2})?$/.test(amount)) {
        throw new Error('Invalid Afdian sponsor.');
      }
      // The total establishes paid support, while only the current plan determines rank.
      if (Number(amount) > 0) {
        rows.push({ sourceId, rank: typeof planId === 'string' ? ranks.get(planId) ?? 0 : 0 });
      }
    }
  }
  if (totals?.supporters !== seen.size) throw new Error('Incomplete Afdian snapshot.');
  return rows;
}

function nextCursor(body: Record<string, unknown>, pagination: Record<string, unknown>, endpoint: URL) {
  const cursors = record(pagination.cursors);
  const links = record(body.links);
  if ((pagination.cursors != null && !cursors) || (body.links != null && !links)) {
    throw new Error('Invalid Patreon pagination.');
  }
  const cursor = cursors?.next;
  const next = links?.next;
  if (cursor != null && (typeof cursor !== 'string' || !cursor || cursor.length > 2048)) {
    throw new Error('Invalid Patreon cursor.');
  }
  if (next == null) return cursor as string | undefined | null;
  if (typeof next !== 'string') throw new Error('Invalid Patreon next link.');
  const url = new URL(next, endpoint);
  const linkedCursor = url.searchParams.get('page[cursor]');
  if (url.origin !== endpoint.origin || url.pathname !== endpoint.pathname
    || !linkedCursor || linkedCursor.length > 2048 || (cursor && cursor !== linkedCursor)) {
    throw new Error('Invalid Patreon next link.');
  }
  return linkedCursor;
}

export async function pullPatreon(
  campaignId: string,
  token: string,
  ranks: Map<string, number>,
  fetcher = fetch,
): Promise<Entitlement[]> {
  const endpoint = new URL(`https://www.patreon.com/api/oauth2/v2/campaigns/${encodeURIComponent(campaignId)}/members`);
  endpoint.searchParams.set('include', 'currently_entitled_tiers');
  endpoint.searchParams.set('fields[member]', 'patron_status,currently_entitled_amount_cents,is_free_trial');
  endpoint.searchParams.set('fields[tier]', 'amount_cents');
  endpoint.searchParams.set('page[count]', '100');

  const rows: Entitlement[] = [];
  const seen = new Set<string>();
  const cursors = new Set<string>();
  let total: number | undefined;
  for (let page = 1; page <= maxPages; page++) {
    const body = await requestJson(fetcher, endpoint, { headers: { Authorization: `Bearer ${token}` } });
    const pagination = record(record(body.meta)?.pagination);
    if (!pagination || !count(pagination.total) || !Array.isArray(body.data)
      || (total !== undefined && total !== pagination.total)) {
      throw new Error('Invalid Patreon pagination.');
    }
    total = pagination.total;

    const paidTiers = new Map<string, boolean>();
    if (body.included !== undefined && !Array.isArray(body.included)) {
      throw new Error('Invalid Patreon includes.');
    }
    for (const item of body.included ?? []) {
      const tier = record(item);
      const amount = record(tier?.attributes)?.amount_cents;
      if (tier?.type !== 'tier' || !identifier(tier.id) || !count(amount) || paidTiers.has(tier.id)) {
        throw new Error('Invalid Patreon tier.');
      }
      paidTiers.set(tier.id, amount > 0);
    }

    for (const item of body.data) {
      const member = record(item);
      if (member?.type !== 'member') throw new Error('Invalid Patreon member.');
      const sourceId = member.id;
      track(seen, sourceId);
      const attrs = record(member.attributes);
      const entitled = record(record(member.relationships)?.currently_entitled_tiers)?.data;
      if (!attrs || !count(attrs.currently_entitled_amount_cents)
        || !patreonStatuses.has(attrs.patron_status)
        || (attrs.is_free_trial != null && typeof attrs.is_free_trial !== 'boolean')
        || !Array.isArray(entitled)) {
        throw new Error('Invalid Patreon membership.');
      }
      const paid = attrs.patron_status === 'active_patron' && attrs.currently_entitled_amount_cents > 0;
      if (paid && attrs.is_free_trial == null) throw new Error('Missing Patreon trial status.');
      let rank = 0;
      for (const item of entitled) {
        const tier = record(item);
        if (tier?.type !== 'tier' || !identifier(tier.id) || !paidTiers.has(tier.id)) {
          throw new Error('Missing Patreon tier.');
        }
        if (paidTiers.get(tier.id)) rank = Math.max(rank, ranks.get(tier.id) ?? 0);
      }
      if (paid && !attrs.is_free_trial) {
        rows.push({ sourceId, rank });
      }
    }

    const cursor = nextCursor(body, pagination, endpoint);
    if (!cursor) {
      if (seen.size !== total) throw new Error('Incomplete Patreon snapshot.');
      return rows;
    }
    if (cursors.has(cursor) || body.data.length === 0 || seen.size >= total) {
      throw new Error('Invalid Patreon cursor sequence.');
    }
    cursors.add(cursor);
    endpoint.searchParams.set('page[cursor]', cursor);
  }
  throw new Error('Patreon page limit exceeded.');
}

export async function refreshPatreon(
  clientId: string,
  clientSecret: string,
  refreshToken: string,
  fetcher = fetch,
) {
  const body = await requestJson(fetcher, 'https://www.patreon.com/api/oauth2/token', {
    method: 'POST',
    body: new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: refreshToken,
      client_id: clientId,
      client_secret: clientSecret,
    }),
  });
  if (typeof body.access_token !== 'string' || !body.access_token.trim()
    || typeof body.refresh_token !== 'string' || !body.refresh_token.trim()
    || !count(body.expires_in) || body.expires_in === 0) {
    throw new Error('Invalid Patreon token response.');
  }
  return {
    accessToken: body.access_token,
    refreshToken: body.refresh_token,
    expiresAt: Date.now() + body.expires_in * 1_000,
  };
}
