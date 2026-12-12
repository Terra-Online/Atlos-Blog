# OEM sponsors page

## References and design decisions

| Reference | Pattern for OEM |
| --- | --- |
| [Fumadocs v15 Sponsors](https://v15.fumadocs.dev/sponsors) | An independent page with a short thank-you and distinct organization, hosting, and individual groups. OEM can keep a visually separate partner link and give individual supporters the main space. |
| [Vercel OSS cohort](https://vercel.com/blog/vercel-open-source-program-spring-2026-cohort) | Recognize specific people or projects with context before a closing invitation. Use this hierarchy for editorial Hall of Fame cards and the bottom support callout. |
| [Nuxt Sponsors](https://nuxt.com/enterprise/sponsors) | An ordered roster gives higher tiers earlier placement. |
| [Vite Acknowledgements](https://vite.dev/acknowledgements) | Credits distinguish financial sponsorship, contribution, and dependencies. Keep partner and project links editorially distinct from the synchronized supporter list. |
| [PRTS Sponsors](https://prts.wiki/w/PRTS:%E8%B5%9E%E5%8A%A9%E8%80%85%E4%B8%80%E8%A7%88) and [Special Contributions](https://prts.wiki/w/PRTS:%E7%89%B9%E6%AE%8A%E8%B4%A1%E7%8C%AE) | An avatar mosaic keeps a large roster compact, while a separate editorial treatment gives specific contributions room for context. |

## Page structure

The localized `/sponsors` page uses the Fumadocs `HomeLayout`, site typography and theme colors. Keep the introduction brief and describe what contributions fund. The optional acknowledgments recognize hand-curated names with an avatar, link and localized contribution note.

The roster count includes only published profiles. When the list is empty, the page omits the count, grid and listing notice. Otherwise, each avatar opens a popover with the public alias, platforms and any approved amount. A neutral bubble above the avatar also shows that amount when available. The tier determines ordering and stays private.

The sponsorship section links directly to all three platforms and the guide. Old `/community/supporters` links redirect to the localized roster. The former `/sponsors/friendlinks` route redirects to `/sponsors#friendlinks` in the same locale. Maintain community links and technical services separately in `app/[lang]/(site)/sponsors/content.ts`. Neither list requires credentials or implies sponsorship.

Reuse the site’s light/dark palette and a single accent. Use responsive grids and list semantics, stable anchor targets, visible focus states, and initials when an avatar is absent. Keep provider prices and the detailed benefits in the existing support guide or provider pages. The existing Afdian Perlica figure differs between English (¥30) and Simplified Chinese (¥39), so use creator-confirmed plan IDs for mapping instead of copying a threshold from one translation.

## Data contract

| Platform | Ingestion | Display semantics |
| --- | --- | --- |
| [Afdian developer API](https://guide.afdian.com/creator/developer) | Scheduled, signed `query-sponsor` with pagination, using `current_plan.plan_id` and the provider’s stable user ID. | Current mapped plan where supplied. No plan or unknown mapping is handled as general support when eligibility is known. Cumulative spend is not a tier. |
| [Patreon API v2](https://docs.patreon.com/) | Scheduled paginated campaign member pull with `currently_entitled_tiers` and OAuth refresh when needed. | Select the highest mapped current paid entitlement and exclude free members. Never use the creator-visible full name as the public identity by default. |
| [Ko-fi webhooks](https://help.ko-fi.com/hc/en-us/articles/360004162298-Does-Ko-fi-have-an-API-or-webhook) | Verify the webhook token and deduplicate payment events by transaction or message ID. Historical data can be seeded privately from the creator’s [export](https://help.ko-fi.com/hc/en-us/articles/115004001294-What-personal-information-is-shared-on-Ko-fi-as-a-creator). | Use configured membership names or the published USD tip thresholds ($5 general, $7 Perlica, $15 Laevatain). Treat the data as received support. Ko-fi does not report membership cancellations through the webhook. |

Keep ingestion server-side. The page reads a local Cloudflare D1 projection with the latest successful result per polling provider, independent of provider availability at request time. Make a complete successful pull authoritative, including an empty pull. Keep the previous result on failed or incomplete pulls. Use an explicit publication approval keyed to stable source identity and a public alias. Combine providers only when the maintainer explicitly links their identities. Keep secrets, creator-only profiles, emails, raw transaction amounts, and private payment messages out of rendered data. Use curated public identity and optional custom content for Hall of Fame cards.

Use [OpenNext’s custom Worker entry point](https://opennext.js.org/cloudflare/howtos/custom-worker), [Cloudflare Cron Triggers](https://developers.cloudflare.com/workers/configuration/cron-triggers/), and an optional [D1 binding](https://developers.cloudflare.com/d1/get-started/). Local development and builds must work without credentials or a production database. Production activation requires the real database, mappings, creator credentials, and Ko-fi’s webhook configuration.

## Operating the roster

The page renders in all six site locales. The existing guide has English, Simplified Chinese, Traditional Chinese and Japanese editions. The CTA links directly to the English guide for Korean and Russian, where a translated guide is unavailable. The sponsor articles also link directly to their available source language. Keep editorial honorees in `app/[lang]/(site)/sponsors/content.ts`. Each entry has a public name and can include a trusted avatar URL, link, and notes keyed by locale. The English note is the fallback. The Hall of Fame stays hidden while the array is empty.

### Creator credentials

Static links, the support guide and hand-curated acknowledgments need no credentials. Configure only the providers used for roster ingestion. Keep tokens and client secrets in Worker secrets or an untracked local development environment. Avoid including them in issues, chat or screenshots.

- [Afdian developer dashboard](https://afdian.com/dashboard/dev). Copy the creator `user_id` and generate an API token. The [sponsor query](https://guide.afdian.com/creator/developer) returns the current plan ID when available. An Afdian webhook is unnecessary.
- [Patreon Clients & API Keys](https://www.patreon.com/portal/registration/register-clients). Use a v2 client owned by the creator. Record its client ID, client secret and creator refresh token. Use the [campaigns endpoint](https://docs.patreon.com/#get-api-oauth2-v2-campaigns) to identify the campaign and its tiers. The member sync needs `campaigns.members` and does not request email or address fields.
- [Ko-fi Webhooks](https://ko-fi.com/manage/webhooks). Copy the verification token. Configure the callback only after the endpoint and storage are ready. Use [Ko-fi's test delivery](https://help.ko-fi.com/hc/en-us/articles/360004162298-Does-Ko-fi-have-an-API-or-webhook) before accepting live notifications.

### Cloudflare activation

The checked-in Worker has no `SPONSORS_DB` binding or cron trigger. Without the database the page shows its localized empty state, the scheduled handler makes no provider requests, and `POST /api/sponsors/kofi` returns HTTP 503. With only the database bound, existing approved records can still appear. Removing provider credentials or pausing cron does not revoke an approval.

1. Provision a private D1 database for the roster and add its actual identifier to `wrangler.jsonc`. The binding must be named `SPONSORS_DB`. Set the migration directory to `migrations` and apply the migrations with `pnpm exec wrangler d1 migrations apply SPONSORS_DB --remote` before deployment.
2. Configure one or both polling providers with the bindings below. Store credentials as Worker secrets and use creator-confirmed IDs for the maps. The site can run without either provider. When ready to poll, add `"triggers": { "crons": ["17 */6 * * *"] }` to Wrangler. This example runs at minute 17 every six hours in UTC. The custom Worker forwards HTTP requests to the generated OpenNext worker and handles the cron trigger with the runtime bindings.
3. To accept Ko-fi payments, configure the token and tier map, then set the creator webhook to `https://blog.opendfieldmap.org/api/sponsors/kofi`. Run Ko-fi's test payment before accepting live events. Payment delivery and name publication are separate.

| Binding | Value |
| --- | --- |
| `AFDIAN_USER_ID`, `AFDIAN_API_TOKEN` | Creator ID and Afdian developer API token. |
| `AFDIAN_PLAN_TIERS` | JSON object of current plan IDs to rank names. A paid relationship with an absent or unmapped current plan is general support. Previous plans and cumulative payment amounts never establish a higher rank. |
| `PATREON_CAMPAIGN_ID`, `PATREON_CLIENT_ID`, `PATREON_CLIENT_SECRET` | Patreon campaign and OAuth client with `campaigns.members` access. |
| `PATREON_REFRESH_TOKEN`, `PATREON_ACCESS_TOKEN` | Initial creator refresh token and optional access token. The current pair is saved to private D1 after rotation, before polling resumes. |
| `PATREON_TIER_IDS` | JSON object of Patreon tier IDs to rank names. Active paid members with an unmapped or custom pledge appear as general supporters if approved. Free memberships and free trials are ineligible. |
| `KOFI_VERIFICATION_TOKEN` | Creator's Ko-fi verification token. |
| `KOFI_MEMBERSHIP_TIERS` | JSON object of exact membership names to rank names, or `{}` for tips only. Unmapped memberships, private payments, and non-USD tips are ineligible. |

Valid rank names from highest to lowest are `priestess`, `fiona`, `laevatain`, `perlica`, and `general`. A map must be present to enable its provider. Use `{}` to explicitly accept only the default eligibility rules. Each polling result replaces the previous snapshot in a single transaction only after all pages validate. An empty complete result clears that provider. On failure, check the scheduled invocation and the private `sponsor_poll_state.synced_at` for that provider. The other provider can still commit its result. The pollers reject inconsistent counts, repeated identities, and pagination over 100 pages. Patreon requests 100 members per page.

Omit all bindings for an unused polling provider. A partial configuration fails that provider before any API request. Patreon also keeps its last successful roster if a member's `patron_status` is missing or unknown, or if an active member with a positive entitlement lacks an explicit `is_free_trial` flag. A null `patron_status` is ineligible.

D1 stores rotated Patreon credentials in `sponsor_patreon_oauth`, scoped to the configured client and campaign. Restrict access to the database and its exports accordingly. To reauthorize a revoked client or recover from a rotation interrupted before persistence, pause polling, update the creator token secrets, remove that client's matching saved OAuth row, and resume polling. The prior roster remains available through reauthorization.

### Approving a public alias and linking records

Confirm that the supporter consents to publishing the exact alias and platform name, then add the alias to `sponsor_people` and the verified private identity to `sponsor_links`. Use Afdian's `user.user_id`, Patreon's campaign member ID, and the Ko-fi payment's stored `source_id`. Use the same person ID only when the supporter confirms all linked records. Matching aliases, account names, and email addresses never link records. Entries appear only while they have at least one eligible record. Ko-fi callbacks identify payments individually. Link additional payments explicitly when they should count toward an approved alias. A linked payment reflects historical support and remains eligible unless removed by a maintainer or marked private. For an opt-out, delete the person's row or remove the specific link. An approval change takes effect on the next request.

When the supporter also approves an avatar, set `sponsor_people.public_avatar_url` to the site asset path (for example, `/media/sponsors/example.webp`) or to a public HTTPS URL. Existing approvals keep their initials until an avatar is assigned. For the amount bubble, set `public_amount` in whole currency units (for example, `39`) and `public_currency` to the ISO currency code (for example, `CNY`) when the supporter approves the exact amount for publication. The bubble requires both fields. Provider sync and webhooks keep deriving eligibility and rank from platform records. The amount on the public profile is maintained separately, so recurring charges and cross-platform records do not silently change the public amount.

Synthetic approval example for a private SQL file:

```sql
INSERT INTO sponsor_people (id, public_alias, public_amount, public_currency)
VALUES ('person-example', 'Example Alias', 39, 'CNY');
INSERT INTO sponsor_links (provider, source_id, person_id)
VALUES ('afdian', 'confirmed-afdian-user-id', 'person-example');
```

### Ko-fi export bootstrap

If a webhook's message ID and transaction ID already belong to two different rows, both rows become ineligible. Their approval links stay separate. Check the original private records and consent before resolving the discrepancy. A later public retry cannot restore eligibility.

1. Download payment history privately. Keep the raw files out of Git and use them only to verify the eligible payment, its exact Ko-fi transaction identifier, and the supporter's consent. Skip known private payments, rows with unverified identity, and rows without a stable Ko-fi ID. Connect each historical payment only when there is explicit consent for that provider.
2. Convert approved rows into a minimal local SQL file of transaction ID, rank, and the linked alias. Use the same configured membership names and USD tip thresholds as live ingestion. The integer ranks used by the migration are `0` (general) through `4` (Priestess). If a webhook row already exists, use its existing `source_id`; this may be `message:<id>` when the first delivery had only a message ID. Never replace an existing private or otherwise ineligible row with the export.
3. Apply the file with Wrangler's D1 execute command. Validate the file against local D1 first. Keep raw exports, approval evidence, provider IDs, and the SQL containing actual records private.

Synthetic example for an approved USD 7 Ko-fi tip:

```sql
INSERT INTO sponsor_kofi_payments (source_id, transaction_id, rank)
VALUES ('transaction:example-txn', 'example-txn', 1)
ON CONFLICT DO NOTHING;

INSERT INTO sponsor_people (id, public_alias) VALUES ('example-person', 'Example Alias')
ON CONFLICT DO NOTHING;

INSERT INTO sponsor_links (provider, source_id, person_id)
SELECT 'kofi', source_id, 'example-person'
FROM sponsor_kofi_payments WHERE transaction_id = 'example-txn' AND rank IS NOT NULL
ON CONFLICT DO NOTHING;
```

### Local verification

Run the provider and SQLite regression tests from the repository root:

```sh
sponsor_test_dir="$(mktemp -d)"
pnpm exec tsc tests/sponsors.test.ts cloudflare-env.d.ts --module commonjs --target es2022 --esModuleInterop --strict --skipLibCheck --outDir "$sponsor_test_dir"
node --test "$sponsor_test_dir/tests/sponsors.test.js"
```

Build with `pnpm exec opennextjs-cloudflare build` using the installed site fonts. For a local-only D1 integration, place the following config at `.wrangler/sponsors-local/wrangler.jsonc`. Its D1 ID is an isolated test identifier and is used only with `--local`.

```json
{
  "name": "oem-blog-sponsors-local",
  "main": "../../worker.ts",
  "compatibility_date": "2026-03-01",
  "compatibility_flags": ["nodejs_compat", "global_fetch_strictly_public"],
  "assets": { "directory": "../../.open-next/assets", "binding": "ASSETS" },
  "d1_databases": [{
    "binding": "SPONSORS_DB",
    "database_name": "sponsors-local",
    "database_id": "00000000-0000-4000-8000-000000000001",
    "migrations_dir": "../../migrations"
  }],
  "triggers": { "crons": ["17 */6 * * *"] },
  "vars": { "KOFI_VERIFICATION_TOKEN": "local-test-token", "KOFI_MEMBERSHIP_TIERS": "{}" }
}
```

```sh
sponsor_config=".wrangler/sponsors-local/wrangler.jsonc"
pnpm exec wrangler d1 migrations apply SPONSORS_DB --local --config "$sponsor_config"
pnpm exec wrangler dev --local --test-scheduled --config "$sponsor_config" --port 8788
```

In another terminal, exercise the route, submit the same payment twice, and invoke the scheduled handler without any provider credentials. The webhook returns HTTP 200 for both deliveries. The roster remains empty until an alias is approved. Use the synthetic SQL above to link `example-txn` to a public alias, passing your test SQL file to `pnpm exec wrangler d1 execute SPONSORS_DB --local --config .wrangler/sponsors-local/wrangler.jsonc --file /path/to/test.sql`, then refresh the page.

```sh
curl -i 'http://127.0.0.1:8788/ja/community/supporters?ref=guide'
curl -i 'http://127.0.0.1:8788/ja/sponsors'
curl -i 'http://127.0.0.1:8788/__scheduled?cron=17+*%2F6+*+*+*'
curl -i --data-urlencode 'data={"verification_token":"local-test-token","message_id":"example-msg","kofi_transaction_id":"example-txn","is_public":true,"type":"Donation","currency":"USD","amount":"7.00"}' 'http://127.0.0.1:8788/api/sponsors/kofi'
```
