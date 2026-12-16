import Link from 'next/link';
import { localizePath, postDate } from '@/lib/i18n';
import { blogSource } from '@/lib/source';
import './highlights.scss';

const labels = {
  en: ['Explore Talos-II', 'Satellite map', '3D layers', 'Intel archive', 'The map recorded 129,811 new users and visits from 199 countries and regions.', 'From the blog', 'All posts', 'Pause scrolling'],
  'zh-cn': ['探索塔卫二', '卫星地图', '三维分层', '情报档案', '地图访问来自 199 个国家和地区，Google Analytics 记录到 129,811 位新增用户。', '最新文章', '全部文章', '暂停滚动'],
  'zh-hk': ['探索塔衛二', '衛星地圖', '立體分層', '情報檔案', '地圖訪客來自 199 個國家及地區，Google Analytics 錄得 129,811 位新增用戶。', '最新文章', '所有文章', '暫停捲動'],
  ja: ['タロⅡを探索', '衛星地図', '3Dレイヤー', '情報アーカイブ', '199の国と地域からアクセスがあり、Google Analytics では129,811人の新規ユーザーを記録しました。', '最新記事', '記事一覧', 'スクロールを停止'],
  ko: ['탈로스Ⅱ 탐험', '위성 지도', '3D 레이어', '정보 기록', '199개 국가 및 지역에서 지도를 방문했으며 Google Analytics에 신규 사용자 129,811명이 기록되었습니다.', '최신 글', '전체 글', '스크롤 일시 정지'],
  ru: ['Исследуйте Талос-II', 'Спутниковая карта', 'Слои 3D', 'Архив данных', 'Карту открывали из 199 стран и регионов. Google Analytics зарегистрировал 129 811 новых пользователей.', 'Новые статьи', 'Все статьи', 'Остановить прокрутку'],
};

const replies = [
  ['opz7eve', '2130641485536309702', 'best maps ever, one of the reasons why i keep playing'],
  ['Steve_Liu_98', '2132480982620033535', '太强大了，感谢各位的辛苦付出'],
  ['86_Gacha', '2129731607972270473', "such a great work, I've always wanted to see all the map combined from above"],
  ['LizeroxLZ', '2130486140209922305', 'Best Endfield map 👍'],
  ['frankiethen', '2129626089303814634', 'This is really, really cool. Thanks for sharing.'],
  ['i_pipil', '2130528175742697745', "Y'ALL MAD, DESERVE ABSOLUTE RESPECT"],
  ['humble4266', '2132468856241504303', '好棒，更加期待 2.0 的地图了'],
  ['ZekromZero', '2130559115139412225', 'Freaking amazing work! 👏👏👏'],
  ['Riel2946_Riel', '2132635813825642539', 'Masterpiece'],
  ['arsharsene', '2129630532707500150', 'Woilah, keren banget cok! appreciate it! thanks for your hard works!'],
  ['BOLTTHELEGEND', '2129625794008031413', 'So this what it fully looks like looks awesome.'],
  ['GraveLandPirate', '2132472653143572720', 'This is cool'],
  ['Savior_Of_Edge', '2130503843880534143', 'Peak af!!'],
  ['TheWild48349791', '2132555910509895913', 'Gods work bro holy shiet🔥🔥🔥'],
  ['azklxrdee', '2132478011437900048', 'idk how many people work in this project but it looks AMAZING. every corner fits perfectly, what an incredible job!!! i feel happy to see this project grow over time since it began'],
];

export function Highlights({ lang }: { lang: keyof typeof labels }) {
  const [title, satellite, layer, intel, reach, blog, all, pause] = labels[lang];
  const posts = blogSource.getPages(lang)
    .map(page => ({ page, date: postDate('date' in page.data ? page.data.date : undefined, lang) }))
    .filter(post => post.date)
    .sort((a, b) => (b.date?.iso ?? '').localeCompare(a.date?.iso ?? ''))
    .slice(0, 3);

  const maps = [
    ['satellite', satellite],
    ['layer', layer],
    ['intel', intel],
  ];

  return (
    <>
      <section className="map-showcase">
        <h2>{title}</h2>
        {maps.map(([mode, name], index) => (
          <label key={mode}>
            <input type="radio" name="map-preview" defaultChecked={index === 0} />
            {name}
          </label>
        ))}
        {maps.map(([mode, name]) => (
          <a key={mode} href={`https://${mode}.oem.re/`} aria-label={name}>
            <img src={`/home/${mode}-en.jpg`} width="1200" height="630" alt="" loading="lazy" />
            <span aria-hidden>↗</span>
          </a>
        ))}
      </section>
      <section className="reach">
        {/* OEMetrics snapshot. Exclude CF T1. All 109 GA4 regions also occur in CF. */}
        <div>
          <p>{reach}</p>
          <small>GA4 · Cloudflare · 2026-01-01 — 2026-12-15</small>
        </div>
        <div className="voices">
          <label>
            <input type="checkbox" aria-label={pause} />
            <span aria-hidden />
          </label>
          <div className="voices-window">
            <div className="voices-track">
              {[false, true].map(duplicate => (
                <div key={String(duplicate)} aria-hidden={duplicate}>
                  {replies.map(([author, id, quote]) => (
                    <a key={id} href={`https://x.com/${author}/status/${id}`} tabIndex={duplicate ? -1 : 0}>
                      <img src={`/home/${id}.jpg`} alt={`@${author} — ${quote}`} />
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
          <h2>{blog}</h2>
          <Link href={localizePath('/blogs', lang)}>{all} →</Link>
        </header>
        {posts.map(({ page, date }) => (
          <Link key={page.url} href={page.url}>
            {page.url.includes('update-26Nov-1') && (
              <img src={`/blogs/announcements/26Nov/fig1${lang === 'zh-cn' ? '.zh-cn' : ''}.webp`} alt="" loading="lazy" />
            )}
            <time dateTime={date?.iso}>{date?.label}</time>
            <h3>{page.data.title}</h3>
            <p>{page.data.description}</p>
          </Link>
        ))}
      </section>
    </>
  );
}
