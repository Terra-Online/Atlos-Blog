import Link from 'next/link';
import { languageLabels } from '@/lib/i18n';

const messages: Record<string, string> = {
  en: 'This page is not available in English. Read it in',
  'zh-cn': '此页暂无简体中文版本。可查看',
  'zh-hk': '此頁暫無繁體中文版本。可查看',
  ja: 'このページの日本語版はありません。閲覧できる言語',
  ko: '이 페이지는 아직 한국어로 제공되지 않습니다. 사용 가능한 언어',
  ru: 'Русского перевода пока нет. Доступная версия',
};

export function MissingTranslation({ lang, url, sourceLocale }: {
  lang: string;
  url: string;
  sourceLocale: string;
}) {
  return (
    <section aria-live="polite" className="rounded-lg border border-fd-border bg-fd-muted/40 px-5 py-4 text-sm">
      {messages[lang]} <Link href={url} hrefLang={sourceLocale} className="underline">{languageLabels[sourceLocale]}</Link>
    </section>
  );
}
