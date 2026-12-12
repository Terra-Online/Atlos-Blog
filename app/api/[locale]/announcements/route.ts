import { i18n } from '@/lib/i18n';
import { announcementResponse } from './cache';
import announcements from './data.json';

export const dynamicParams = false;

export function generateStaticParams() {
  return i18n.languages.map((locale) => ({ locale }));
}

export async function GET(_request: Request, context: { params: Promise<{ locale: string }> }) {
  const { locale } = await context.params;
  // The generator sorts, limits and hashes the exact list served here.
  return announcementResponse(locale, announcements[locale as keyof typeof announcements] ?? []);
}
