import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { DatabaseSync, type SQLInputValue } from 'node:sqlite';
import { test } from 'node:test';
import { handleKofi } from '../lib/sponsors/kofi';
import { rankMap, type SponsorsEnv } from '../lib/sponsors/model';
import { ProviderResponseError, pullAfdian, pullPatreon } from '../lib/sponsors/polling';
import { acquireLease, countAnonymousSupport, getPublicSponsors, replaceSnapshot } from '../lib/sponsors/store';
import { syncSponsors } from '../lib/sponsors/sync';

function dbForTest() {
  const sql = new DatabaseSync(':memory:');
  sql.exec(readFileSync('migrations/0001_sponsors.sql', 'utf8'));
  sql.exec(readFileSync('migrations/0002_sponsor_display.sql', 'utf8'));
  function prepare(query: string, args: SQLInputValue[] = []) {
    const stmt = sql.prepare(query);
    return {
      bind: (...args: SQLInputValue[]) => prepare(query, args),
      run: () => ({ meta: { changes: stmt.run(...args).changes } }),
      all: () => ({ results: stmt.all(...args) }),
      first: () => stmt.get(...args) ?? null,
    };
  }
  const db = {
    prepare,
    batch(statements: ReturnType<typeof prepare>[]) {
      sql.exec('BEGIN');
      try {
        const results = statements.map((stmt) => stmt.run());
        sql.exec('COMMIT');
        return results;
      } catch (error) {
        sql.exec('ROLLBACK');
        throw error;
      }
    },
  } as unknown as D1Database;
  return { sql, db };
}

function afdianPage(list: unknown[], total_count = list.length, total_page = 1) {
  return Response.json({ ec: 200, data: { list, total_count, total_page } });
}

function afdianSponsor(user_id: string, plan_id?: string, all_sum_amount = '10.00') {
  return { user: { user_id, name: 'Creator-only name' }, current_plan: { plan_id }, all_sum_amount };
}

function patreonMember(id: string, tierIds: string[], cents = 1_500, status: string | null = 'active_patron', freeTrial = false) {
  return {
    type: 'member',
    id,
    attributes: {
      patron_status: status,
      is_free_trial: freeTrial,
      currently_entitled_amount_cents: cents,
      full_name: 'Creator-only name',
    },
    relationships: {
      currently_entitled_tiers: { data: tierIds.map((id) => ({ type: 'tier', id })) },
    },
  };
}

function patreonPage(data: unknown[], options: { total?: number; cursor?: string; tiers?: Record<string, number> } = {}) {
  return Response.json({
    data,
    included: Object.entries(options.tiers ?? {}).map(([id, amount_cents]) => ({
      id, type: 'tier', attributes: { amount_cents },
    })),
    meta: { pagination: { total: options.total ?? data.length, cursors: { next: options.cursor } } },
  });
}

test('provider redirects fail without forwarding credentials and use a Workers-supported mode', async () => {
  await assert.rejects(pullPatreon('campaign', 'fake-token', new Map(), async (_url, init) => {
    assert.equal(init?.redirect, 'manual');
    return Response.redirect('https://example.invalid/redirect', 307);
  }), (error) => error instanceof ProviderResponseError && error.status === 307);
});

test('Afdian signs all pages and maps the current plan without deriving rank from spend', async () => {
  let pages = 0;
  const result = await pullAfdian('creator', 'fake-token', rankMap('{"high":"priestess"}'), async (url, init) => {
    assert.equal(url, 'https://afdian.com/api/open/query-sponsor');
    const { sign, ts, params, user_id } = JSON.parse(String(init?.body));
    assert.equal(sign, createHash('md5').update(`fake-tokenparams${params}ts${ts}user_idcreator`).digest('hex'));
    assert.equal(user_id, 'creator');
    assert.equal(JSON.parse(params).page, ++pages);
    return pages === 1
      ? afdianPage([afdianSponsor('one', 'high'), afdianSponsor('free', undefined, '0.00')], 3, 2)
      : afdianPage([afdianSponsor('two', 'other', '20000.00')], 3, 2);
  });
  assert.equal(pages, 2);
  assert.deepEqual(result, [{ sourceId: 'one', rank: 4 }, { sourceId: 'two', rank: 0 }]);
  await assert.rejects(pullAfdian('creator', 'token', new Map(), async () =>
    afdianPage([afdianSponsor('same')], 2, 2)), /duplicate/);
  assert.deepEqual(await pullAfdian('creator', 'token', new Map(), async () => afdianPage([], 0, 0)), []);
});

test('Patreon follows its cursor, skips free and former members, and chooses the highest paid mapped tier', async () => {
  let pages = 0;
  const ranks = rankMap('{"free":"priestess","basic":"perlica","high":"fiona"}');
  const pull = await pullPatreon('campaign', 'fake-token', ranks, async (url, init) => {
    const request = new URL(String(url));
    assert.equal(new Headers(init?.headers).get('Authorization'), 'Bearer fake-token');
    assert.equal(request.searchParams.get('fields[member]'), 'patron_status,currently_entitled_amount_cents,is_free_trial');
    if (++pages === 1) {
      return patreonPage([
        patreonMember('paid', ['free', 'basic', 'high']),
        patreonMember('free', ['free'], 0, null),
        patreonMember('trial', ['high'], 3_000, 'active_patron', true),
      ], { total: 5, cursor: 'next', tiers: { free: 0, basic: 700, high: 3_000 } });
    }
    assert.equal(request.searchParams.get('page[cursor]'), 'next');
    return patreonPage([
      patreonMember('old', [], 0, 'former_patron'),
      patreonMember('paid-no-tier', []),
    ], { total: 5 });
  });
  assert.equal(pages, 2);
  assert.deepEqual(pull, [{ sourceId: 'paid', rank: 3 }, { sourceId: 'paid-no-tier', rank: 0 }]);
  await assert.rejects(pullPatreon('campaign', 'token', ranks, async () =>
    patreonPage([patreonMember('one', [])], { total: 2 })), /Incomplete/);
  await assert.rejects(pullPatreon('campaign', 'token', ranks, async () => Response.json({
    data: [patreonMember('one', [])],
    meta: { pagination: { total: 2 } },
    links: { next: 'https://example.invalid/?page[cursor]=bad' },
  })), /next link/);
});

test('missing bindings leave polling and webhooks disabled, and partial configs make no requests', async () => {
  const { db, sql } = dbForTest();
  let requests = 0;
  const fetcher = async () => {
    requests++;
    throw new Error('Unexpected provider request.');
  };
  await syncSponsors({}, fetcher);
  await syncSponsors({ SPONSORS_DB: db }, fetcher);
  await syncSponsors({ AFDIAN_USER_ID: 'creator', AFDIAN_API_TOKEN: 'fake', AFDIAN_PLAN_TIERS: '{}' }, fetcher);
  await assert.rejects(syncSponsors({
    SPONSORS_DB: db, AFDIAN_API_TOKEN: 'fake', PATREON_CLIENT_SECRET: 'fake',
  }, fetcher), { message: 'Sponsor sync failed: Afdian, Patreon.' });
  assert.equal(requests, 0);
  assert.equal(sql.prepare('SELECT COUNT(*) AS count FROM sponsor_poll_state').get()?.count, 0);
  assert.equal((await handleKofi(kofiRequest(), { SPONSORS_DB: db })).status, 503);
  assert.equal((await handleKofi(kofiRequest(), { SPONSORS_DB: db, KOFI_VERIFICATION_TOKEN: 'test-token' })).status, 503);
});

test('incomplete Patreon eligibility cannot replace a valid roster', async () => {
  const { db, sql } = dbForTest();
  const env = {
    SPONSORS_DB: db, PATREON_CAMPAIGN_ID: 'campaign', PATREON_CLIENT_ID: 'client',
    PATREON_CLIENT_SECRET: 'fake', PATREON_ACCESS_TOKEN: 'fake', PATREON_REFRESH_TOKEN: 'fake', PATREON_TIER_IDS: '{}',
  };
  await syncSponsors(env, async () => patreonPage([patreonMember('before', [])]));
  for (const missing of ['patron_status', 'is_free_trial']) {
    const member = patreonMember('incomplete', []);
    const attributes = { ...member.attributes, [missing]: undefined };
    await assert.rejects(syncSponsors(env, async () => patreonPage([{ ...member, attributes }])),
      { message: 'Sponsor sync failed: Patreon.' });
    assert.deepEqual(sql.prepare('SELECT source_id FROM sponsor_poll_members').all().map((row) => row.source_id), ['before']);
  }
});

test('complete snapshots commit atomically per provider, including empty pulls, and preserve token rotations', async () => {
  const { db, sql } = dbForTest();
  const env: SponsorsEnv = {
    SPONSORS_DB: db,
    AFDIAN_USER_ID: 'creator', AFDIAN_API_TOKEN: 'fake', AFDIAN_PLAN_TIERS: '{}',
    PATREON_CAMPAIGN_ID: 'campaign', PATREON_CLIENT_ID: 'client', PATREON_CLIENT_SECRET: 'fake',
    PATREON_ACCESS_TOKEN: 'initial-access', PATREON_REFRESH_TOKEN: 'initial-refresh', PATREON_TIER_IDS: '{}',
  };
  let run = 1;
  let rotations = 0;
  let afdianPages = 0;
  const fetcher: typeof fetch = async (url, init) => {
    const request = new URL(String(url));
    if (request.host === 'afdian.com') {
      if (run === 1) return afdianPage([afdianSponsor('afdian-before')]);
      if (run === 2 && ++afdianPages === 1) return afdianPage([afdianSponsor('partial')], 2, 2);
      if (run === 2) return new Response(null, { status: 500 });
      return afdianPage([]);
    }
    if (request.pathname === '/api/oauth2/token') {
      const expected = rotations++ === 0 ? 'initial-refresh' : 'rotated-1';
      assert.equal((init?.body as URLSearchParams).get('refresh_token'), expected);
      return Response.json({ access_token: `access-${rotations}`, refresh_token: `rotated-${rotations}`, expires_in: 3600 });
    }
    const authorization = new Headers(init?.headers).get('Authorization');
    if (authorization === 'Bearer initial-access') return new Response(null, { status: 401 });
    if (run === 2 && authorization === 'Bearer access-1') return new Response(null, { status: 401 });
    if (run === 2) return new Response(null, { status: 500 });
    return patreonPage([patreonMember(`patreon-${run}`, [])]);
  };
  const snapshotIds = () => sql.prepare('SELECT source_id FROM sponsor_poll_members ORDER BY provider').all().map((row) => row.source_id);

  await syncSponsors(env, fetcher);
  assert.deepEqual(snapshotIds(), ['afdian-before', 'patreon-1']);
  run = 2;
  await assert.rejects(syncSponsors(env, fetcher), /Afdian, Patreon/);
  assert.deepEqual(snapshotIds(), ['afdian-before', 'patreon-1']);
  assert.equal(sql.prepare('SELECT refresh_token FROM sponsor_patreon_oauth').get()?.refresh_token, 'rotated-2');
  run = 3;
  await assert.rejects(syncSponsors({ ...env, AFDIAN_PLAN_TIERS: '{"bad":"bad"}' }, fetcher), /Afdian\./);
  assert.deepEqual(snapshotIds(), ['afdian-before', 'patreon-3']);
  await syncSponsors(env, fetcher);
  assert.deepEqual(snapshotIds(), ['patreon-3']);
  assert.equal(rotations, 2);

  const lease = await acquireLease(db, 'patreon');
  assert.ok(lease);
  assert.equal(await acquireLease(db, 'patreon'), undefined);
  await assert.rejects(replaceSnapshot(db, 'patreon', 'stale-lease', []), /lease expired/);
  await assert.rejects(replaceSnapshot(db, 'patreon', lease, [{ sourceId: 'bad', rank: 10 }]), /CHECK constraint/);
  assert.deepEqual(snapshotIds(), ['patreon-3']);
});

function kofiRequest(overrides: Record<string, unknown> = {}) {
  return new Request('https://test.invalid/api/sponsors/kofi', {
    method: 'POST',
    body: new URLSearchParams({ data: JSON.stringify({
      verification_token: 'test-token',
      message_id: 'message1',
      kofi_transaction_id: 'transaction1',
      is_public: true,
      type: 'Donation',
      currency: 'USD',
      amount: '15.00',
      from_name: 'Creator-only name',
      email: 'private@example.invalid',
      message: 'Creator-only message',
      ...overrides,
    }) }),
  });
}

test('Ko-fi authenticates, deduplicates both IDs, and suppresses private and unsupported payments', async () => {
  const { sql, db } = dbForTest();
  const env = { SPONSORS_DB: db, KOFI_VERIFICATION_TOKEN: 'test-token', KOFI_MEMBERSHIP_TIERS: '{"Partner":"fiona"}' };
  assert.equal((await handleKofi(kofiRequest(), {})).status, 503);
  assert.equal((await handleKofi(kofiRequest(), { ...env, KOFI_MEMBERSHIP_TIERS: 'null' })).status, 503);
  assert.equal((await handleKofi(kofiRequest({ verification_token: 'wrong' }), env)).status, 401);
  assert.equal((await handleKofi(kofiRequest({ message_id: undefined, kofi_transaction_id: undefined }), env)).status, 400);
  assert.equal((await handleKofi(kofiRequest(), env)).status, 200);
  assert.equal((await handleKofi(kofiRequest({ message_id: undefined, amount: '7.00' }), env)).status, 200);
  assert.equal((await handleKofi(kofiRequest({ kofi_transaction_id: undefined }), env)).status, 200);
  assert.equal((await handleKofi(kofiRequest({ is_public: false }), env)).status, 200);
  assert.equal((await handleKofi(kofiRequest(), env)).status, 200);
  await handleKofi(kofiRequest({ message_id: 'm2', kofi_transaction_id: 't2', type: 'Subscription', tier_name: 'Partner' }), env);
  await handleKofi(kofiRequest({ message_id: 'm3', kofi_transaction_id: 't3', currency: 'EUR' }), env);
  await handleKofi(kofiRequest({ message_id: 'm4', kofi_transaction_id: 't4', type: 'Shop Order' }), env);
  await handleKofi(kofiRequest({ message_id: 'm5', kofi_transaction_id: 't5', amount: '5.00' }), env);
  await handleKofi(kofiRequest({ message_id: 'm6', kofi_transaction_id: 't6', amount: '7.00' }), env);
  await handleKofi(kofiRequest({ message_id: 'm7', kofi_transaction_id: 't7', amount: '4.99' }), env);
  await handleKofi(kofiRequest({ message_id: 'm8', kofi_transaction_id: 't8', amount: '15.00' }), env);
  await handleKofi(kofiRequest({ message_id: 'm9', kofi_transaction_id: 't9', type: 'Subscription', tier_name: 'Partner ' }), env);
  const stored = sql.prepare('SELECT * FROM sponsor_kofi_payments ORDER BY source_id').all();
  assert.deepEqual(stored.map((row) => [row.source_id, row.rank]), [
    ['transaction:t2', 3], ['transaction:t3', null], ['transaction:t5', 0], ['transaction:t6', 1],
    ['transaction:t7', null], ['transaction:t8', 2], ['transaction:t9', null], ['transaction:transaction1', null],
  ]);
  assert.doesNotMatch(JSON.stringify(stored), /private@example|Creator-only|15\.00/);
});

test('credits require an explicit first public delivery and cannot be replayed after withdrawal', async () => {
  const { sql, db } = dbForTest();
  const env = { SPONSORS_DB: db, KOFI_VERIFICATION_TOKEN: 'test-token', KOFI_MEMBERSHIP_TIERS: '{}' };
  const submit = (id: string, message: string, is_public = true) =>
    handleKofi(kofiRequest({ message, is_public, kofi_transaction_id: id, message_id: 'm' + id }), env);
  sql.exec("INSERT INTO sponsor_poll_members VALUES ('afdian', 'private-user', 0)");
  assert.equal((await submit('1', '#OEM-CREDIT 小枫 7')).status, 200);
  await submit('1', '#OEM-CREDIT Replacement');
  await submit('2', '#OEM-CREDIT Private', false);
  await submit('3', '#OEM-CREDIT email@example.org');
  await submit('4', '#OEM-CREDIT Alias\nMore content');
  assert.deepEqual(await getPublicSponsors(db), [{ alias: '小枫 7', providers: ['kofi'], tier: 'laevatain' }]);
  assert.equal(await countAnonymousSupport(db), 3);
  sql.exec('DELETE FROM sponsor_people');
  await submit('1', '#OEM-CREDIT 小枫 7');
  assert.deepEqual(await getPublicSponsors(db), []);
  assert.equal(await countAnonymousSupport(db), 4);
  await submit('1', '#OEM-CREDIT 小枫 7', false);
  assert.equal(await countAnonymousSupport(db), 3);
});

test('a private Ko-fi retry suppresses separately stored IDs without transferring consent', async () => {
  const { db, sql } = dbForTest();
  const env = { SPONSORS_DB: db, KOFI_VERIFICATION_TOKEN: 'test-token', KOFI_MEMBERSHIP_TIERS: '{}' };
  assert.equal((await handleKofi(kofiRequest({ kofi_transaction_id: undefined }), env)).status, 200);
  assert.equal((await handleKofi(kofiRequest({ message_id: undefined }), env)).status, 200);
  assert.deepEqual(await getPublicSponsors(db), []);
  sql.exec(`
    INSERT INTO sponsor_people (id, public_alias) VALUES ('one', 'One'), ('two', 'Two');
    INSERT INTO sponsor_links VALUES ('kofi', 'message:message1', 'one'), ('kofi', 'transaction:transaction1', 'two');
  `);
  assert.equal((await getPublicSponsors(db)).length, 2);
  assert.equal((await handleKofi(kofiRequest({ is_public: false }), env)).status, 200);
  assert.deepEqual(await getPublicSponsors(db), []);
  assert.equal((await handleKofi(kofiRequest(), env)).status, 200);
  assert.deepEqual(await getPublicSponsors(db), []);
  assert.equal(sql.prepare('SELECT COUNT(*) AS count FROM sponsor_links').get()?.count, 2);
});

for (const [changed, matched] of [
  ['message_id', 'kofi_transaction_id'],
  ['kofi_transaction_id', 'message_id'],
]) {
  test(`Ko-fi suppresses an approved payment when a retry changes ${changed}`, async () => {
    const { db, sql } = dbForTest();
    const env = { SPONSORS_DB: db, KOFI_VERIFICATION_TOKEN: 'test-token', KOFI_MEMBERSHIP_TIERS: '{}' };
    async function deliver(overrides: Record<string, unknown> = {}) {
      assert.equal((await handleKofi(kofiRequest(overrides), env)).status, 200);
    }

    await deliver({ message_id: undefined });
    sql.exec(`
      INSERT INTO sponsor_people (id, public_alias) VALUES ('one', 'One');
      INSERT INTO sponsor_links VALUES ('kofi', 'transaction:transaction1', 'one');
    `);
    await deliver();
    await deliver({ [changed]: undefined, amount: '5.00' });
    assert.deepEqual(await getPublicSponsors(db), [{ alias: 'One', tier: 'laevatain', providers: ['kofi'] }]);

    await deliver({ [changed]: 'other' });
    assert.deepEqual(await getPublicSponsors(db), []);
    await deliver({ [changed]: 'other', [matched]: undefined, is_public: false });
    assert.deepEqual(await getPublicSponsors(db), []);
    await deliver();
    assert.deepEqual(await getPublicSponsors(db), []);
    const linked = sql.prepare(`
      SELECT transaction_id, message_id FROM sponsor_kofi_payments JOIN sponsor_links USING (source_id)
      WHERE provider = 'kofi' AND person_id = 'one'
    `).all();
    assert.deepEqual(linked.map((row) => [row.transaction_id, row.message_id]), [['transaction1', 'message1']]);
  });
}

test('public projection requires approval and merges only explicit links, choosing the highest rank', async () => {
  const { sql, db } = dbForTest();
  sql.exec(`
    INSERT INTO sponsor_people (id, public_alias, public_avatar_url) VALUES
      ('person-one', 'Shared alias', 'https://example.invalid/approved.png'),
      ('person-two', 'Shared alias', '//example.invalid/unapproved-url.png'),
      ('person-three', 'Private', 'https://example.invalid/private.png');
    INSERT INTO sponsor_people (id, public_alias) VALUES ('legacy-person', 'Without avatar');
    INSERT INTO sponsor_links VALUES ('afdian', 'afdian1', 'person-one'), ('patreon', 'patreon1', 'person-one'),
      ('afdian', 'afdian2', 'person-two'), ('kofi', 'transaction:private', 'person-three'),
      ('afdian', 'legacy', 'legacy-person');
    INSERT INTO sponsor_poll_members VALUES ('afdian', 'afdian1', 1), ('patreon', 'patreon1', 4),
      ('afdian', 'afdian2', 0), ('afdian', 'unapproved', 4), ('afdian', 'legacy', 0);
    INSERT INTO sponsor_kofi_payments (source_id, transaction_id) VALUES ('transaction:private', 'private');
    UPDATE sponsor_people SET public_amount = 39, public_currency = 'CNY' WHERE id = 'person-one';
    UPDATE sponsor_people SET public_amount = 88.50 WHERE id = 'person-two';
    UPDATE sponsor_people SET public_amount = 999, public_currency = 'USD' WHERE id = 'person-three';
  `);
  assert.deepEqual(await getPublicSponsors(db), [
    {
      alias: 'Shared alias', avatar: 'https://example.invalid/approved.png',
      amount: { value: 39, currency: 'CNY' }, tier: 'priestess', providers: ['afdian', 'patreon'],
    },
    { alias: 'Shared alias', tier: 'general', providers: ['afdian'] },
    { alias: 'Without avatar', tier: 'general', providers: ['afdian'] },
  ]);
  sql.exec("DELETE FROM sponsor_people WHERE id = 'person-one'");
  assert.deepEqual(await getPublicSponsors(db), [
    { alias: 'Shared alias', tier: 'general', providers: ['afdian'] },
    { alias: 'Without avatar', tier: 'general', providers: ['afdian'] },
  ]);
});
