import { siteSections } from '@/lib/source';
import { createI18nSearchAPI } from 'fumadocs-core/search/server';
import type { NextRequest } from 'next/server';
import { i18n } from '@/lib/i18n';

const search = createI18nSearchAPI('advanced', {
  i18n,
  indexes: () => Promise.all(siteSections.flatMap(({ source }) =>
    source.getPages().map(async (page) => ({
      title: page.data.title,
      description: page.data.description,
      url: page.url,
      id: page.url,
      locale: page.locale ?? i18n.defaultLanguage,
      structuredData: await page.data.structuredData(),
    })),
  )),
});

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get('query');
  if (!query) return Response.json([]);

  const locale = request.nextUrl.searchParams.get('locale') ?? undefined;
  const tag = request.nextUrl.searchParams.get('tag') ?? undefined;

  if (locale) {
    return Response.json(await search.search(query, { locale, tag }));
  }

  const merged = await Promise.all(
    i18n.languages.map((l) => search.search(query, { locale: l, tag })),
  );

  return Response.json(dedupeResults(merged));
}

function dedupeResults(
  merged: Awaited<ReturnType<typeof search.search>>[],
) {
  const deduped = new Map<string, (typeof merged)[number][number]>();
  for (const list of merged) {
    for (const item of list) {
      const key = `${item.url}::${item.type}`;
      if (!deduped.has(key)) deduped.set(key, item);
    }
  }

  return Array.from(deduped.values());
}
