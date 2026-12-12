import { i18n } from '@/lib/i18n';
import { announcementResponse } from '../cache';
import meta from '../meta.json';

export const dynamicParams = false;

export function generateStaticParams() {
  return i18n.languages.map((locale) => ({ locale }));
}

export async function GET(_request: Request, context: { params: Promise<{ locale: string }> }) {
  const { locale } = await context.params;
  return announcementResponse(locale, {
    locale,
    latestId: meta.locales[locale as keyof typeof meta.locales]?.latestId ?? null,
    version: meta.version,
  });
}
