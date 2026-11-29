import { getCloudflareContext } from '@opennextjs/cloudflare';
import type { SponsorsEnv } from './model';

export function getSponsorsEnv(): SponsorsEnv {
  try {
    const { env } = getCloudflareContext();
    return env as CloudflareEnv & SponsorsEnv;
  } catch {
    // Plain Next.js development and builds can run without Worker bindings.
    return {};
  }
}
