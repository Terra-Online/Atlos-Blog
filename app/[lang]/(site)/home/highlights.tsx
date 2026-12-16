import Link from 'next/link';
import type { CSSProperties } from 'react';
import { socialLinkItems } from '@/app/components/shared';
import { localizePath, postDate } from '@/lib/i18n';
import { blogSource } from '@/lib/source';
import { MapShowcase } from './map-showcase';
import { Install } from './install';
import './highlights.scss';
import './motion.scss';

const channels = [
  ...socialLinkItems,
  { label: 'Twitter', url: 'https://x.com/OpenEndfieldMap', icon: <img src="/social/x.svg" alt="" /> },
  { label: 'Bilibili', url: 'https://space.bilibili.com/9667080', icon: <img src="/social/bilibili.svg" alt="" /> },
  { label: 'QQ', url: 'https://qm.qq.com/q/JHOUzDFnus', icon: <img src="/social/qqicon.svg" alt="" /> },
  { label: 'Skland', url: 'https://www.skland.com/profile?id=2730585909766', icon: <img className="two-tone" src="/social/sklandicon.svg" alt="" /> },
  { label: 'SKPORT', url: 'https://www.skport.com/profile?id=3182563593139&cate=2', icon: <img className="two-tone" src="/social/skporticon.svg" alt="" /> },
];

const labels = {
  en: {
    social: 'Find us online',
    title: 'Explore Talos-II',
    satellite: ['Satellite map', 'Follow the rivers of Talos-II, by day or by night.'],
    layer: ['3D layers', 'Peel back the terrain to find the entrance below.'],
    intel: ['Intel Hub', 'Find the missing entries in your archive and learn where to get them.'],
    community: 'Behind each marker',
    story: 'A pin tells you where a crate is. A player’s screenshot shows you which door to take.',
    reach: 'In 2026, we’ve seen visits from 199 countries and regions. On our busiest day, over 21,000 visitors opened the map.',
    join: 'Join the community', translate: 'Help translate', pause: 'Pause scrolling',
    blog: 'Latest updates', all: 'All posts',
    sdk: 'Integrate OEM into your website',
    embed: 'Use our SDK to show your own markers on a map we keep up to date.',
    demo: 'Try the SDK', docs: 'API reference',
  },
  'zh-cn': {
    social: '在这里找到我们',
    title: '探索塔卫二',
    satellite: ['卫星地图', '沿着河流看遍塔卫二，从白昼到夜晚。'],
    layer: ['三维分层', '逐层展开地形，找出脚下的隐蔽入口。'],
    intel: ['档案收集', '对照档案查漏补缺，查看每一份的获取方式。'],
    community: '点位背后的人',
    story: '我们在地图上标出宝箱，玩家用截图告诉你从哪扇门进去。',
    reach: '2026 年，来自 199 个国家和地区的访客打开过这张地图。最热闹的一天，有超过 2.1 万人来访。',
    join: '加入社区', translate: '参与翻译', pause: '暂停滚动',
    blog: '近期更新', all: '全部文章',
    sdk: '在你的网站集成 OEM',
    embed: '用 SDK 在地图上展示你的标记，地图数据由我们持续更新。',
    demo: '试用 SDK', docs: 'API 文档',
  },
  'zh-hk': {
    social: '在這裡找到我們',
    title: '探索塔衛二',
    satellite: ['衛星地圖', '沿河看遍塔衛二，從白晝到夜晚。'],
    layer: ['立體分層', '逐層展開地形，找出腳下的隱蔽入口。'],
    intel: ['檔案收集', '對照檔案找出遺漏，查看每份檔案的取得方法。'],
    community: '標記背後的人',
    story: '我們在地圖上標出寶箱，玩家用截圖告訴你從哪扇門進去。',
    reach: '2026 年，來自 199 個國家及地區的訪客打開過這張地圖。最熱鬧的一天，有超過 2.1 萬人到訪。',
    join: '加入社群', translate: '參與翻譯', pause: '暫停捲動',
    blog: '近期更新', all: '所有文章',
    sdk: '在你的網站整合 OEM',
    embed: '用 SDK 在地圖上顯示你的標記，地圖資料由我們持續更新。',
    demo: '試用 SDK', docs: 'API 文件',
  },
  ja: {
    social: '公式アカウントとコミュニティ',
    title: 'タロⅡを探索',
    satellite: ['衛星地図', '昼も夜も、川をたどってタロⅡを一望。'],
    layer: ['3Dレイヤー', '地形を一層ずつめくって、地下への入口を探そう。'],
    intel: ['情報アーカイブ', '未収集の資料と入手方法をまとめて確認。'],
    community: 'マーカーの向こう側',
    story: '宝箱の場所はマーカーで、入口は誰かが投稿したスクリーンショットで。',
    reach: '2026年には199の国と地域からアクセスがあり、最も多い日には2万1千人以上が訪れました。',
    join: 'コミュニティに参加', translate: '翻訳に協力', pause: 'スクロールを停止',
    blog: '最近の開発から', all: '記事一覧',
    sdk: 'サイトに OEM を組み込む',
    embed: 'SDK で独自のマーカーを表示できます。地図データは私たちが更新します。',
    demo: 'SDKを試す', docs: 'APIリファレンス',
  },
  ko: {
    social: '공식 채널과 커뮤니티',
    title: '탈로스Ⅱ 탐험',
    satellite: ['위성 지도', '강을 따라 탈로스Ⅱ의 낮과 밤을 만나보세요.'],
    layer: ['3D 레이어', '지형을 한 층씩 살펴보고 지하 입구를 찾아보세요.'],
    intel: ['정보 기록', '놓친 기록과 획득 방법을 한눈에 확인하세요.'],
    community: '마커를 만드는 사람들',
    story: '지도에서 상자 위치를 찾고 다른 플레이어의 스크린샷으로 입구를 확인하세요.',
    reach: '2026년에는 199개 국가와 지역에서 지도를 찾았고, 가장 붐빈 날에는 방문자가 2만 1천 명을 넘었어요.',
    join: '커뮤니티 참여', translate: '번역 참여', pause: '스크롤 일시 정지',
    blog: '최근 개발 이야기', all: '전체 글',
    sdk: '웹사이트에 OEM 연동하기',
    embed: 'SDK로 나만의 마커를 표시하세요. 지도 데이터는 저희가 계속 업데이트합니다.',
    demo: 'SDK 체험', docs: 'API 문서',
  },
  ru: {
    social: 'Где нас найти',
    title: 'Исследуйте Талос-II',
    satellite: ['Спутниковая карта', 'Проследите путь рек Талоса-II днём и ночью.'],
    layer: ['Слои 3D', 'Снимайте слои карты, чтобы найти вход под землю.'],
    intel: ['Архив данных', 'Узнайте, каких записей не хватает и где их найти.'],
    community: 'Кто стоит за метками',
    story: 'Мы отмечаем ящик на карте, а снимок другого игрока подсказывает, в какую дверь войти.',
    reach: 'В 2026 году к нам заходили из 199 стран и регионов. В самый оживлённый день карту открыли более 21 тысячи посетителей.',
    join: 'Наше сообщество', translate: 'Помочь с переводом', pause: 'Остановить прокрутку',
    blog: 'Над чем мы работаем', all: 'Все статьи',
    sdk: 'Интеграция OEM на вашем сайте',
    embed: 'Добавляйте свои метки с помощью SDK. Мы поддерживаем данные карты в актуальном состоянии.',
    demo: 'Попробовать SDK', docs: 'Справочник API',
  },
};

const replies = [
  ["SKPORT", "replies/skport-9.webp", "https://www.skport.com/article?id=2012107376411666519&i18n_lang=en", "Hachi — I know at this point interactable maps are just a common thing in many gachas, but I still wanna say this one feels special. Not only the aesthetics capture the vibe of the game, the UI feels very intuitive, hard to believe it's a fanmade project. One important detail I loved is how location pins change depending on the zoom level, preventing clutter, making information more clearly visible.", 1352, 466],
  ["X", "2130641485536309702.jpg", "https://x.com/opz7eve/status/2130641485536309702", "@opz7eve — best maps ever, one of the reasons why i keep playing", 1180, 196],
  ["Reddit", "replies/reddit-0.webp", "https://www.reddit.com/r/Endfield/comments/1yapgnj/comment/19ti0afg3rp42/", "ProofThatIExist — Definitely mention it in the survey. It would help a lot as the maps become more complex in future patches. I recommend using this site for now. It even shows you the locations for the collectibles. https://opendfieldmap.org/layer/", 1599, 486],
  ["X", "2132480982620033535.jpg", "https://x.com/Steve_Liu_98/status/2132480982620033535", "@Steve_Liu_98 — 太强大了，感谢各位的辛苦付出", 1180, 244],
  ["Bilibili", "replies/bili-35.webp", "https://www.bilibili.com/video/BV1bpCFzzE39", "秒冬七：特别特别好用！！一时兴起想补完收集，对照找了四个小时补完了缺的四十多个点", 1950, 246],
  ["X", "2129731607972270473.jpg", "https://x.com/86_Gacha/status/2129731607972270473", "@86_Gacha — such a great work, I've always wanted to see all the map combined from above", 1180, 244],
  ["Reddit", "replies/reddit-1.webp", "https://www.reddit.com/r/Endfield/comments/1yapgnj/comment/19ti0mxmf8pnl/", "Bitconecc — Whoa okay. this is fan-made?? the AK fandom really is something else. This is basically what I’m asking for, plus much more lmao. Ofc, I’d prefer it in-game, and without the collectibles markers. Anyway, I’ve finished exploring already, but thanks anyway!", 1503, 390],
  ["X", "2130486140209922305.jpg", "https://x.com/LizeroxLZ/status/2130486140209922305", "@LizeroxLZ — Best Endfield map 👍", 1180, 196],
  ["Bilibili", "replies/bili-1.webp", "https://www.bilibili.com/video/BV1bpCFzzE39", "鸦皇万岁：太强了，甚至有配图，甚至有解谜助力。这波必须给没见过的朋友推广一下", 1620, 318],
  ["X", "2129626089303814634.jpg", "https://x.com/frankiethen/status/2129626089303814634", "@frankiethen — This is really, really cool. Thanks for sharing.", 1180, 196],
  ["SKPORT", "replies/skport-12.webp", "https://www.skport.com/article?id=2012107376411666519&i18n_lang=en", "Yuuki_22 — You are Awesome. This is gonna help so many new players like me NGL. The UI is so polished. I didn't get any problems. Thank you from the bottom of my heart", 1352, 312],
  ["X", "2130528175742697745.jpg", "https://x.com/i_pipil/status/2130528175742697745", "@i_pipil — Y'ALL MAD, DESERVE ABSOLUTE RESPECT", 1180, 196],
  ["森空岛", "replies/skland-1.webp", "https://www.skland.com/article?id=3302129", "魂之轻语 理性的技术大佬！点赞收藏支持了，可惜我专业不对口，帮不上什么忙", 1965, 243],
  ["X", "2132468856241504303.jpg", "https://x.com/humble4266/status/2132468856241504303", "@humble4266 — 好棒，更加期待 2.0 的地图了", 1180, 244],
  ["Reddit", "replies/reddit-2.webp", "https://www.reddit.com/r/Endfield/comments/1yapgnj/comment/19ti8roex8vl1/", "yurilnw123 — Damn wtf is that site? Would 100% love to have that in game.", 1503, 210],
  ["X", "2130559115139412225.jpg", "https://x.com/ZekromZero/status/2130559115139412225", "@ZekromZero — Freaking amazing work! 👏👏👏", 1180, 196],
  ["Bilibili", "replies/bili-4.webp", "https://www.bilibili.com/video/BV1bpCFzzE39", "mefist-兰登版：兄弟，你做的好啊兄弟，我应该向你支付使用这个工具的费用", 1665, 246],
  ["X", "2132635813825642539.jpg", "https://x.com/Riel2946_Riel/status/2132635813825642539", "@Riel2946_Riel — Masterpiece", 1180, 196],
  ["SKPORT", "replies/skport-11.webp", "https://www.skport.com/article?id=2012107376411666519&i18n_lang=en", "SPECTER — HOLY GOATED this is so well done and polished thanks for the help my man", 1352, 672],
  ["X", "2129630532707500150.jpg", "https://x.com/arsharsene/status/2129630532707500150", "@arsharsene — Woilah, keren banget cok! appreciate it! thanks for your hard works!", 1180, 196],
  ["Bilibili", "replies/bili-11.webp", "https://www.bilibili.com/video/BV1bpCFzzE39", "鈴鹿鞠葉：做的真的不错，感觉以后这个网站会被yj收编", 1620, 243],
  ["X", "2129625794008031413.jpg", "https://x.com/BOLTTHELEGEND/status/2129625794008031413", "@BOLTTHELEGEND — So this what it fully looks like looks awesome.", 1180, 196],
  ["Reddit", "replies/reddit-10.webp", "https://www.reddit.com/r/Endfield/comments/1yapgnj/comment/19tihnc0ui5lu/", "StarkWiz — This is crazy they added 3d depth to it. How they map out this stuff lol", 1503, 258],
  ["X", "2132472653143572720.jpg", "https://x.com/GraveLandPirate/status/2132472653143572720", "@GraveLandPirate — This is cool", 1180, 196],
  ["Bilibili", "replies/bili-14.webp", "https://www.bilibili.com/video/BV1bpCFzzE39", "棘アリマスカ：就像西方不能失去耶路撒冷，明日方舟玩家不能失去PRTS，终末地玩家也不能失去终末测绘所的地图集", 1962, 321],
  ["X", "2130503843880534143.jpg", "https://x.com/Savior_Of_Edge/status/2130503843880534143", "@Savior_Of_Edge — Peak af!!", 1180, 248],
  ["SKPORT", "replies/skport-14.webp", "https://www.skport.com/article?id=2012107376411666519&i18n_lang=en", "Omaba — Sick, love the UI.", 1352, 260],
  ["X", "2132555910509895913.jpg", "https://x.com/TheWild48349791/status/2132555910509895913", "@TheWild48349791 — Gods work bro holy shiet🔥🔥🔥", 1180, 196],
  ["Bilibili", "replies/bili-55.webp", "https://www.bilibili.com/video/BV1bpCFzzE39", "血狼ZC艾录：有那么好的网站怎么不早点告诉我", 1590, 246],
  ["X", "2132478011437900048.jpg", "https://x.com/azklxrdee/status/2132478011437900048", "@azklxrdee — idk how many people work in this project but it looks AMAZING. every corner fits perfectly, what an incredible job!!! i feel happy to see this project grow over time since it began", 1180, 344],
] as const;

const previews: Record<string, string> = {
  'update-26Nov-1': '26Nov/fig2',
  'update-26Oct-1': '26Oct/fig1',
  'update-26Sept-2': '26Sept/fig3',
  'update-26Sept-1': '26Sept/fig2',
};

function Heading({ children }: { children: string }) {
  const segments = new Intl.Segmenter("en", { granularity: 'word' }).segment(children);
  return (
    <h2 className="scroll-heading">
      {Array.from(segments, ({ segment, index }) => (
        <span key={index} style={{ animationRangeStart: `cover ${Math.round(index / children.length * 16)}%` }}>
          {segment}
        </span>
      ))}
    </h2>
  );
}

export function Highlights({ lang }: { lang: keyof typeof labels }) {
  const copy = labels[lang];
  const posts = blogSource.getPages(lang)
    .map(page => ({ page, date: postDate('date' in page.data ? page.data.date : undefined, lang) }))
    .filter(post => post.date)
    .sort((a, b) => (b.date?.iso ?? '').localeCompare(a.date?.iso ?? ''))
    .slice(0, 4);

  const images = {
    satellite: undefined,
    layer: `/blogs/announcements/26Nov/fig1.webp`,
    intel: `/blogs/announcements/26Sept/fig2.webp`,
  };
  const options = (['satellite', 'layer', 'intel'] as const).map(mode => {
    const [name, description] = copy[mode];
    return { mode, name, description, image: images[mode] };
  });

  return (
    <>
      <MapShowcase title={copy.title} options={options} />
      <section className="reach">
        <div>
          <Heading>{copy.community}</Heading>
          <p>{copy.story}</p>
          {/* Cloudflare, Jan 1–Dec 15 2026. Exclude T1. Peak daily uniques 21,186 on Jan 23. */}
          <p>{copy.reach}</p>
          <div className="home-links">
            <Link href={localizePath('/community', lang)}>{copy.join}</Link>
            <a href="https://crowdin.com/project/oem">{copy.translate}</a>
          </div>
        </div>
        <div className="voices">
          <label>
            <input type="checkbox" aria-label={copy.pause} />
            <span aria-hidden />
          </label>
          <div className="voices-window">
            <div className="voices-track">
              {[false, true].map(duplicate => (
                <div key={String(duplicate)} aria-hidden={duplicate}>
                  {replies.map(([platform, file, url, quote, width, height]) => (
                    <a key={file} data-platform={platform} href={url} tabIndex={duplicate ? -1 : 0}>
                      <img src={`/home/${file}`} alt={`${platform} · ${quote}`} width={width} height={height} loading="lazy" />
                    </a>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
      <section className="recent">
        <header>
          <Heading>{copy.blog}</Heading>
          <Link href={localizePath('/blogs', lang)}>{copy.all}</Link>
        </header>
        {posts.map(({ page, date }) => {
          const preview = previews[page.slugs.at(-1) ?? ''];
          return (
            <Link key={page.url} href={page.url}>
              {preview && (
                <img src={`/blogs/announcements/${preview}.webp`} alt="" loading="lazy" />
              )}
              <div>
                <time dateTime={date?.iso}>{date?.label}</time>
                <h3>{page.data.title}</h3>
                {page.data.description && <p>{page.data.description}</p>}
              </div>
            </Link>
          );
        })}
      </section>
      <section className="home-sdk">
        <div>
          <h2>{copy.sdk}</h2>
          <p>{copy.embed}</p>
          <Install lang={lang} />
          <div className="home-links">
            <a href="https://sdk.opendfieldmap.org/demo/">{copy.demo}</a>
            <a href="https://github.com/Terra-Online/OEM-SDK/blob/HEAD/docs/api.md">{copy.docs}</a>
          </div>
        </div>
        <img src="/home/sdk.webp" width="3024" height="1896" alt="" loading="lazy" />
      </section>
      <section className="home-social" aria-labelledby="social-heading">
        <div className="social-map" aria-hidden>
          <div>
            {[42, 43, 44, 45].flatMap(y => [12, 13, 14, 15, 16, 17, 18].map(x => (
              <i key={`${x}_${y}`} style={{
                '--day': `url(/home/city/light/${x}_${y}.webp)`,
                '--night': `url(/home/city/night/${x}_${y}.webp)`,
              } as CSSProperties} />
            )))}
          </div>
        </div>
        <h2 id="social-heading">{copy.social}</h2>
        <nav aria-labelledby="social-heading">
          {channels.map(({ label, url, icon }) => (
            <a key={url} data-platform={label} href={url} aria-label={label === 'Twitter' ? 'X (Twitter)' : undefined} target="_blank" rel="noopener noreferrer">
              <span aria-hidden>{icon}</span>
              {label === 'Skland' && lang === 'zh-cn' ? '森空岛' : label}
            </a>
          ))}
        </nav>
      </section>
    </>
  );
}
