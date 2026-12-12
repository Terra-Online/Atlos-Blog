import type { ReactNode } from 'react';
import { HomeLayout } from 'fumadocs-ui/layouts/home';
import { siteBaseOptions } from '@/app/components/shared';

export default async function SiteLayout({ params, children }: {
  params: Promise<{ lang: string }>;
  children: ReactNode;
}) {
  const { lang } = await params;
  return <HomeLayout {...siteBaseOptions(lang)} i18n>{children}</HomeLayout>;
}
