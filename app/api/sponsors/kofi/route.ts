import { getSponsorsEnv } from '@/lib/sponsors/cloudflare';
import { handleKofi } from '@/lib/sponsors/kofi';

export async function POST(request: Request) {
  return handleKofi(request, getSponsorsEnv());
}
