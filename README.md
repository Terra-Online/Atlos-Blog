# Open Endfield Map Blog

## Site architecture

- The six locales in `lib/languages.json` are shared by the site, announcement generator and RSS build. Locale-prefixed links always win. For other page links, middleware uses a manual choice, then the browser's weighted language preferences, then English. The choice is a first-party preference cookie set only from the language picker. The redirect is private and must not be cached by the CDN. APIs, RSS and static assets bypass language selection.
- `lib/source.ts` defines Fumadocs MDX collections using the v16 macro. Fumadocs handles filenames, page trees and localized URLs. Search and indexes list actual translations. The shared article route also generates missing-language URLs so readers can open the original without a 404. The document sidebar, blog date and author attribution remain section-specific.
- Static content and author history are compiled before deployment. Only the build follows old Git paths. RSS and announcement clients retain their own payloads, stable identifiers and cache contracts. The announcement generator orders and caps each list before hashing it.
- Only the sponsor roster requires a live database. Keep private identity links, payments and OAuth tokens out of MDX, search, RSS, public assets and build inputs. See [sponsor operations](docs/sponsors.md) for the private D1 binding, scheduled sync and webhook.

Use the pinned pnpm version and run `pnpm test` for language and sponsor contracts. For a production-equivalent local check use `pnpm preview`. If starting Wrangler directly after the OpenNext build, run `pnpm exec opennextjs-cloudflare populateCache local` first so the read-only static cache is populated.

## Static assets and fonts

Images and runtime fonts are published with the site through Cloudflare Workers
Static Assets. Existing `/blogs/...` and `/fonts/...` URLs are preserved. The
Worker has no R2 binding or media proxy, and deployment does not upload to R2.

Complete UD font sources remain in the existing `opendfieldmap-blog` R2 bucket
under `fonts/UD/`. They are downloaded only as build inputs. This workflow never
commits font files to the repository; the UD sources and generated subsets remain
Git-ignored. `public/.assetsignore` also excludes the complete UD sources from
the deployed assets, so only their generated subsets are published.

### Local setup

Install [rclone](https://rclone.org/install/) and the font build tools:

```sh
python3 -m pip install -r scripts/requirements-fonts.txt
cp config.template.json config.json
```

Fill in the ignored `config.json` with R2 S3 credentials that can read the bucket.
An Object Read only token is sufficient. To create one, open **Cloudflare → R2
Object Storage → Overview → Account Details → API Tokens → Manage**. Copy the
Access Key ID and Secret Access Key into `r2.accessKeyId` and
`r2.secretAccessKey`, and set the account's S3 endpoint. See
[Cloudflare's authentication guide](https://developers.cloudflare.com/r2/api/tokens/).

Fetch the complete sources once, or again when the R2 source fonts change:

```sh
pnpm run fetch:ud-fonts --dry-run
pnpm run fetch:ud-fonts
pnpm run generate:ud-subsets
pnpm dev
```

`fetch:ud-fonts` copies from R2 to the local `public/fonts/UD` directory, with 32
concurrent downloads and checksums to skip unchanged sources. It never uploads
or deletes R2 objects. `r2.concurrency` controls download concurrency.
`UD_FONT_SOURCE_DIR` overrides the local source directory;
`UD_FONT_SUBSET_DIR` overrides the generated subset directory.

Every production build regenerates subsets from the current content before
building Next.js. Once the complete sources are present, builds and deployments
do not need R2 credentials or a network connection to R2:

```sh
pnpm build
pnpm preview
pnpm run deploy
```

### GitHub Actions

Set the repository's `BLOG_R2_CONFIG` Actions secret to the contents of the local
`config.json`. The existing Cloudflare deployment secrets are still required.
CI installs the pinned font tools, downloads complete sources to its temporary
checkout, and builds fresh subsets. It does not commit fonts, cache them, or
upload them as GitHub artifacts. An always-run cleanup removes the downloaded
fonts, subsets and temporary credentials after the job.

## Announcement cache

`/api/<locale>/announcements/latest` exposes the generated content hash as
`version`. This changes when published content changes, including edits under
the same `latestId`. The announcement list serves the current release for any
`?v=` value. Both endpoints require browser revalidation and allow up to 60
seconds of edge caching.

Local and GitHub Actions deployments purge the locale prefixes from generated
metadata after every successful Worker deployment. The first deployment with
this policy also evicts existing entries with the old one-year edge TTL,
including cached `?v=` requests. The zone's announcement cache rules must honor
the origin TTL. Verify the short response header and the generated `version` on
`/latest` after rollout, including the Russian endpoint, and check the list
with the current `?v=` value.

Set `CF_BLOG_CACHE_API_TOKEN` in the environment or `.dev.vars` locally, or as
an Actions secret, if `CLOUDFLARE_API_TOKEN` lacks Cache Purge permission for the
blog zone. `CF_BLOG_CACHE_ZONE_ID` can be set in the same local environment or
as an Actions variable. Without that ID, the token also needs Zone Read for
zone lookup. If deployment succeeds and the purge fails, fix the credentials
and rerun `pnpm run purge:announcements-cache` using the deployed release's
generated metadata.
