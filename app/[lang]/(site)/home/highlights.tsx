import Link from 'next/link';
import { localizePath, postDate } from '@/lib/i18n';
import { blogSource } from '@/lib/source';
import './highlights.scss';

const labels = {
  en: ['A map people trust.', 'Countries & regions', 'New users', 'Peak daily visitors', 'From the blog', 'All posts', 'Pause scrolling'],
  'zh-cn': ['玩家信赖的地图', '访问来源国家和地区', '新增用户', '单日访客峰值', '最新文章', '全部文章', '暂停滚动'],
  'zh-hk': ['玩家信賴的地圖', '訪問來源國家及地區', '新增用戶', '單日訪客峰值', '最新文章', '所有文章', '暫停捲動'],
  ja: ['プレイヤーが信頼するマップ', 'アクセス元の国と地域', '新規ユーザー', '1日の最多訪問者数', '最新記事', '記事一覧', 'スクロールを停止'],
  ko: ['플레이어가 신뢰하는 지도', '접속 국가 및 지역', '신규 사용자', '일일 최대 방문자', '최신 글', '전체 글', '스크롤 일시 정지'],
  ru: ['Карта, которой доверяют', 'Страны и регионы', 'Новые пользователи', 'Пик посетителей за день', 'Новые статьи', 'Все статьи', 'Остановить прокрутку'],
};

const replies = [
  ['opz7eve', '2130641485536309702', 'best maps ever, one of the reasons why i keep playing', 'eve'],
  ['Steve_Liu_98', '2132480982620033535', '太强大了，感谢各位的辛苦付出'],
  ['86_Gacha', '2129731607972270473', "such a great work, I've always wanted to see all the map combined from above"],
  ['LizeroxLZ', '2130486140209922305', 'Best Endfield map 👍'],
  ['frankiethen', '2129626089303814634', 'This is really, really cool. Thanks for sharing.'],
  ['i_pipil', '2130528175742697745', "Y'ALL MAD, DESERVE ABSOLUTE RESPECT"],
  ['humble4266', '2132468856241504303', '好棒，更加期待 2.0 的地图了'],
  ['ZekromZero', '2130559115139412225', 'Freaking amazing work! 👏👏👏', 'zero'],
  ['Riel2946_Riel', '2132635813825642539', 'Masterpiece'],
  ['arsharsene', '2129630532707500150', 'Woilah, keren banget cok! appreciate it! thanks for your hard works!'],
  ['BOLTTHELEGEND', '2129625794008031413', 'So this what it fully looks like looks awesome.'],
  ['GraveLandPirate', '2132472653143572720', 'This is cool'],
  ['Savior_Of_Edge', '2130503843880534143', 'Peak af!!'],
  ['TheWild48349791', '2132555910509895913', 'Gods work bro holy shiet🔥🔥🔥'],
  ['azklxrdee', '2132478011437900048', 'idk how many people work in this project but it looks AMAZING. every corner fits perfectly, what an incredible job!!! i feel happy to see this project grow over time since it began'],
];

export function Highlights({ lang }: { lang: keyof typeof labels }) {
  const [title, countries, users, peak, blog, all, pause] = labels[lang];
  const posts = blogSource.getPages(lang)
    .map(page => ({ page, date: postDate('date' in page.data ? page.data.date : undefined, lang) }))
    .filter(post => post.date)
    .sort((a, b) => (b.date?.iso ?? '').localeCompare(a.date?.iso ?? ''))
    .slice(0, 3);

  // OEMetrics, Jan 1–Dec 15 2026. CF country codes exclude T1. All 109 GA4
  // regions are also in CF. GA4 newUsers is additive, daily uniques are not.
  const stats = [
    [199, countries, 'Cloudflare + GA4'],
    [129811, users, 'GA4'],
    [21186, peak, 'Cloudflare · 2026-01-23'],
  ] as const;

  return (
    <>
      <section className="reach">
        <header>
          <h2>{title}</h2>
          <small>OEMetrics · 2026-01-01 — 2026-12-15</small>
        </header>
        <dl>
          {stats.map(([value, label, source]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value.toLocaleString(lang)}</dd>
              <dd>{source}</dd>
            </div>
          ))}
        </dl>
        <div className="voices">
          <label><input type="checkbox" /> {pause}</label>
          <div className="voices-window">
            <div className="voices-track">
              {[false, true].map(duplicate => (
                <div key={String(duplicate)} aria-hidden={duplicate}>
                  {replies.map(([author, id, quote, image]) => (
                    <a key={id} href={`https://x.com/${author}/status/${id}`} tabIndex={duplicate ? -1 : 0}>
                      {image ? (
                        <img src={`/home/${image}.jpg`} alt={`@${author} — ${quote}`} loading="lazy" />
                      ) : (
                        <>
                          <small>@{author} ↗</small>
                          <blockquote>{quote}</blockquote>
                        </>
                      )}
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
            <time dateTime={date?.iso}>{date?.label}</time>
            <div>
              <h3>{page.data.title}</h3>
              <p>{page.data.description}</p>
            </div>
            <span aria-hidden>↗</span>
          </Link>
        ))}
      </section>
    </>
  );
}
