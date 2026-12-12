import type { I18nConfig } from 'fumadocs-core/i18n';
import labels from './languages.json';

export const i18n: I18nConfig = {
  defaultLanguage: 'en',
  fallbackLanguage: null,
  languages: Object.keys(labels),
};

export const languageLabels: Record<string, string> = labels;

export const localeCookie = 'oem_blog_locale';

export function postDate(value: unknown, lang: string) {
  if (!(value instanceof Date) && typeof value !== 'string') return;
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return;
  return {
    iso: date.toISOString(),
    label: date.toLocaleDateString(lang, {
      timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short', year: 'numeric',
    }),
  };
}

export function localizePath(path: string, lang: string) {
  const segments = path.split('/').filter(Boolean);
  if (i18n.languages.includes(segments[0])) segments.shift();
  const rest = segments.join('/');
  return rest && rest !== 'home' ? `/${lang}/${rest}` : `/${lang}`;
}

// Absolute page links in older MDX should stay in the article's language,
// even when the visitor's saved preference is for a different language.
export function articleHref(href: string | undefined, lang: string) {
  if (!href || !/^\/(?:blogs|community|docs|sponsors)(?:[/?#]|$)/.test(href)) return href;
  if (/\.[^/]+$/.test(href.split(/[?#]/, 1)[0])) return href;
  return `/${lang}${href}`;
}

export function preferredLanguage(saved: string | undefined, header: string | null) {
  if (saved && i18n.languages.includes(saved)) return saved;
  let best = i18n.defaultLanguage;
  let weight = 0;
  for (const entry of header?.split(',') ?? []) {
    const [tag, quality] = entry.trim().toLowerCase().split(/\s*;\s*q\s*=\s*/);
    const q = quality === undefined ? 1 : Number(quality);
    if (!(q > weight && q <= 1) || !/^[a-z]{2}(-[a-z0-9]{1,8})*$/.test(tag)) continue;
    const [base, ...parts] = tag.split('-');
    const traditional = parts.includes('hant') ||
      (!parts.includes('hans') && parts.some(part => ['hk', 'tw', 'mo'].includes(part)));
    const lang = base === 'zh' ? (traditional ? 'zh-hk' : 'zh-cn') : base;
    if (i18n.languages.includes(lang)) {
      best = lang;
      weight = q;
    }
  }
  return best;
}

export const sectionLabels = {
  docs: {
    en: "Docs",
    ja: "ドキュメント",
    ko: "문서",
    ru: "Документация",
    "zh-cn": "文档",
    "zh-hk": "文件",
  },
  community: {
    en: "Community",
    ja: "コミュニティ",
    ko: "커뮤니티",
    ru: "Сообщество",
    "zh-cn": "社区",
    "zh-hk": "社群",
  },
  blog: {
    en: "Blog",
    ja: "ブログ",
    ko: "블로그",
    ru: "Блог",
    "zh-cn": "博客",
    "zh-hk": "部落格",
  },
  sponsors: {
    en: "Sponsors",
    ja: "スポンサー",
    ko: "후원자",
    ru: "Спонсоры",
    "zh-cn": "赞助者",
    "zh-hk": "贊助者",
  },
};
