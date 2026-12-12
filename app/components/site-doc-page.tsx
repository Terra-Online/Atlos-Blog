import { DocsBody, DocsDescription, DocsPage, DocsTitle } from 'fumadocs-ui/layouts/docs/page';
import defaultMdxComponents from 'fumadocs-ui/mdx';
import { Lightbox } from 'fumadocs-ui/components/image-zoom';
import { articleHref, i18n, postDate } from '@/lib/i18n';
import { notFound } from 'next/navigation';
import { getGitAuthorsForContentPath, resolveContentLastModified } from '@/lib/git-authors';
import { resolveArticle, type source } from '@/lib/source';
import { AuthorMeta } from './author-meta';
import { MdxImage } from './mdx-image';
import { MissingTranslation } from './missing-translation';

type Props = { params: Promise<{ lang: string; slug: string[] }> };

export function articleRoute(collection: typeof source) {
  async function find({ params }: Props) {
    const { slug, lang } = await params;
    const page = resolveArticle(collection, slug, lang);
    if (!page) notFound();
    return { page, lang };
  }

  function generateStaticParams() {
    // Include missing translations so a language switch never turns into a 404.
    const slugs = new Map(collection.getPages().map(page => [page.slugs.join('/'), page.slugs]));
    return [...slugs.values()].flatMap(slug => i18n.languages.map(lang => ({ lang, slug })));
  }

  async function generateMetadata(props: Props) {
    const { page } = await find(props);
    return { title: page.data.title, description: page.data.description };
  }

  async function Page(props: Props) {
    const { page, lang } = await find(props);
    const { data } = page;
    const path = data.info.fullPath;
    const docs = path.startsWith('content/docs/');
    const sponsors = path.startsWith('content/sponsors/');
    const missing = page.locale !== lang;
    const content = missing ? undefined : await data.load();
    const MDX = content?.body;
    const date = path.startsWith('content/blogs/') && 'date' in data ? postDate(data.date, lang) : undefined;
    const header = (
      <>
        <DocsTitle className={docs ? undefined : sponsors ? 'text-4xl' : 'text-4xl blog-title'}>
          {data.title}
        </DocsTitle>
        <DocsDescription className={docs ? 'site-doc-description' : 'site-doc-description text-base'}>
          {data.description}
        </DocsDescription>
        {date && (
          <p className="text-sm font-medium text-fd-primary">{date.label}</p>
        )}
        {sponsors ? <div className="site-author-meta border-b border-fd-border" /> : !missing && (
          <AuthorMeta
            authors={getGitAuthorsForContentPath(path)}
            lastModified={resolveContentLastModified(path)}
            locale={lang}
          />
        )}
      </>
    );
    const body = MDX ? (
      <DocsBody className={docs ? 'site-docs-body site-prose-body' : 'blog-post-body site-prose-body'}>
        <Lightbox>
          <MDX components={{
            ...defaultMdxComponents,
            img: MdxImage,
            a: ({ href, ...props }) => <defaultMdxComponents.a {...props} href={articleHref(href, lang)} />,
          }} />
        </Lightbox>
      </DocsBody>
    ) : (
      <MissingTranslation lang={lang} url={page.url} sourceLocale={page.locale ?? i18n.defaultLanguage} />
    );

    if (docs) return <DocsPage toc={content?.toc ?? []} full={data.full}>{header}{body}</DocsPage>;
    return (
      <main className="site-article-shell">
        <article>
          <header className="site-article-header">{header}</header>
          {body}
        </article>
      </main>
    );
  }

  return { Page, generateMetadata, generateStaticParams };
}
