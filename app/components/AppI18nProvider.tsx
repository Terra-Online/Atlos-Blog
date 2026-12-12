'use client';

import { type ReactNode, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { RootProvider } from 'fumadocs-ui/provider/next';
import type { Translations } from 'fumadocs-ui/i18n';
import { i18n, localeCookie, localizePath } from '@/lib/i18n';

const messages: Partial<Record<keyof Translations, Record<string, string>>> = {
  'Choose a language(language switcher)': { 'zh-cn': '选择语言', 'zh-hk': '選擇語言', ja: '言語を選択', ko: '언어 선택', ru: 'Выбрать язык' },
  'Search(search trigger)': { 'zh-cn': '搜索', 'zh-hk': '搜尋', ja: '検索', ko: '검색', ru: 'Поиск' },
  'No results found(search dialog)': { 'zh-cn': '未找到结果', 'zh-hk': '找不到結果', ja: '該当する結果がありません', ko: '검색 결과가 없습니다', ru: 'Ничего не найдено' },
  'On this page(table of contents)': { 'zh-cn': '本页目录', 'zh-hk': '本頁目錄', ja: '目次', ko: '목차', ru: 'На этой странице' },
  'Previous Page(pagination)': { 'zh-cn': '上一页', 'zh-hk': '上一頁', ja: '前のページ', ko: '이전 페이지', ru: 'Назад' },
  'Next Page(pagination)': { 'zh-cn': '下一页', 'zh-hk': '下一頁', ja: '次のページ', ko: '다음 페이지', ru: 'Далее' },
  'Toggle Menu(home layout header)(aria-label)': { 'zh-cn': '切换菜单', 'zh-hk': '切換選單', ja: 'メニュー', ko: '메뉴 열기/닫기', ru: 'Меню' },
  'Toggle Theme(theme switcher)(aria-label)': { 'zh-cn': '切换主题', 'zh-hk': '切換主題', ja: 'テーマを切り替え', ko: '테마 전환', ru: 'Сменить тему' },
};

export function AppI18nProvider({ locale, locales, children }: {
  locale: string;
  locales: { name: string; locale: string }[];
  children: ReactNode;
}) {
  const router = useRouter();
  const onChange = useCallback((nextLocale: string) => {
    if (!i18n.languages.includes(nextLocale)) return;
    // Opening a shared URL must not overwrite an explicit language choice.
    document.cookie = `${localeCookie}=${nextLocale}; Path=/; Max-Age=31536000; SameSite=Lax`;
    const { pathname, search, hash } = window.location;
    router.push(localizePath(pathname, nextLocale) + search + hash);
  }, [router]);

  const translations = Object.fromEntries(Object.entries(messages)
    .filter(([, labels]) => labels[locale])
    .map(([key, labels]) => [key, labels[locale]]));
  const search = translations['Search(search trigger)'];
  if (search) {
    translations['Search(search dialog)'] = search;
    translations['Open Search(search trigger)(aria-label)'] = search;
  }

  return (
    <RootProvider
      theme={{ disableTransitionOnChange: false }}
      i18n={{ locale, locales, translations, onLocaleChange: onChange }}
    >
      {children}
    </RootProvider>
  );
}
