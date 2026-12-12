import { sectionLabels } from '@/lib/i18n';

type Locale = keyof typeof sectionLabels.sponsors;
type Copy = {
  title: string;
  intro: string;
  hall: string;
  roster: string;
  credit: string;
  partners: string;
  other: string;
  articles: string;
  sponsor: string;
  funding: string;
  guide: string;
  afdian: string;
};

export const copy: Record<Locale, Copy> = {
  en: {
    title: 'Thank you, sponsors',
    intro: 'Your support keeps Open Endfield Map running and helps us chart new regions as they open.',
    hall: 'Hall of Fame',
    roster: 'Individual supporters',
    credit: 'We only list people who choose to be named. Thank you to our anonymous supporters, too.',
    partners: 'Partners & friends',
    other: 'More about the project',
    articles: 'More to explore',
    sponsor: 'Sponsor us',
    funding: 'Your support helps cover hosting, map updates, and continued development.',
    guide: 'Support guide and perks',
    afdian: 'Afdian',
  },
  'zh-cn': {
    title: '感谢每一位赞助者',
    intro: '有了你们的支持，每当塔卫二开放新区域，我们都能继续为大家绘制地图、标注点位。',
    hall: '赞助荣誉墙',
    roster: '赞助者名单',
    credit: '这里仅展示自愿署名的赞助者。也谢谢每一位匿名支持我们的朋友。',
    partners: '合作伙伴与友链',
    other: '更多项目信息',
    articles: '更多内容',
    sponsor: '赞助我们',
    funding: '你的赞助将用于服务器开支、地图更新和后续开发。',
    guide: '赞助指南与权益',
    afdian: '爱发电',
  },
  'zh-hk': {
    title: '感謝每一位贊助者',
    intro: '有了你們的支持，每當塔衛二開放新區域，我們都能繼續為大家繪製地圖、標註點位。',
    hall: '贊助榮譽牆',
    roster: '贊助者名單',
    credit: '這裡只列出自願署名的贊助者。也謝謝每一位匿名支持我們的朋友。',
    partners: '合作夥伴與友情連結',
    other: '更多專案資訊',
    articles: '更多內容',
    sponsor: '贊助我們',
    funding: '你的贊助將用於伺服器開支、地圖更新和後續開發。',
    guide: '贊助指南與權益',
    afdian: '愛發電',
  },
  ja: {
    title: 'ご支援に感謝します',
    intro: '皆さまのご支援のおかげで、タロⅡに新たなエリアが開放されるたびに、地図を作り、スポットを追加できます。',
    hall: '特別協力者',
    roster: '個人スポンサー',
    credit: '掲載を希望された方のお名前のみご紹介しています。匿名でご支援くださる皆さまにも感謝いたします。',
    partners: 'パートナー・関連リンク',
    other: 'プロジェクトについて',
    articles: '関連ページ',
    sponsor: 'プロジェクトを支援する',
    funding: 'ご支援は、サーバーの運用、マップの更新、今後の開発に役立てられます。',
    guide: '支援ガイドと特典',
    afdian: 'Afdian',
  },
  ko: {
    title: '후원해 주셔서 감사합니다',
    intro: '여러분의 후원 덕분에 탈로스 II에 새로운 지역이 열릴 때마다 지도를 그리고 위치 정보를 추가할 수 있습니다.',
    hall: '명예의 전당',
    roster: '개인 후원자',
    credit: '공개를 원하시는 분의 이름만 표시합니다. 익명으로 후원해 주시는 분들께도 감사드립니다.',
    partners: '파트너 및 관련 사이트',
    other: '프로젝트 정보',
    articles: '관련 글',
    sponsor: '프로젝트 후원하기',
    funding: '후원금은 서버 운영, 지도 업데이트, 지속적인 개발에 쓰입니다.',
    guide: '후원 안내 및 혜택',
    afdian: 'Afdian',
  },
  ru: {
    title: 'Спасибо за поддержку',
    intro: 'Благодаря вам мы можем наносить на карту новые районы Талоса-II и отмечать интересные места.',
    hall: 'Зал славы',
    roster: 'Индивидуальные спонсоры',
    credit: 'Здесь указаны только те, кто согласился на публикацию. Спасибо и тем, кто поддерживает нас анонимно.',
    partners: 'Партнёры и друзья',
    other: 'О проекте',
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

export const platforms = {
  afdian: { href: 'https://afdian.com/a/cirisus' },
  kofi: { name: 'Ko-fi', href: 'https://ko-fi.com/cirisus' },
  patreon: { name: 'Patreon', href: 'https://www.patreon.com/cw/cirisus/membership' },
};
