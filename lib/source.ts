import { loader } from 'fumadocs-core/source';
import { pageSchema } from 'fumadocs-core/source/schema';
import { defineDocs } from 'fumadocs-mdx/macro';
import { i18n, type sectionLabels } from './i18n';

const docs = defineDocs({ dir: 'content/docs' });
const blogs = defineDocs({ dir: 'content/blogs', docs: { schema: pageSchema.passthrough() } });
const community = defineDocs({ dir: 'content/community' });
const sponsors = defineDocs({ dir: 'content/sponsors' });

// Keep indexes and search local to each language. Only a direct article link
// can fall back, and it shows the original language explicitly.
export const source = loader({ baseUrl: '/docs', i18n, source: docs.toFumadocsSource() });
export const blogSource = loader({ baseUrl: '/blogs', i18n, source: blogs.toFumadocsSource() });
export const communitySource = loader({ baseUrl: '/community', i18n, source: community.toFumadocsSource() });
export const sponsorsSource = loader({ baseUrl: '/sponsors', i18n, source: sponsors.toFumadocsSource() });

export const siteSections = [
  { key: 'docs', href: '/docs', source },
  { key: 'blog', href: '/blogs', source: blogSource },
  { key: 'community', href: '/community', source: communitySource },
  { key: 'sponsors', href: '/sponsors', source: sponsorsSource },
] as const satisfies ReadonlyArray<{
  key: keyof typeof sectionLabels;
  href: string;
  source: typeof source;
}>;

export function resolveArticle(collection: typeof source, slugs: string[], lang: string) {
  for (const locale of new Set([lang, i18n.defaultLanguage, ...i18n.languages])) {
    const page = collection.getPage(slugs, locale);
    if (page) return page;
  }
}
