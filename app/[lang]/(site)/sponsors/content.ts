import { sectionLabels } from '@/lib/i18n';

type Locale = keyof typeof sectionLabels.sponsors;
type Copy = {
  title: string;
  intro: string;
  hall: string;
  roster: string;
  anonymous: string;
  credit: string;
  friends: string;
  editor: string;
  community: string;
  technology: string;
  other: string;
  articles: string;
  sponsor: string;
  funding: string;
  guide: string;
  afdian: string;
};

export const copy: Record<Locale, Copy> = {
  en: {
    title: 'Project support',
    intro: 'Open Endfield Map is maintained by the community. Thank you for supporting the project.',
    hall: 'Special thanks',
    roster: 'Acknowledgments',
    anonymous: 'Thank you for {count} contributions made without a public credit.',
    credit: 'Only sponsors who opt in are listed.',
    friends: 'Community links',
    editor: 'Blueprint editor',
    community: 'Blueprint sharing',
    technology: 'Tools and services',
    other: 'About the project',
    articles: 'Related pages',
    sponsor: 'Sponsorship options',
    funding: 'Contributions cover hosting, map updates and development.',
    guide: 'Sponsorship guide',
    afdian: 'Afdian',
  },
  'zh-cn': {
    title: '赞助与致谢',
    intro: '终末地地图集由社区共同维护。感谢各位对项目的支持。',
    hall: '特别鸣谢',
    roster: '赞助致谢',
    anonymous: '感谢 {count} 份未署名的支持。',
    credit: '仅列出同意公开署名的赞助者。',
    friends: '友情链接',
    editor: '蓝图编辑器',
    community: '蓝图分享社区',
    technology: '工具与服务',
    other: '项目信息',
    articles: '相关说明',
    sponsor: '赞助方式',
    funding: '赞助用于服务器开支、地图更新与功能开发。',
    guide: '赞助说明与权益',
    afdian: '爱发电',
  },
  'zh-hk': {
    title: '贊助與致謝',
    intro: '終末地地圖集由社群共同維護。感謝各位對項目的支持。',
    hall: '特別鳴謝',
    roster: '贊助致謝',
    anonymous: '感謝 {count} 份未署名的支持。',
    credit: '僅列出同意公開署名的贊助者。',
    friends: '友情連結',
    editor: '藍圖編輯器',
    community: '藍圖分享社群',
    technology: '工具與服務',
    other: '項目資訊',
    articles: '相關說明',
    sponsor: '贊助方式',
    funding: '贊助用於伺服器開支、地圖更新及功能開發。',
    guide: '贊助說明及權益',
    afdian: '愛發電',
  },
  ja: {
    title: 'ご支援について',
    intro: '終末地マップ集はコミュニティが運営しています。ご支援ありがとうございます。',
    hall: '特別協力',
    roster: 'ご支援へのお礼',
    anonymous: 'お名前を掲載していない {count} 件のご支援にも、心より感謝いたします。',
    credit: '掲載に同意された方のお名前のみ表示しています。',
    friends: '関連サイト',
    editor: '設計図エディター',
    community: '設計図共有コミュニティ',
    technology: '使用ツール・サービス',
    other: 'プロジェクト情報',
    articles: '関連情報',
    sponsor: '支援方法',
    funding: 'ご支援はサーバー費用、マップの更新、機能開発に充てられます。',
    guide: '支援方法と特典',
    afdian: 'Afdian',
  },
  ko: {
    title: '프로젝트 후원',
    intro: 'Open Endfield Map은 커뮤니티가 운영합니다. 후원해 주신 분들께 감사드립니다.',
    hall: '특별 기여자',
    roster: '후원에 감사드립니다',
    anonymous: '이름을 공개하지 않은 후원 {count}건에도 감사드립니다.',
    credit: '이름 공개에 동의한 후원자만 표시합니다.',
    friends: '관련 사이트',
    editor: '설계도 편집기',
    community: '설계도 공유 커뮤니티',
    technology: '사용 도구 및 서비스',
    other: '프로젝트 정보',
    articles: '관련 안내',
    sponsor: '후원 방법',
    funding: '후원금은 서버 운영, 지도 업데이트 및 기능 개발에 사용됩니다.',
    guide: '후원 안내 및 혜택',
    afdian: 'Afdian',
  },
  ru: {
    title: 'Поддержка проекта',
    intro: 'Карту Open Endfield Map развивает сообщество. Спасибо за поддержку проекта.',
    hall: 'Особая благодарность',
    roster: 'Благодарности',
    anonymous: 'Спасибо за поддержку без указания имени ({count}).',
    credit: 'В списке указаны только те, кто согласился на публикацию имени.',
    friends: 'Сайты сообщества',
    editor: 'Редактор чертежей',
    community: 'Обмен чертежами',
    technology: 'Инструменты и сервисы',
    other: 'О проекте',
    articles: 'По теме',
    sponsor: 'Способы поддержки',
    funding: 'Взносы идут на оплату серверов, обновление карты и разработку.',
    guide: 'Условия и бонусы',
    afdian: 'Afdian',
  },
};

export const communityLinks = [
  { name: 'EnKAD', href: 'https://enka.network/endfield/aic/', description: 'editor' },
  { name: 'Talos Pioneers', href: 'https://talospioneers.com/', description: 'community' },
] as const;

export const tools = [
  { name: 'Cloudflare', href: 'https://www.cloudflare.com/' },
  { name: 'OpenAI', href: 'https://openai.com/' },
  { name: 'Upstash', href: 'https://upstash.com/' },
  { name: 'Next.js', href: 'https://nextjs.org/' },
  { name: 'Fumadocs', href: 'https://fumadocs.dev/' },
];

type Honoree = {
  name: string;
  avatar?: string;
  href?: string;
  note?: Partial<Record<Locale, string>>;
};

export const hallOfFame: readonly Honoree[] = [];

export const platforms = {
  afdian: { href: 'https://afdian.com/a/cirisus' },
  kofi: { name: 'Ko-fi', href: 'https://ko-fi.com/cirisus' },
  patreon: { name: 'Patreon', href: 'https://www.patreon.com/cw/cirisus/membership' },
};
