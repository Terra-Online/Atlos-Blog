import next from './.open-next/worker.js';
import type { SponsorsEnv } from './lib/sponsors/model';
import { syncSponsors } from './lib/sponsors/sync';

export default {
  fetch: next.fetch,
  scheduled(_controller, env) {
    return syncSponsors(env);
  },
} satisfies ExportedHandler<CloudflareEnv & SponsorsEnv>;
