import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import type { ReactNode } from 'react';
import { source } from '@/lib/source';
import { sectionLabels } from '@/lib/i18n';
import { SiteBrand } from '@/app/components/site-brand';

export default async function LangDocsLayout({ params, children }: {
  params: Promise<{ lang: string }>;
  children: ReactNode;
}) {
  const { lang } = await params;
  const tree = { ...source.getPageTree(lang), name: sectionLabels.docs[lang as keyof typeof sectionLabels.docs] };
  return (
    <DocsLayout tree={tree} nav={{ title: <SiteBrand />, url: `/${lang}` }} i18n>
      {children}
    </DocsLayout>
  );
}
