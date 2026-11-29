export const tiers = ['general', 'perlica', 'laevatain', 'fiona', 'priestess'] as const;
export type Tier = typeof tiers[number];

export const providers = ['afdian', 'kofi', 'patreon'] as const;
export type Provider = typeof providers[number];
export type PollingProvider = Exclude<Provider, 'kofi'>;

export type Entitlement = { sourceId: string; rank: number };
export type Sponsor = {
  alias: string;
  avatar?: string;
  amount?: { value: number; currency: string };
  tier: Tier;
  providers: Provider[];
};

export interface SponsorsEnv {
  SPONSORS_DB?: D1Database;
  AFDIAN_USER_ID?: string;
  AFDIAN_API_TOKEN?: string;
  AFDIAN_PLAN_TIERS?: string;
  PATREON_CAMPAIGN_ID?: string;
  PATREON_CLIENT_ID?: string;
  PATREON_CLIENT_SECRET?: string;
  PATREON_ACCESS_TOKEN?: string;
  PATREON_REFRESH_TOKEN?: string;
  PATREON_TIER_IDS?: string;
  KOFI_VERIFICATION_TOKEN?: string;
  KOFI_MEMBERSHIP_TIERS?: string;
}

export function record(value: unknown): Record<string, unknown> | undefined {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? value as Record<string, unknown>
    : undefined;
}

export function identifier(value: unknown): value is string {
  return typeof value === 'string' && /^[a-zA-Z0-9_.:-]{1,128}$/.test(value);
}

export function rankMap(config: string): Map<string, number> {
  const entries = record(JSON.parse(config));
  if (!entries) throw new Error('Tier mapping must be a JSON object.');

  const map = new Map<string, number>();
  for (const [key, value] of Object.entries(entries)) {
    const rank = tiers.findIndex((tier) => tier === value);
    if (!key.trim() || key !== key.trim() || rank < 0) throw new Error('Invalid tier mapping.');
    map.set(key, rank);
  }
  return map;
}
