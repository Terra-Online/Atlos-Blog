import { createHash, timingSafeEqual } from 'node:crypto';
import { identifier, rankMap, record, type SponsorsEnv } from './model';

const maxBodyBytes = 64 * 1024;

async function readPayload(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return;
  const buffer = new Uint8Array(maxBodyBytes);
  let bytes = 0;
  try {
    while (true) {
      const chunk = await reader.read();
      if (chunk.done) break;
      if (bytes + chunk.value.byteLength > maxBodyBytes) {
        await reader.cancel();
        return;
      }
      buffer.set(chunk.value, bytes);
      bytes += chunk.value.byteLength;
    }
  } finally {
    reader.releaseLock();
  }
  const form = new URLSearchParams(new TextDecoder().decode(buffer.subarray(0, bytes)));
  const entries = form.getAll('data');
  return entries.length === 1 ? record(JSON.parse(entries[0])) : undefined;
}

function tokenMatches(actual: unknown, expected: string) {
  if (typeof actual !== 'string') return false;
  const digest = (value: string) => createHash('sha256').update(value).digest();
  return timingSafeEqual(digest(actual), digest(expected));
}

function paymentRank(payload: Record<string, unknown>, membershipTiers: Map<string, number>) {
  if (payload.is_public !== true) return null;
  if (payload.type === 'Subscription' && typeof payload.tier_name === 'string') {
    return membershipTiers.get(payload.tier_name) ?? null;
  }
  if (payload.type !== 'Donation' || payload.currency !== 'USD'
    || typeof payload.amount !== 'string' || !/^\d+(\.\d{1,2})?$/.test(payload.amount)) return null;

  const amount = Number(payload.amount);
  if (!Number.isFinite(amount) || amount < 5) return null;
  if (amount >= 15) return 2;
  if (amount >= 7) return 1;
  return 0;
}

export async function handleKofi(request: Request, env: SponsorsEnv): Promise<Response> {
  const { SPONSORS_DB: db, KOFI_VERIFICATION_TOKEN: token, KOFI_MEMBERSHIP_TIERS: mapping } = env;
  if (!db || !token?.trim() || mapping === undefined) return new Response(null, { status: 503 });

  let membershipTiers: Map<string, number>;
  try {
    membershipTiers = rankMap(mapping);
  } catch {
    return new Response(null, { status: 503 });
  }

  if (request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase() !== 'application/x-www-form-urlencoded') {
    return new Response(null, { status: 415 });
  }

  let payload;
  try {
    payload = await readPayload(request);
  } catch {
    return new Response(null, { status: 400 });
  }
  if (!payload) return new Response(null, { status: 400 });
  if (!tokenMatches(payload.verification_token, token)) return new Response(null, { status: 401 });
  if (payload.type !== 'Donation' && payload.type !== 'Subscription') return new Response(null, { status: 200 });

  const transaction = payload.kofi_transaction_id;
  const message = payload.message_id;
  const transactionId = identifier(transaction) ? transaction : null;
  const messageId = identifier(message) ? message : null;
  if ((transaction != null && !transactionId) || (message != null && !messageId)
    || (!transactionId && !messageId) || typeof payload.is_public !== 'boolean') {
    return new Response(null, { status: 400 });
  }

  const sourceId = transactionId ? `transaction:${transactionId}` : `message:${messageId}`;
  const rank = paymentRank(payload, membershipTiers);
  // Only an explicit, single-line credit request may supply a public alias.
  // Never infer one from the payer name, email or arbitrary message text.
  const alias = rank !== null && typeof payload.message === 'string'
    ? /^#OEM-CREDIT ([\p{L}\p{N}][\p{L}\p{M}\p{N}_ -]{0,31})$/u.exec(payload.message.trim())?.[1]
    : undefined;
  try {
    // If the IDs arrived separately, filling in either row would violate uniqueness.
    // Suppress both in one transaction without moving either approval to a different source.
    const split = '(SELECT COUNT(*) FROM sponsor_kofi_payments WHERE transaction_id = ? OR message_id = ?) > 1';
    const statements: D1PreparedStatement[] = [];
    if (alias) {
      const person = crypto.randomUUID();
      // Run before the payment upsert in the same transaction. A replay must
      // never re-create a withdrawn credit or change an existing identity.
      statements.push(
        db.prepare(`
          INSERT INTO sponsor_people (id, public_alias)
          SELECT ?, ? WHERE NOT EXISTS (
            SELECT 1 FROM sponsor_kofi_payments WHERE transaction_id = ? OR message_id = ?
          ) AND NOT EXISTS (
            SELECT 1 FROM sponsor_links WHERE provider = 'kofi' AND source_id = ?
          )
        `).bind(person, alias, transactionId, messageId, sourceId),
        db.prepare(`
          INSERT INTO sponsor_links (provider, source_id, person_id)
          SELECT 'kofi', ?, id FROM sponsor_people WHERE id = ?
        `).bind(sourceId, person),
      );
    }
    statements.push(
      db.prepare(`
        UPDATE sponsor_kofi_payments SET rank = NULL
        WHERE (transaction_id = ? OR message_id = ?) AND ${split}
      `).bind(transactionId, messageId, transactionId, messageId),
      // A later private retry may carry only the conflicting ID, so suppress on the first mismatch.
      // SQL <> is true only for two non-null IDs, allowing retries to fill in missing IDs.
      db.prepare(`
        INSERT INTO sponsor_kofi_payments (source_id, transaction_id, message_id, rank)
        SELECT ?, ?, ?, ? WHERE NOT (${split})
        ON CONFLICT DO UPDATE SET
          transaction_id = COALESCE(sponsor_kofi_payments.transaction_id, excluded.transaction_id),
          message_id = COALESCE(sponsor_kofi_payments.message_id, excluded.message_id),
          rank = CASE
            WHEN ? THEN NULL
            WHEN sponsor_kofi_payments.transaction_id <> excluded.transaction_id THEN NULL
            WHEN sponsor_kofi_payments.message_id <> excluded.message_id THEN NULL
            ELSE sponsor_kofi_payments.rank
          END
      `).bind(sourceId, transactionId, messageId, rank,
        transactionId, messageId, payload.is_public ? 0 : 1),
    );
    await db.batch(statements);
  } catch {
    return new Response(null, { status: 503 });
  }
  return new Response(null, { status: 200 });
}
