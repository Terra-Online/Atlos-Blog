'use client';

import { useEffect, useRef } from 'react';
import './timeline.scss';

const headings = {
  en: 'Map history', 'zh-cn': '地图演进', 'zh-hk': '地圖演進',
  ja: '地図の歩み', ko: '지도 업데이트 기록', ru: 'История карты',
};

// Asia server version dates (UTC+8). Branch dates refer to the linked
// implementation commits, not necessarily the public launch of each feature.
const releases = [
  { version: '1.0', start: '2026-01-22', events: [
    { date: '2026-01-22', hash: '2fb0bb6ee429a29931c285643e1c6842b4018fd4', fork: false, names: ["Mobile guide","移动端引导","行動版導覽","モバイルガイド","모바일 가이드","Гид для телефона"] },
    { date: '2026-01-28', hash: '80d6e67fccb38cee4eec2fc2f7e663aea4125adc', fork: false, names: ["Installable app","桌面应用 PWA","桌面應用 PWA","PWA 対応","PWA 지원","Установка PWA"] },
    { date: '2026-01-28', hash: 'd27e4da93c19523a03d7680d81efbb19cb8e84ce', fork: false, names: ["Hide collected","隐藏已收集","隱藏已收集","収集済みを非表示","수집 완료 숨기기","Скрытие собранного"] },
    { date: '2026-02-20', hash: 'b5b95a128bdd5a851f27769a92c42b09a521bac9', fork: false, names: ["Keyboard shortcuts","键盘快捷键","鍵盤快捷鍵","ショートカット","단축키","Горячие клавиши"] },
  ] },
  { version: '1.1', start: '2026-03-12', events: [
    { date: '2026-03-22', hash: '990c895ef40b2d2221a9cc4124ae0cbea186cb7c', fork: false, names: ["Archive entries","档案全文","檔案全文","資料の全文表示","기록 전문","Тексты архива"] },
    { date: '2026-03-22', hash: 'db267b3b15a9ba87a0a920e6ebf1b9e39098e3b8', fork: false, names: ["Global search","全局搜索","全域搜尋","全体検索","통합 검색","Глобальный поиск"] },
    { date: '2026-03-22', hash: 'c531ad15e39bc93f2708f26bcc2053ad2a3a9177', fork: false, names: ["Marker sharing","点位分享","點位分享","地点の共有","마커 공유","Ссылки на метки"] },
    { date: '2026-04-07', hash: '5b24c194b2cad8c828927faba6bbcabffc7d8e20', fork: true, names: ["OEM Relink","OEM 短链服务","OEM 短網址","OEM 短縮リンク","OEM 단축 링크","OEM Relink"] },
    { date: '2026-04-15', hash: '641fe57c8f5610feeafebc88b5c0298cab5677e5', fork: false, names: ["Accounts","账号系统","帳號系統","アカウント","계정","Аккаунты"] },
  ] },
  { version: '1.2', start: '2026-04-17', events: [
    { date: '2026-04-30', hash: '6e49d0e614a9e7b3b1de0f96607525d009fe8297', fork: false, names: ["Location sync","位置同步","位置同步","位置の同期","위치 동기화","Синхронизация позиции"] },
    { date: '2026-05-10', hash: '050bf4e67a33e989ec6554525109c707c8f9ed5e', fork: false, names: ["Player screenshots","玩家截图","玩家截圖","画像投稿","스크린샷 업로드","Снимки игроков"] },
    { date: '2026-05-12', hash: '7097cbb4388ef97c9dcdfdd76ba3e5da609413a2', fork: false, names: ["Image voting","图片投票","圖片投票","画像投票","이미지 투표","Оценка снимков"] },
  ] },
  { version: '1.3', start: '2026-06-05', events: [
    { date: '2026-06-05', hash: 'f25fd636675b478d8be963ff906a23c90f869ce2', fork: false, names: ["Progress sync","进度同步","進度同步","進捗の同期","진행도 동기화","Синхронизация"] },
    { date: '2026-06-14', hash: '0439e29c554d9feb5d3c21794c223f7d00c8874e', fork: false, names: ["Multi-image upload","多图上传","多圖上傳","複数画像の投稿","여러 이미지 업로드","Пакетная загрузка"] },
    { date: '2026-06-21', hash: 'a85b70bbd10cfeb274626139b39e900a31e7d298', fork: false, names: ["Link previews","点位链接预览","點位連結預覽","リンクプレビュー","링크 미리보기","Превью ссылок"] },
    { date: '2026-07-01', hash: '74c1f217d3ef61f48fbb91ff51dfa1530be15602', fork: false, names: ["Marker comments","点位评论","點位留言","地点コメント","마커 댓글","Комментарии"] },
  ] },
  { version: '1.4', start: '2026-07-16', events: [
    { date: '2026-07-26', hash: '8d05623f3a0511c527c93db92a8459a3d544f70c', fork: false, names: ["Trackpad zoom","触控板缩放","觸控板縮放","トラックパッド拡大","트랙패드 확대","Зум трекпадом"] },
    { date: '2026-08-03', hash: '45aa0dae15f85a15ca990cdb43afd0acf42542c9', fork: false, names: ["Comment translation","评论翻译","留言翻譯","コメント翻訳","댓글 번역","Перевод отзывов"] },
    { date: '2026-08-03', hash: '4eb4e9d55f0da6ada0c0f9ae7827759789f85247', fork: false, names: ["Notifications","通知中心","通知中心","通知センター","알림 센터","Уведомления"] },
    { date: '2026-08-16', hash: 'ed21c21b8ebe107438a65b4b4e587cf2683a047f', fork: true, names: ["Intel Hub","档案中心","檔案中心","資料室","정보 허브","Архив"] },
  ] },
  { version: '1.5', start: '2026-09-02', events: [
    { date: '2026-09-08', hash: 'bff0a1332fcc15e7708cd690d1db3cc3c5daf769', sdk: true, fork: true, names: ["OEM SDK","OEM SDK","OEM SDK","OEM SDK","OEM SDK","OEM SDK"] },
    { date: '2026-09-10', hash: '76f363f60f143c3f204682b6fa560dc1d7927a9e', fork: false, names: ["Image links","图片直链","圖片直連","画像リンク","이미지 링크","Ссылки на фото"] },
    { date: '2026-09-13', hash: '9c4b508e7d554a3349a4599bc42cfeb9ba3f842c', fork: false, names: ["Comment links","评论定位","留言定位","コメントリンク","댓글 링크","Ссылки на отзывы"] },
    { date: '2026-09-24', hash: '2e915dc312254e4d03e3ea5cd8b31f2df80f7456', fork: false, names: ["Context menus","右键菜单","右鍵選單","右クリックメニュー","우클릭 메뉴","Контекстное меню"] },
  ] },
  { version: '1.6', start: '2026-10-15', events: [
    { date: '2026-10-15', hash: '46df60c633895ed2286bb7f769014ca06d06c18d', fork: true, names: ["User Center","用户中心","用戶中心","ユーザーセンター","사용자 센터","Личный кабинет"] },
    { date: '2026-10-17', hash: '8022bc9c33bcc40b1725d0c7961ae9791f59b082', fork: false, names: ["Spoiler tags","剧透遮罩","防劇透遮罩","ネタバレ防止","스포일러 가리기","Скрытие спойлеров"] },
    { date: '2026-10-19', hash: '282318cd2ae65ec66fe898435de8f2d9a9cef8d2', fork: false, names: ["Rich text editor","富文本编辑","富文字編輯","リッチテキスト","서식 편집기","Редактор текста"] },
    { date: '2026-11-01', hash: '7644ef433466decebb0d710035e5f0a520473e95', fork: true, names: ["Satellite map","卫星地图","衛星地圖","衛星地図","위성 지도","Спутниковая карта"] },
  ] },
  { version: '1.7', start: '2026-11-25', events: [
    { date: '2026-11-28', hash: '25c8619e4e2ddc2f152b1620335d7ac705c88006', fork: false, names: ["In-map feedback","地图内反馈","地圖內回饋","フィードバック","피드백","Обратная связь"] },
    { date: '2026-11-28', hash: 'c72b120da4fbdb620053d699e16429d07b1f1296', fork: true, names: ["3D layers","三维分层","三維分層","3Dレイヤー","3D 레이어","3D-слои"] },
    { date: '2026-12-04', hash: '7f5fb1360c9eb2854289a2c628e1295eed2240a9', fork: false, names: ["Wuling imagery","武陵卫星图","武陵衛星圖","武陵の衛星画像","무릉 위성 사진","Снимки Улина"] },
    { date: '2026-12-14', hash: '01ab6118e4f2eaf313caf679812df395c526c7cc', fork: false, names: ["Day & night","昼夜切换","晝夜切換","昼夜切替","주야간 전환","День и ночь"] },
  ] },
];

// Give each branch a straight tangent at both ends and keep consecutive
// junctions in date order, especially where a merge precedes a fork.
const branchWidth = 164;
const layout = releases.map(({ events, ...release }, group) => {
  let cursor = events[0].fork ? 108 : 64;
  const branches = events.map((event, index) => {
    const x = cursor;
    const upper = index % 2 === 0;
    const height = [68, 82, 86, 60][(index + group) % 4];
    const bend = 76 + (index % 3) * 6;
    const run = event.fork ? 24 : branchWidth - bend - 24;
    const from = event.fork ? 0 : height;
    const to = event.fork ? height : 0;
    const path = `M0 ${from} H${run} C${run + bend * .54} ${from} ${run + bend * .46} ${to} ${run + bend} ${to} H${branchWidth}`;
    const next = events[index + 1];
    cursor += next && event.fork !== next.fork ? branchWidth + 12 : 118;
    return { ...event, x, upper, height, path };
  });
  return { ...release, branches, width: cursor + 86 };
});

export function Timeline({ lang }: { lang: keyof typeof headings }) {
  const section = useRef<HTMLElement>(null);
  const title = headings[lang];
  const language = Object.keys(headings).indexOf(lang);

  useEffect(() => {
    const root = section.current;
    if (!root) return;
    const rail = root.querySelector('ol');
    const stage = rail?.parentElement;
    if (!rail || !stage) return;
    const motion = matchMedia('(min-height: 560px) and (prefers-reduced-motion: no-preference)');
    const branches = Array.from(rail.querySelectorAll('a'), element => ({
      element, start: 0, width: 0, last: -1,
    }));
    let frame = 0;
    let travel = 0;
    let start = 0;
    let scrollRange = 0;
    let visible = false;

    const draw = () => {
      frame = 0;
      const pinned = motion.matches && travel > 0;
      const top = root.getBoundingClientRect().top;
      const distance = start - top;
      const position = pinned ? Math.max(0, Math.min(1, distance / scrollRange)) : 0;
      // Ease only near the two ends so the middle versions pass at a steady speed.
      const edge = Math.min(position, 1 - position);
      const ramp = edge < .1 ? 5 * edge * edge : edge - .05;
      const pan = position < .5 ? ramp / .9 : 1 - ramp / .9;
      const entry = Math.max(0, Math.min(1, 1 + distance / 300));
      const lead = .56 + .44 * position;
      const head = pinned ? (travel * pan + rail.clientWidth * lead) * entry : rail.scrollWidth;
      if (pinned) rail.scrollLeft = travel * pan;
      rail.style.setProperty('--head', head + 'px');
      branches.forEach(branch => {
        const { element, start, width } = branch;
        const t = pinned ? Math.max(0, Math.min(1, (head - start) / width)) : 1;
        if (branch.last === t) return;
        branch.last = t;
        element.style.setProperty('--progress', String(t * t * (3 - 2 * t)));
        element.style.visibility = t === 0 ? 'hidden' : 'visible';
      });
    };
    function schedule() {
      if (visible && !frame) frame = requestAnimationFrame(draw);
    }
    const resize = () => {
      start = parseFloat(getComputedStyle(stage).top);
      travel = Math.max(0, rail.scrollWidth - rail.clientWidth);
      scrollRange = travel * .7;
      const origin = rail.getBoundingClientRect().left - rail.scrollLeft;
      for (const branch of branches) {
        const rect = branch.element.getBoundingClientRect();
        branch.start = rect.left - origin;
        branch.width = rect.width;
      }
      root.style.setProperty('--travel', motion.matches ? scrollRange + 'px' : '0px');
      root.classList.toggle('is-pinned', motion.matches && travel > 0);
      schedule();
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) window.addEventListener('scroll', schedule, { passive: true });
      else window.removeEventListener('scroll', schedule);
      schedule();
    }, { rootMargin: '100px' });
    const size = new ResizeObserver(resize);
    size.observe(rail);
    observer.observe(root);
    motion.addEventListener('change', resize);
    window.addEventListener('resize', resize);
    resize();
    return () => {
      observer.disconnect();
      size.disconnect();
      cancelAnimationFrame(frame);
      motion.removeEventListener('change', resize);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', schedule);
    };
  }, []);

  return (
    <section ref={section} className="map-history" aria-label={title}>
      <div>
        <ol>
          {layout.map(({ version, start, branches, width }) => (
            <li key={version} style={{ flexBasis: width }}>
              <div className="version">
                <strong>v{version}</strong>
                <time dateTime={start}>{start.replaceAll('-', '.')}</time>
              </div>
              {branches.map(({ names, date, hash, fork, sdk, x, height, upper, path }) => (
                <a key={hash} data-fork={fork} data-upper={upper} title={date + ' · ' + hash.slice(0, 8)}
                  style={{ left: x, width: branchWidth, height }}
                  href={`https://github.com/Terra-Online/${sdk ? 'OEM-SDK' : 'Atlos'}/commit/${hash}`}>
                  <svg viewBox={`0 0 ${branchWidth} ${height}`} aria-hidden="true">
                    <path d={path} pathLength="1" />
                  </svg>
                  <span>{names[language]}<time dateTime={date}>{date.slice(5).replace('-', '.')}</time></span>
                </a>
              ))}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
