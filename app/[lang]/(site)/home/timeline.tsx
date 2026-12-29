'use client';

import { useEffect, useRef } from 'react';
import { postDate } from '@/lib/i18n';
import './timeline.scss';

const headings = {
  en: 'Map history', 'zh-cn': '地图演进', 'zh-hk': '地圖演進',
  ja: '地図の歩み', ko: '지도 업데이트 기록', ru: 'История карты',
};

const closeLabels = {
  en: 'Close preview', 'zh-cn': '关闭预览', 'zh-hk': '關閉預覽',
  ja: 'プレビューを閉じる', ko: '미리보기 닫기', ru: 'Закрыть просмотр',
};

const worldPreview = ['3D Preview', '3D 预览', '3D 預覽', '3D プレビュー', '3D 미리보기', '3D-просмотр'];

const domains = [
  [
    ['opendfieldmap.org', 'Global map', '国际主站', '國際主站', 'グローバル版', '글로벌 지도', 'Основная карта'],
    ['opendfieldmap.cn', 'Mainland China mirror', '中国大陆镜像', '中國大陸鏡像', '中国本土ミラー', '중국 본토 미러', 'Зеркало в Китае'],
    ['oem.re', 'Share links', '地图分享短链', '地圖分享短鏈', '共有用短縮リンク', '공유 단축 링크', 'Короткие ссылки'],
  ],
  [
    ['satellite.oem.re', 'Satellite imagery', '昼夜卫星图', '晝夜衛星圖', '昼夜の衛星地図', '주야간 위성 지도', 'Спутниковая карта'],
    ['layer.oem.re', '3D terrain', '三维分层', '三維分層', '3D 地形', '3D 지형', '3D-карта'],
    ['intel.oem.re', 'Intel Hub', '档案中心', '檔案中心', '資料室', '정보 허브', 'Архив'],
    ['oea.oem.re', 'Archive scanner (ZIP)', '档案扫描工具（ZIP）', '檔案掃描工具（ZIP）', '資料スキャナー（ZIP）', '기록 스캐너 (ZIP)', 'Сканер архива (ZIP)'],
    ['world.oem.re', ...worldPreview],
  ],
];

// Asia server version dates (UTC+8). Branch dates refer to the linked
// implementation commits, not necessarily the public launch of each feature.
type Milestone = {
  date: string;
  hash: string;
  fork: boolean;
  names: string[];
  site?: string;
  shot?: string;
  behind?: string;
  extra?: string;
  repo?: string;
};

// Version key visuals archived at https://endfield.wiki.gg/wiki/Category:Version_images
const releases: { version: string; start: string; events: Milestone[] }[] = [
  { version: 'CBT2', start: '2025-02', events: [
    { date: '2025-02-24', hash: 'e50723d55a09914f81e9bedabd9aeb329930df11', fork: false, names: ["First commit","首次提交","首次提交","最初のコミット","첫 커밋","Первый коммит"] },
    { date: '2025-03-05', hash: '1240d69fa639c94c0eb555e4e008f3ff515b90cf', fork: false, site: 'https://opendfieldmap.org', shot: '/home/history/prototype.webp', names: ["Map prototype","地图原型","地圖原型","マップの試作","지도 프로토타입","Прототип карты"] },
    { date: '2025-03-29', hash: '6c7adf4b9a189111d8008d5c595bb1a4b836150c', fork: false, shot: '/home/history/collection.webp', names: ["Marker filters","点位筛选","點位篩選","マーカーフィルター","마커 필터","Фильтры меток"] },
    { date: '2025-09-24', hash: '5196c24e566031ad97762a9e4301d75527394d89', fork: false, shot: '/home/history/drag.webp', names: ["Draggable filters","可拖动筛选栏","可拖曳篩選列","フィルターの移動","필터 이동","Перемещение фильтров"] },
    { date: '2025-10-22', hash: '3d04f3da1fe6531c309813b9be0ed94b0e211ddd', fork: false, shot: '/home/history/dark.webp', names: ["Dark mode","深色模式","深色模式","ダークモード","다크 모드","Тёмная тема"] },
    { date: '2025-11-20', hash: '0ac6d2e95329e77331bdb8a95f5dba6d444d26f4', fork: false, behind: '/home/history/guide-zh.webp', extra: '/home/history/guide-ja.webp', shot: '/home/history/guide.webp', names: ["Multilingual guide","多语言引导","多語言導覽","多言語ガイド","다국어 가이드","Переводы руководства"] },
  ] },
  { version: 'CBT3', start: '2025-12', events: [
    { date: '2025-12-06', hash: '5dec0aae7f45abaee517810aaa8a17ee06deb1a3', fork: false, shot: '/home/history/lang.webp', names: ["Russian & Spanish","俄语与西语","俄語與西語","ロシア語・スペイン語","러시아어 및 스페인어","Русский и испанский"] },
    { date: '2025-12-18', hash: '8d93958e6603460c90c4ab6c049f261b017dadb4', fork: false, shot: '/home/history/wuling.webp', names: ["Wuling districts","武陵分区","武陵分區","武陵エリア分け","무릉 구역","Районы Улина"] },
    { date: '2025-12-20', hash: 'cd524e622be5d9130adea654943d8282c21a4c7d', fork: false, shot: '/home/history/labels.webp', names: ["Place labels","地名开关","地名開關","地名の切り替え","지명 표시","Названия мест"] },
    { date: '2025-12-24', hash: '149c74248c3a3aa371376c870a38223fb84eaa24', fork: false, shot: '/home/history/reset.webp', names: ["Reset markers","重置点位","重設點位","マーカーのリセット","마커 초기화","Сброс меток"] },
  ] },
  { version: '1.0', start: '2026-01-22', events: [
    { date: '2026-01-22', hash: '2fb0bb6ee429a29931c285643e1c6842b4018fd4', fork: false, shot: '/home/history/mobile.webp', names: ["Mobile guide","移动端引导","行動版導覽","モバイルガイド","모바일 가이드","Гид для телефона"] },
    { date: '2026-01-28', hash: '80d6e67fccb38cee4eec2fc2f7e663aea4125adc', fork: false, names: ["Installable app","桌面应用 PWA","桌面應用 PWA","PWA 対応","PWA 지원","Установка PWA"] },
    { date: '2026-01-28', hash: 'd27e4da93c19523a03d7680d81efbb19cb8e84ce', fork: false, shot: '/home/history/hide.webp', names: ["Hide collected","隐藏已收集","隱藏已收集","収集済みを非表示","수집 완료 숨기기","Скрытие собранного"] },
    { date: '2026-02-20', hash: 'b5b95a128bdd5a851f27769a92c42b09a521bac9', fork: false, shot: '/home/history/keys.webp', names: ["Keyboard shortcuts","键盘快捷键","鍵盤快捷鍵","ショートカット","단축키","Горячие клавиши"] },
  ] },
  { version: '1.1', start: '2026-03-12', events: [
    { date: '2026-03-22', hash: '990c895ef40b2d2221a9cc4124ae0cbea186cb7c', fork: false, shot: '/blogs/announcements/26March/fig4.webp', names: ["Archive text","档案全文","檔案全文","資料の全文表示","기록 전문","Тексты архива"] },
    { date: '2026-03-22', hash: 'db267b3b15a9ba87a0a920e6ebf1b9e39098e3b8', fork: false, shot: '/blogs/announcements/26March/fig3.webp', names: ["Global search","全局搜索","全域搜尋","全体検索","통합 검색","Глобальный поиск"] },
    { date: '2026-03-22', hash: 'c531ad15e39bc93f2708f26bcc2053ad2a3a9177', fork: false, shot: '/home/history/marker-link.webp', names: ["Marker sharing","点位分享","點位分享","地点の共有","마커 공유","Ссылки на метки"] },
    { date: '2026-04-07', hash: '5b24c194b2cad8c828927faba6bbcabffc7d8e20', fork: true, site: 'https://oem.re', names: ["OEM share links","OEM 分享短链","OEM 分享短鏈","OEM 共有短縮リンク","OEM 공유 단축 링크","Короткие ссылки OEM"] },
    { date: '2026-04-09', hash: 'ff219eee472ee52e672fb5caaa3cd6a224fe8090', fork: true, site: 'https://api.opendfieldmap.org', repo: 'Bayes', shot: '/home/history/login.webp', names: ["Bayes social sign-in","Bayes 第三方登录","Bayes 第三方登入","Bayes 外部ログイン","Bayes 소셜 로그인","Вход через Bayes"] },
    { date: '2026-04-15', hash: '641fe57c8f5610feeafebc88b5c0298cab5677e5', fork: false, shot: '/home/history/account.webp', names: ["Accounts","账号系统","帳號系統","アカウント","계정","Аккаунты"] },
  ] },
  { version: '1.2', start: '2026-04-17', events: [
    { date: '2026-04-30', hash: '6e49d0e614a9e7b3b1de0f96607525d009fe8297', fork: false, behind: '/blogs/announcements/26May/fig3.webp', shot: '/blogs/announcements/26May/fig2.webp', names: ["Location sync","位置同步","位置同步","位置の同期","위치 동기화","Синхронизация позиции"] },
    { date: '2026-05-10', hash: '050bf4e67a33e989ec6554525109c707c8f9ed5e', fork: false, shot: '/blogs/announcements/26May/fig4.webp', names: ["Screenshot uploads","点位截图上传","點位截圖上傳","画像投稿","스크린샷 업로드","Снимки игроков"] },
    { date: '2026-05-12', hash: '7097cbb4388ef97c9dcdfdd76ba3e5da609413a2', fork: false, shot: '/home/history/vote.webp', names: ["Photo likes & reports","图片点赞与举报","圖片按讚與檢舉","画像の評価と通報","이미지 추천 및 신고","Оценки и жалобы"] },
  ] },
  { version: '1.3', start: '2026-06-05', events: [
    { date: '2026-06-05', hash: 'f25fd636675b478d8be963ff906a23c90f869ce2', fork: false, behind: '/blogs/announcements/26June/fig2.webp', shot: '/blogs/announcements/26June/fig3.webp', names: ["Progress sync","进度同步","進度同步","進捗の同期","진행도 동기화","Синхронизация"] },
    { date: '2026-06-14', hash: '0439e29c554d9feb5d3c21794c223f7d00c8874e', fork: false, shot: '/blogs/announcements/26July/fig3.webp', names: ["Multi-image upload","多图上传","多圖上傳","複数画像の投稿","여러 이미지 업로드","Пакетная загрузка"] },
    { date: '2026-06-21', hash: 'a85b70bbd10cfeb274626139b39e900a31e7d298', fork: false, behind: '/home/history/point-preview-snow.jpg', extra: '/home/history/point-preview-north.jpg', shot: '/home/history/point-preview-islet.jpg', names: ["Link previews","点位链接预览","點位連結預覽","リンクプレビュー","링크 미리보기","Превью ссылок"] },
    { date: '2026-07-01', hash: '74c1f217d3ef61f48fbb91ff51dfa1530be15602', fork: false, shot: '/blogs/announcements/26July/fig2.webp', names: ["Top comment previews","热门评论预览","熱門留言預覽","人気コメントのプレビュー","인기 댓글 미리보기","Популярные комментарии"] },
  ] },
  { version: '1.4', start: '2026-07-16', events: [
    { date: '2026-07-26', hash: '8d05623f3a0511c527c93db92a8459a3d544f70c', fork: false, names: ["Trackpad zoom","触控板缩放","觸控板縮放","トラックパッド拡大","트랙패드 확대","Зум трекпадом"] },
    { date: '2026-08-03', hash: '45aa0dae15f85a15ca990cdb43afd0acf42542c9', fork: false, shot: '/home/history/translation.webp', names: ["Comment translation","评论翻译","留言翻譯","コメント翻訳","댓글 번역","Перевод отзывов"] },
    { date: '2026-08-03', hash: '4eb4e9d55f0da6ada0c0f9ae7827759789f85247', fork: false, shot: '/blogs/announcements/26Aug/fig1.webp', names: ["Notifications","通知中心","通知中心","通知センター","알림 센터","Уведомления"] },
    { date: '2026-08-16', hash: 'd84aebc1b656bbfc5414e6914c90daffb8159017', fork: true, shot: '/blogs/announcements/26Sept/fig2.webp', site: 'https://oem.re/intel', names: ["Intel Hub","档案中心","檔案中心","資料室","정보 허브","Архив"] },
  ] },
  { version: '1.5', start: '2026-09-02', events: [
    { date: '2026-09-08', hash: 'bff0a1332fcc15e7708cd690d1db3cc3c5daf769', fork: true, shot: '/home/sdk.webp', site: 'https://sdk.opendfieldmap.org/demo/', repo: 'OEM-SDK', names: ["OEM SDK","OEM SDK","OEM SDK","OEM SDK","OEM SDK","OEM SDK"] },
    { date: '2026-09-10', hash: '76f363f60f143c3f204682b6fa560dc1d7927a9e', fork: false, shot: '/home/history/photo-share.webp', names: ["Photo sharing links","图片分享链接","圖片分享連結","画像共有リンク","이미지 공유 링크","Ссылки на снимки"] },
    { date: '2026-09-13', hash: '9c4b508e7d554a3349a4599bc42cfeb9ba3f842c', fork: false, shot: '/home/history/comment-share.webp', names: ["Comment links","评论定位","留言定位","コメントリンク","댓글 링크","Ссылки на отзывы"] },
    { date: '2026-09-24', hash: '2e915dc312254e4d03e3ea5cd8b31f2df80f7456', fork: false, shot: '/blogs/announcements/26Sept/fig3.webp', names: ["Context menus","右键菜单","右鍵選單","右クリックメニュー","우클릭 메뉴","Контекстное меню"] },
  ] },
  { version: '1.6', start: '2026-10-15', events: [
    { date: '2026-10-15', hash: '46df60c633895ed2286bb7f769014ca06d06c18d', fork: true, shot: '/blogs/announcements/26Oct/fig1.webp', site: 'https://opendfieldmap.org/me/', names: ["User Center","用户中心","用戶中心","ユーザーセンター","사용자 센터","Личный кабинет"] },
    { date: '2026-10-17', hash: '8022bc9c33bcc40b1725d0c7961ae9791f59b082', fork: false, shot: '/home/history/spoiler.webp', names: ["Spoiler tags","剧透遮罩","防劇透遮罩","ネタバレ防止","스포일러 가리기","Скрытие спойлеров"] },
    { date: '2026-10-19', hash: '282318cd2ae65ec66fe898435de8f2d9a9cef8d2', fork: false, shot: '/home/history/editor.webp', names: ["Rich text editor","富文本编辑","富文字編輯","リッチテキスト","서식 편집기","Редактор текста"] },
    { date: '2026-11-01', hash: '7644ef433466decebb0d710035e5f0a520473e95', fork: true, shot: '/home/history/valley.webp', site: 'https://satellite.oem.re', names: ["Valley IV satellite map","四号谷地卫星图","四號谷地衛星圖","四号谷地の衛星地図","4번 협곡 위성 지도","Спутниковая карта Долины IV"] },
  ] },
  { version: '1.7', start: '2026-11-25', events: [
    { date: '2026-11-28', hash: '25c8619e4e2ddc2f152b1620335d7ac705c88006', fork: false, shot: '/blogs/announcements/26Nov/fig3.webp', names: ["In-map feedback","地图内反馈","地圖內回饋","フィードバック","피드백","Обратная связь"] },
    { date: '2026-11-28', hash: 'c72b120da4fbdb620053d699e16429d07b1f1296', fork: true, shot: '/blogs/announcements/26Nov/fig1.webp', site: 'https://layer.oem.re', names: ["3D map overview","三维地图总览","三維地圖總覽","3D マップ全景","3D 지도 전체 보기","Обзор 3D-карты"] },
    { date: '2026-12-04', hash: '7f5fb1360c9eb2854289a2c628e1295eed2240a9', fork: false, behind: '/home/history/wuling-terrain.webp', shot: '/home/history/city-light.webp', site: 'https://satellite.oem.re', names: ["Wuling satellite map","武陵卫星图","武陵衛星圖","武陵の衛星地図","무릉 위성 지도","Спутниковая карта Улина"] },
    { date: '2026-12-14', hash: '01ab6118e4f2eaf313caf679812df395c526c7cc', fork: false, behind: '/home/history/valley-night.webp', shot: '/home/history/city-night.webp', site: 'https://satellite.oem.re', names: ["Night satellite map","夜间卫星图","夜間衛星圖","夜間の衛星地図","야간 위성 지도","Ночная спутниковая карта"] },
    { date: '2026-12-20', hash: 'f67786e51c7ffd1dfb546eced75a8d4adb9e8f2d', fork: true, behind: '/home/history/world-detail.webp', shot: '/home/history/world-hub.webp', site: 'https://world.oem.re', names: worldPreview },
  ] },
];

// Leave a short flat face between the two rounded corners. Restore the
// canvas transform before filling to keep the cap in the rail's colour space.
function drawCap(ctx: CanvasRenderingContext2D, x: number, y: number, angle: number, paint: string | CanvasGradient) {
  const radius = ctx.lineWidth * .36;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.roundRect(-1, -ctx.lineWidth / 2, radius + 1, ctx.lineWidth, [0, radius, radius, 0]);
  ctx.restore();
  ctx.fillStyle = paint;
  ctx.fill();
}

// Give each branch a straight tangent at both ends and keep consecutive
// junctions in date order, especially where a merge precedes a fork.
const branchWidth = 164;
const layout = releases.map(({ events, ...release }, group) => {
  let cursor = events[0].fork ? 108 : 64;
  // Reserve room for the key visual opposite the first product shot.
  const artAbove = events.findIndex(event => event.shot) % 2 !== 0;
  const available = [0, 0];
  if (group >= 2) available[artAbove ? 0 : 1] = 390;
  const branches = events.map((event, index) => {
    const lane = index % 2;
    const offset = event.fork ? 96 : 68;
    if (group >= 2 && (lane === 0) === artAbove) cursor = Math.max(cursor, 290);
    if (event.shot) {
      // A fork's label ends on the right, while a merge starts on the left.
      // Reserve for short translations as well as for the wider photo stacks.
      const inset = event.extra ? -22 : event.behind ? 34 : event.fork ? 78 : 18;
      cursor = Math.max(cursor, available[lane] - inset);
      available[lane] = cursor + (event.extra ? 425 : event.behind ? 380 : event.fork ? 412 : 342);
    }
    const x = cursor;
    const upper = index % 2 === 0;
    const height = event.site ? 60 : [68, 82, 86, 60][(index + group) % 4];
    const bend = 76 + (index % 3) * 6;
    const run = event.fork ? 24 : branchWidth - bend - 24;
    const from = event.fork ? 0 : upper ? -height : height;
    const to = event.fork ? upper ? -height : height : 0;
    const path = `M0 ${from} H${run} C${run + bend * .54} ${from} ${run + bend * .46} ${to} ${run + bend} ${to} H${branchWidth}`;
    const next = events[index + 1];
    cursor += next && event.fork !== next.fork ? branchWidth + 12 : 118;
    return { ...event, offset, x, upper, height, path };
  });
  return { ...release, artAbove, branches, width: Math.max(cursor + 114, ...available.map(x => x - 104)) };
});

export function Timeline({ lang }: { lang: keyof typeof headings }) {
  const section = useRef<HTMLElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const enlarged = useRef<HTMLImageElement>(null);
  const source = useRef<HTMLButtonElement>(null);
  const title = headings[lang];

  function cardFrame(card: HTMLButtonElement, image: HTMLImageElement) {
    const preview = card.querySelector('img')!;
    const from = preview.getBoundingClientRect();
    const x = from.left + from.width / 2 - innerWidth / 2;
    const y = from.top + from.height / 2 - innerHeight / 2;
    const matrix = new DOMMatrix(getComputedStyle(preview).transform);
    const scale = preview.offsetWidth / matrix.m44 / image.offsetWidth;
    const style = getComputedStyle(card);
    return {
      transform: `translate(${x}px, ${y}px) rotate(${style.rotate}) scale(${scale})`,
      borderRadius: `${parseFloat(style.borderRadius) / scale}px`,
    };
  }

  function openPreview(card: HTMLButtonElement) {
    const modal = dialog.current;
    const image = enlarged.current;
    const preview = card.querySelector('img');
    if (!modal || !image || !preview?.naturalWidth || modal.open) return;
    source.current = card;
    image.width = preview.naturalWidth;
    image.height = preview.naturalHeight;
    image.alt = preview.alt;
    image.src = preview.currentSrc;
    modal.setAttribute('aria-label', preview.alt);
    card.setAttribute('aria-expanded', 'true');
    modal.showModal();
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      image.animate([cardFrame(card, image), { transform: 'none', borderRadius: '12px' }],
        { duration: 420, easing: 'cubic-bezier(.2,.72,.25,1)' });
    }
  }

  function closePreview() {
    const modal = dialog.current;
    const image = enlarged.current;
    const card = source.current;
    if (!modal || !image || !card || modal.classList.contains('closing')) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return modal.close();
    // Hover can settle while the dialog is open. Return to the current card
    // geometry, even if the user interrupts the opening animation.
    modal.classList.add('closing');
    const style = getComputedStyle(image);
    const start = { transform: style.transform, borderRadius: style.borderRadius };
    image.getAnimations().forEach(animation => animation.cancel());
    const animation = image.animate([start, cardFrame(card, image)],
      { duration: 400, easing: 'cubic-bezier(.32,0,.18,1)', fill: 'forwards' });
    animation.onfinish = () => {
      modal.close();
      card.removeAttribute('aria-expanded');
      animation.cancel();
    };
  }

  function photo(src: string, alt: string, above: boolean, className: string, left?: number) {
    return (
      <button type="button" className={className} data-above={above} style={{ left }}
        aria-haspopup="dialog" onClick={event => openPreview(event.currentTarget)}>
        <img src={src} loading="lazy" decoding="async" alt={alt} />
      </button>
    );
  }
  const language = Object.keys(headings).indexOf(lang);

  useEffect(() => {
    const root = section.current;
    if (!root) return;
    const rail = root.querySelector('ol');
    const stage = rail?.parentElement;
    if (!rail || !stage) return;
    const motion = matchMedia('(min-height: 560px) and (prefers-reduced-motion: no-preference)');
    const canvas = stage.querySelector('canvas');
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const branches = Array.from(rail.querySelectorAll<HTMLElement>('[data-path]'), element => {
      const curve = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      curve.setAttribute('d', element.dataset.path!);
      const fork = element.dataset.fork === 'true';
      const total = curve.getTotalLength();
      const capY = curve.getPointAtLength(fork ? total : 0).y;
      return { element, curve, fork, total, capY, x: 0, last: -1, path: new Path2D() };
    });
    const nodes = Array.from(rail.querySelectorAll<HTMLElement>('.version, .key-art'), element => ({
      element, x: 0, last: -1, node: element.classList.contains('version'),
    }));
    let frame = 0;
    let lastHead = -1;
    let lastLeft = -1;
    let travel = 0;
    let start = 0;
    let scrollRange = 0;
    const directory = rail.querySelector<HTMLElement>('.domains')!;
    let historyEnd = 0;
    let lastReveal = -1;
    let length = 0;
    let visible = false;
    let ink = '';
    let incoming: CanvasGradient;
    let outgoing: CanvasGradient;

    const colors = () => {
      const style = getComputedStyle(root);
      ink = style.getPropertyValue('--ink').trim();
      const blend = (token: string) => {
        const gradient = ctx.createLinearGradient(0, -70, 0, 70);
        const color = style.getPropertyValue(token).trim();
        gradient.addColorStop(0, color);
        gradient.addColorStop(.45, ink);
        gradient.addColorStop(.55, ink);
        gradient.addColorStop(1, color);
        return gradient;
      };
      lastHead = -1;
      incoming = blend('--incoming');
      outgoing = blend('--outgoing');
      schedule();
    };

    const draw = () => {
      frame = 0;
      const pinned = motion.matches && travel > 0;
      const distance = start - root.getBoundingClientRect().top;
      const position = pinned ? Math.max(0, Math.min(1, distance / scrollRange)) : 0;
      const width = rail.clientWidth;
      const entry = Math.min(1, Math.max(0, 1 + distance / 300));
      // Let the ink lead, then bring the camera forward between milestones.
      const lead = Math.min(width * .76, width * 2 / 3 + 90);
      const head = pinned ? lead * entry + (length - lead) * position : length;
      let left: number;
      if (pinned) {
        // Advance in both directions on the same curve, without periodic camera reversals.
        const beat = Math.sin(position * Math.PI * 10) * Math.min(52, width * .09);
        // Let the dashed extension reach the right edge as the last column settles.
        const end = Math.max(0, 1 - (length - head) / width);
        const focus = lead + (width - lead) * end;
        left = Math.max(0, Math.min(travel, head - focus - beat * (1 - end)));
        if (left !== lastLeft) rail.style.transform = `translate3d(${-left}px, 0, 0)`;
      } else {
        left = rail.scrollLeft;
      }
      if (head === lastHead && left === lastLeft) return;
      lastHead = head;
      lastLeft = left;
      ctx.clearRect(0, -100, width, 200);
      ctx.save();
      ctx.translate(-left, 0);
      ctx.lineWidth = 6;
      ctx.lineCap = 'butt';
      ctx.strokeStyle = ink;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      const tip = Math.max(0, Math.min(head, historyEnd) - ctx.lineWidth * .36);
      ctx.lineTo(tip, 0);
      ctx.stroke();
      if (tip) drawCap(ctx, tip, 0, 0, ink);
      if (head > historyEnd) {
        ctx.beginPath();
        const tailWidth = length - historyEnd;
        const dash = tailWidth / (2 * Math.round(tailWidth / 24));
        ctx.setLineDash([dash, dash]);
        ctx.moveTo(historyEnd + dash, 0);
        ctx.lineTo(Math.max(historyEnd + dash, head), 0);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      const reveal = Math.min(1, Math.max(0, (head - historyEnd) / 260));
      if (reveal !== lastReveal) {
        lastReveal = reveal;
        directory.style.setProperty('--reveal', String(reveal));
        directory.style.visibility = reveal ? 'visible' : 'hidden';
      }
      for (const branch of branches) {
        const { x, element, path, curve, total, fork } = branch;
        const t = Math.min(1, Math.max(0, (head - x) / (fork ? 220 : 190)));
        const progress = t * (.8 + .2 * t * (3 - 2 * t));
        if (branch.last !== progress) {
          branch.last = progress;
          element.style.setProperty('--progress', String(progress));
          element.style.visibility = t === 0 ? 'hidden' : 'visible';
        }
        if (!t || x + branchWidth < left || x > left + width) continue;
        const paint = fork ? outgoing : incoming;
        ctx.strokeStyle = paint;
        const drawn = total * progress;
        ctx.setLineDash(t === 1 ? [] : [drawn, total]);
        ctx.stroke(path);
        if (!fork) drawCap(ctx, x, branch.capY, Math.PI, paint);
        if (t === 1 && fork) drawCap(ctx, x + branchWidth, branch.capY, 0, paint);
        if (t < 1) {
          const point = curve.getPointAtLength(drawn);
          const prev = curve.getPointAtLength(Math.max(0, drawn - 1));
          const angle = Math.atan2(point.y - prev.y, point.x - prev.x);
          drawCap(ctx, x + point.x, point.y, angle, paint);
        }
      }
      ctx.restore();
      for (const item of nodes) {
        const { element, x, node } = item;
        const t = pinned ? Math.min(1, Math.max(0, (head - x) / 75)) : 1;
        if (item.last !== t) {
          item.last = t;
          element.style.setProperty('--reveal', String(t * t * (3 - 2 * t)));
          element.style.visibility = t === 0 ? 'hidden' : 'visible';
        }
        if (!node || !t || x < left - 20) continue;
        const size = 13 * (1 + 2.5 * (t - 1) ** 3 + 1.5 * (t - 1) ** 2);
        ctx.save();
        ctx.translate(x - left, 0);
        ctx.rotate(Math.PI / 4);
        ctx.clearRect(-size * .8, -size * .8, size * 1.6, size * 1.6);
        ctx.fillStyle = ink;
        ctx.fillRect(-size / 2, -size / 2, size, size);
        ctx.restore();
      }
    };
    function schedule() {
      if (visible && !frame) frame = requestAnimationFrame(draw);
    }
    const resize = () => {
      rail.style.removeProperty('transform');
      lastLeft = -1;
      if (motion.matches) rail.scrollLeft = 0;
      start = parseFloat(getComputedStyle(stage).top);
      const width = rail.clientWidth;
      const ratio = Math.min(3, window.devicePixelRatio);
      canvas.width = Math.ceil(width * ratio);
      canvas.height = Math.ceil(200 * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 100 * ratio);
      const origin = rail.getBoundingClientRect().left - rail.scrollLeft;
      const tail = directory.getBoundingClientRect();
      historyEnd = tail.left - origin;
      length = tail.right - origin;
      travel = Math.max(0, length - width);
      scrollRange = travel * .65;
      for (const branch of branches) {
        branch.x = branch.element.getBoundingClientRect().left - origin;
        branch.path = new Path2D();
        branch.path.addPath(new Path2D(branch.element.dataset.path), new DOMMatrix().translate(branch.x, 0));
      }
      for (const item of nodes) {
        const rect = item.element.closest('li')!.getBoundingClientRect();
        item.x = rect.left - origin + (item.node ? 64 : item.element.offsetLeft);
      }
      colors();
      root.style.setProperty('--travel', motion.matches ? scrollRange + 'px' : '0px');
      root.classList.toggle('is-pinned', motion.matches && travel > 0);
      schedule();
    };
    const theme = new MutationObserver(colors);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    rail.addEventListener('scroll', schedule, { passive: true });
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) window.addEventListener('scroll', schedule, { passive: true });
      else window.removeEventListener('scroll', schedule);
      schedule();
    }, { rootMargin: '100px' });
    // Centre single shots on the localized title, independent of dates and URLs.
    const titles = new ResizeObserver(entries => {
      for (const { target, contentRect } of entries) {
        const branch = target.closest<HTMLElement>('[data-path]')!;
        branch.style.setProperty('--half-title', contentRect.width / 2 + 'px');
      }
    });
    rail.querySelectorAll('[data-path]:has(> .snapshot):not(:has(.behind)) > span > a:first-child')
      .forEach(title => titles.observe(title));
    const size = new ResizeObserver(resize);
    size.observe(rail);
    observer.observe(root);
    motion.addEventListener('change', resize);
    window.addEventListener('resize', resize);
    resize();
    return () => {
      observer.disconnect();
      rail.style.removeProperty('transform');
      rail.removeEventListener('scroll', schedule);
      theme.disconnect();
      size.disconnect();
      titles.disconnect();
      cancelAnimationFrame(frame);
      motion.removeEventListener('change', resize);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', schedule);
    };
  }, []);

  return (
    <section ref={section} className="map-history" aria-label={title}>
      <div>
        <canvas aria-hidden />
        <ol>
          {layout.map(({ version, start, branches, width, artAbove }, index) => (
            <li key={version} style={{ flexBasis: width }}>
              <div className="version">
                <strong>{version.startsWith('CBT') ? version : 'v' + version}</strong>
                <time dateTime={start}>{start.length === 7
                  ? new Date(start).toLocaleDateString(lang, { month: 'short', year: 'numeric', timeZone: 'UTC' })
                  : postDate(start, lang)?.label}</time>
              </div>
              {index >= 2 && photo(`/home/history/${version}.webp`, `Arknights: Endfield v${version}`, artAbove, 'key-art')}
              {branches.map(({ names, date, hash, fork, site, shot, behind, extra, offset, repo = 'Atlos', x, height, upper, path }) => {
                const github = `https://github.com/Terra-Online/${repo}`;
                return (
                  <div key={hash} data-path={path} data-fork={fork} data-upper={upper} data-trio={extra ? true : undefined} style={{ left: x, width: branchWidth, height }}>
                    {extra && photo(extra, names[language], upper, 'snapshot extra', offset + 116)}
                    {behind && photo(behind, names[language], upper, 'snapshot behind', offset - (extra ? 116 : 57))}
                    {shot && photo(shot, names[language], upper, 'snapshot', extra ? offset : behind ? offset + 51 : undefined)}
                    <span>
                      <a href={site || `${github}/commit/${hash}`}>{names[language]}</a>
                      <time dateTime={date}>
                        <a title={hash.slice(0, 8)} href={`${github}/commit/${hash}`}>{postDate(date, lang)?.label}</a>
                        {(fork || site) && <a className="repo" href={github} aria-label={`${repo} on GitHub`} />}
                      </time>
                      {site && <a className="site" href={site}>{site}</a>}
                    </span>
                  </div>
                );
              })}
            </li>
          ))}
          <li className="domains">
            {domains.map(group => (
              <div key={group[0][0]}>
                {group.map(([host, ...caption]) => (
                  <a key={host} href={`https://${host}/`}>
                    <b>{host}</b>
                    <small>{caption[language]}</small>
                  </a>
                ))}
              </div>
            ))}
          </li>
        </ol>
      </div>
      <dialog ref={dialog}
        onCancel={event => { event.preventDefault(); closePreview(); }}
        onClose={event => {
          event.currentTarget.classList.remove('closing');
          source.current?.removeAttribute('aria-expanded');
          source.current = null;
          enlarged.current?.removeAttribute('src');
        }}>
        <button type="button" aria-label={closeLabels[lang]} onClick={closePreview}>
          <img ref={enlarged} alt="" />
        </button>
      </dialog>
    </section>
  );
}
