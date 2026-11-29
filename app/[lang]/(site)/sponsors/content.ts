import { sectionLabels } from '@/lib/i18n';

type Locale = keyof typeof sectionLabels.sponsors;
type Copy = {
  intro: string;
  hall: string;
  roster: string;
  empty: string;
  general: string;
  articles: string;
  sponsor: string;
  funding: string;
  guide: string;
  afdian: string;
};

export const copy: Record<Locale, Copy> = {
  en: {
    intro: 'Thank you to everyone who helps keep Open Endfield Map running and growing.',
    hall: 'Hall of Fame',
    roster: 'Individual supporters',
    empty: 'Supporters can choose to have their names listed here. Thank you also to everyone who gives privately.',
    general: 'Supporters',
    articles: 'More to explore',
    sponsor: 'Sponsor us',
    funding: 'Your support helps cover hosting, map updates, and continued development.',
    guide: 'Support guide and perks',
    afdian: 'Afdian',
  },
  'zh-cn': {
    intro: '感谢每一位支持者，帮助终末地地图集持续运行与更新。',
    hall: '赞助荣誉墙',
    roster: '个人赞助者',
    empty: '赞助者可自愿在此署名。也感谢每一位选择不公开署名的赞助者。',
    general: '赞助者',
    articles: '更多内容',
    sponsor: '赞助我们',
    funding: '你的赞助将用于服务器开支、地图更新和后续开发。',
    guide: '赞助指南与权益',
    afdian: '爱发电',
  },
  'zh-hk': {
    intro: '感謝每一位支持者，讓終末地地圖集得以持續運作與更新。',
    hall: '贊助榮譽牆',
    roster: '個人贊助者',
    empty: '贊助者可自願在此署名。也感謝每一位選擇不公開署名的贊助者。',
    general: '贊助者',
    articles: '更多內容',
    sponsor: '贊助我們',
    funding: '你的贊助將用於伺服器開支、地圖更新和後續開發。',
    guide: '贊助指南與權益',
    afdian: '愛發電',
  },
  ja: {
    intro: 'Open Endfield Map の運営と発展を支えてくださる皆さまに、心より感謝します。',
    hall: '特別協力者',
    roster: '個人スポンサー',
    empty: 'ご希望の方のお名前をこちらに掲載します。匿名でご支援くださる皆さまにも感謝いたします。',
    general: 'サポーター',
    articles: '関連ページ',
    sponsor: 'プロジェクトを支援する',
    funding: 'ご支援は、サーバーの運用、マップの更新、今後の開発に役立てられます。',
    guide: '支援ガイドと特典',
    afdian: 'Afdian',
  },
  ko: {
    intro: 'Open Endfield Map의 운영과 발전을 함께해 주시는 모든 분께 감사드립니다.',
    hall: '명예의 전당',
    roster: '개인 후원자',
    empty: '공개를 원하시는 분의 이름을 여기에 표시합니다. 익명으로 후원해 주시는 분들께도 감사드립니다.',
    general: '후원자',
    articles: '관련 글',
    sponsor: '프로젝트 후원하기',
    funding: '후원금은 서버 운영, 지도 업데이트, 지속적인 개발에 쓰입니다.',
    guide: '후원 안내 및 혜택',
    afdian: 'Afdian',
  },
  ru: {
    intro: 'Спасибо всем, кто помогает поддерживать и развивать Open Endfield Map.',
    hall: 'Зал славы',
    roster: 'Индивидуальные спонсоры',
    empty: 'Здесь могут появиться имена тех, кто согласится на публикацию. Спасибо и тем, кто поддерживает нас анонимно.',
    general: 'Спонсоры',
    articles: 'По теме',
    sponsor: 'Поддержать проект',
    funding: 'Ваша поддержка помогает оплачивать хостинг, обновлять карту и продолжать разработку.',
    guide: 'Как поддержать проект и какие есть бонусы',
    afdian: 'Afdian',
  },
};

type Honoree = {
  name: string;
  avatar?: string;
  href?: string;
  note?: Partial<Record<Locale, string>>;
};

export const hallOfFame: readonly Honoree[] = [];

export const tierNames = {
  priestess: 'Priestess',
  fiona: 'Fiona',
  laevatain: 'Laevatain',
  perlica: 'Perlica',
};

export const platforms = {
  afdian: { href: 'https://afdian.com/a/cirisus' },
  kofi: { name: 'Ko-fi', href: 'https://ko-fi.com/cirisus' },
  patreon: { name: 'Patreon', href: 'https://www.patreon.com/cw/cirisus/membership' },
};
