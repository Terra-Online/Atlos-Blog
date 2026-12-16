import Link from 'next/link';
import { localizePath, postDate } from '@/lib/i18n';
import { blogSource } from '@/lib/source';
import './highlights.scss';

const labels = {
  en: {
    title: 'Explore Talos-II',
    satellite: ['Satellite map', 'Follow a river across region boundaries or trace the road back to your base. Switch to night imagery to see the lights come on.'],
    layer: ['3D layers', 'Standing right on top of a marker? Rotate the terrain and slide through the floors to find the passage underneath.'],
    intel: ['Intel Hub', 'Check what’s missing from your archive, learn how to get each entry and mark it as collected.'],
    community: 'Behind each marker',
    story: 'A pin tells you where the crate is. A screenshot from another player shows you which door to take. When the servers opened on September 2, our Pioneers uploaded over 450 screenshots in three hours, enough to illustrate every new marker.',
    reach: 'This year we’ve seen visits from 199 countries and regions, with over 21,000 visitors on our busiest day.',
    join: 'Join the community', translate: 'Help translate', pause: 'Pause scrolling',
    blog: 'What we’ve been working on', all: 'All posts',
    sdk: 'Put the map in your guide',
    embed: 'Choose a region and floor, add your own markers and copy the code from our SDK demo. We keep the map up to date for you.',
    demo: 'Try the SDK', docs: 'API reference',
  },
  'zh-cn': {
    title: '探索塔卫二',
    satellite: ['卫星地图', '沿着河流看看两个区域是怎么连起来的，顺着公路找回基地。切到夜景，还能看到沿途亮起的灯。'],
    layer: ['三维分层', '已经站在点位上，却找不到宝箱？转动视角，拖动高度条逐层查看，找出脚下通道的入口。'],
    intel: ['档案收集', '对照游戏里的档案查漏补缺，查看每份档案的获取方式，拿到后随手勾选。'],
    community: '点位背后的人',
    story: '我们能在地图上标出宝箱的位置，至于该从哪扇门进去，往往是另一位玩家的截图说得最清楚。9 月 2 日开服后，先锋用户用三个小时上传了 450 多张截图，给这次更新的每个新点位都配上了图。',
    reach: '今年，我们收到了来自 199 个国家和地区的访问，最热闹的一天有超过 2.1 万名访客。',
    join: '加入社区', translate: '参与翻译', pause: '暂停滚动',
    blog: '我们最近做了什么', all: '全部文章',
    sdk: '把地图放进你的攻略',
    embed: '在 SDK 演示页选好区域和楼层，加上自己的标记，复制代码就能嵌入网页。底图和数据由我们持续更新。',
    demo: '试用 SDK', docs: 'API 文档',
  },
  'zh-hk': {
    title: '探索塔衛二',
    satellite: ['衛星地圖', '沿河看看兩個區域如何相連，順着公路找回基地。切換至夜景，還能看到沿途亮起的燈。'],
    layer: ['立體分層', '明明站在標記上，卻找不到寶箱？轉動視角，拖動高度軸逐層查看，找出腳下通道的入口。'],
    intel: ['檔案收集', '對照遊戲內的檔案找出遺漏，查看每份檔案的取得方法，收集後逐一勾選。'],
    community: '標記背後的人',
    story: '我們能在地圖上標出寶箱的位置，至於該從哪扇門進去，往往是另一位玩家的截圖說得最清楚。9 月 2 日開服後，先鋒用戶在三小時內上傳了 450 多張截圖，為每個新標記配上了圖片。',
    reach: '今年，我們的訪客來自 199 個國家及地區，最熱鬧的一天有超過 2.1 萬名訪客。',
    join: '加入社群', translate: '參與翻譯', pause: '暫停捲動',
    blog: '我們最近做了甚麼', all: '所有文章',
    sdk: '把地圖放進你的攻略',
    embed: '在 SDK 示範頁選好區域和樓層，加入自己的標記，複製程式碼即可嵌入網頁。底圖和資料由我們持續更新。',
    demo: '試用 SDK', docs: 'API 文件',
  },
  ja: {
    title: 'タロⅡを探索',
    satellite: ['衛星地図', '川をたどってエリアのつながりを確かめたり、道路を追って拠点を探したり。夜景に切り替えると街の明かりも見えます。'],
    layer: ['3Dレイヤー', '目印の真上にいるのに宝箱が見つからないときは、地形を回転させ、高さを変えて地下への入口を探してみましょう。'],
    intel: ['情報アーカイブ', '未収集の資料を探し、入手方法を確認できます。手に入れたらチェックを付けておきましょう。'],
    community: 'マーカーの向こう側',
    story: '宝箱の場所は地図に示せても、どの扉から入るかは仲間のスクリーンショットが教えてくれます。9月2日のサーバー開放からわずか3時間で、パイオニアの皆さんが450枚以上の画像を投稿し、すべての新規マーカーに画像が揃いました。',
    reach: '今年は199の国と地域からアクセスがあり、最も多い日には2万1千人以上が訪れました。',
    join: 'コミュニティに参加', translate: '翻訳に協力', pause: 'スクロールを停止',
    blog: '最近の開発から', all: '記事一覧',
    sdk: '攻略記事に地図を埋め込む',
    embed: 'SDKのデモでエリアと階層を選び、マーカーを追加してコードをコピー。地図とデータの更新は私たちにお任せください。',
    demo: 'SDKを試す', docs: 'APIリファレンス',
  },
  ko: {
    title: '탈로스Ⅱ 탐험',
    satellite: ['위성 지도', '강을 따라 지역이 어떻게 이어지는지 살펴보고 도로를 따라 기지를 찾아보세요. 야경으로 전환하면 거리의 불빛도 볼 수 있어요.'],
    layer: ['3D 레이어', '표시된 위치에 서 있는데도 상자가 안 보이나요? 지형을 돌리고 높이를 조절해 지하 통로 입구를 찾아보세요.'],
    intel: ['정보 기록', '아직 모으지 못한 기록을 찾고 획득 방법을 확인하세요. 수집한 항목은 체크할 수 있어요.'],
    community: '마커를 만드는 사람들',
    story: '지도는 상자의 위치를 알려 주고, 다른 플레이어의 스크린샷은 어느 문으로 들어가야 할지 보여 줍니다. 9월 2일 서버가 열린 지 세 시간 만에 개척자들이 스크린샷 450장 이상을 올려 모든 새 마커에 사진을 채워 주셨어요.',
    reach: '올해 199개 국가와 지역에서 지도를 찾았고, 가장 붐빈 날에는 방문자가 2만 1천 명을 넘었어요.',
    join: '커뮤니티 참여', translate: '번역 참여', pause: '스크롤 일시 정지',
    blog: '최근 개발 이야기', all: '전체 글',
    sdk: '공략에 지도 넣기',
    embed: 'SDK 데모에서 지역과 층을 고르고 마커를 추가한 뒤 코드를 복사하세요. 지도와 데이터는 저희가 계속 업데이트합니다.',
    demo: 'SDK 체험', docs: 'API 문서',
  },
  ru: {
    title: 'Исследуйте Талос-II',
    satellite: ['Спутниковая карта', 'Проследите течение реки от одного региона до другого или найдите дорогу к базе. В ночном режиме видны огни города.'],
    layer: ['Слои 3D', 'Стоите на метке, а ящика не видно? Поверните карту и измените высоту, чтобы найти вход в подземный проход.'],
    intel: ['Архив данных', 'Узнайте, каких записей вам не хватает и где их найти. Отмечайте собранные записи прямо в архиве.'],
    community: 'Кто стоит за метками',
    story: 'Мы отмечаем на карте ящик, а снимок другого игрока показывает, в какую дверь войти. 2 сентября за три часа после открытия серверов наши первопроходцы загрузили более 450 снимков. Иллюстраций хватило для каждой новой метки.',
    reach: 'В этом году к нам заходили из 199 стран и регионов. В самый оживлённый день карту открыли более 21 тысячи посетителей.',
    join: 'Наше сообщество', translate: 'Помочь с переводом', pause: 'Остановить прокрутку',
    blog: 'Над чем мы работаем', all: 'Все статьи',
    sdk: 'Карта для вашего гайда',
    embed: 'В демоверсии SDK выберите регион и этаж, добавьте свои метки и скопируйте код. Мы берём на себя обновление карты и данных.',
    demo: 'Попробовать SDK', docs: 'Справочник API',
  },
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

const previews: Record<string, string> = {
  'update-26Nov-1': '26Nov/fig1',
  'update-26Oct-1': '26Oct/fig1',
  'update-26Sept-2': '26Sept/fig3',
  'update-26Sept-1': '26Sept/fig2',
};

export function Highlights({ lang }: { lang: keyof typeof labels }) {
  const copy = labels[lang];
  const posts = blogSource.getPages(lang)
    .map(page => ({ page, date: postDate('date' in page.data ? page.data.date : undefined, lang) }))
    .filter(post => post.date)
    .sort((a, b) => (b.date?.iso ?? '').localeCompare(a.date?.iso ?? ''))
    .slice(0, 4);

  const modes = ['satellite', 'layer', 'intel'] as const;

  return (
    <>
      <section className="map-showcase">
        <div>
          <h2>{copy.title}</h2>
          {modes.map((mode, index) => (
            <div className="map-option" key={mode}>
              <label>
                <input type="radio" name="map-preview" aria-label={copy[mode][0]} defaultChecked={index === 0} />
                {copy[mode][0]}
              </label>
              <span>{copy[mode][1]}</span>
            </div>
          ))}
        </div>
        {modes.map(mode => (
          <a key={mode} href={`https://${mode}.oem.re/`} aria-label={copy[mode][0]}>
            <img src={`/home/${mode}-en.jpg`} width="1200" height="630" alt="" loading="lazy" />
            <span aria-hidden>↗</span>
          </a>
        ))}
      </section>
      <section className="reach">
        <div>
          <h2>{copy.community}</h2>
          <p>{copy.story}</p>
          {/* Cloudflare, Jan 1–Dec 15 2026. Exclude T1. Peak daily uniques 21,186 on Jan 23. */}
          <p>{copy.reach} <small>Cloudflare · 2026.01.01 – 12.15</small></p>
          <div className="home-links">
            <Link href={localizePath('/community', lang)}>{copy.join} →</Link>
            <a href="https://crowdin.com/project/oem">{copy.translate} ↗</a>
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
          <h2>{copy.blog}</h2>
          <Link href={localizePath('/blogs', lang)}>{copy.all} →</Link>
        </header>
        {posts.map(({ page, date }) => {
          const preview = previews[page.slugs.at(-1) ?? ''];
          return (
            <Link key={page.url} href={page.url}>
              {preview && (
                <img src={`/blogs/announcements/${preview}${lang === 'zh-cn' ? '.zh-cn' : ''}.webp`} alt="" loading="lazy" />
              )}
              <div>
                <time dateTime={date?.iso}>{date?.label}</time>
                <h3>{page.data.title}</h3>
                <p>{page.data.description}</p>
              </div>
            </Link>
          );
        })}
      </section>
      <section className="home-sdk">
        <div>
          <h2>{copy.sdk}</h2>
          <p>{copy.embed}</p>
          <div className="home-links">
            <a href="https://sdk.opendfieldmap.org/demo/">{copy.demo} ↗</a>
            <a href="https://github.com/Terra-Online/OEM-SDK/blob/HEAD/docs/api.md">{copy.docs} ↗</a>
          </div>
        </div>
        <img src="/home/sdk.webp" alt="" loading="lazy" />
      </section>
    </>
  );
}
