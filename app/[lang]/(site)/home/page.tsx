import { HeroBanner } from './hero-banner';
import { Highlights } from './highlights';
import './home.scss';

const copy = {
  en: {
    title: 'Try Open Endfield Map.', subtitle: 'Omnipresent, Efficient, Meticulous.',
    open: 'Getting Started', github: 'View on GitHub',
    about: <> is a non-profit, open-source map for <strong>Arknights: Endfield</strong>, aiming to provide all players with a map that excels in <em>aesthetics</em>, <em>performance</em>, and <em>functionality</em>. It is also driven by the player community — people like you.</>,
  },
  'zh-cn': {
    title: '终末地地图集', subtitle: '《明日方舟：终末地》互动地图',
    open: '打开地图', github: '查看 GitHub',
    about: <> 是为<strong>《明日方舟：终末地》</strong>制作的非营利开源地图。我们希望每位玩家都能用上一张<em>好看</em>、<em>流畅</em>、<em>功能齐全</em>的地图。和你一样的玩家，正一起完善这张地图。</>,
  },
  'zh-hk': {
    title: '終末地地圖集', subtitle: '《明日方舟：終末地》互動地圖',
    open: '開啟地圖', github: '查看 GitHub',
    about: <> 是為<strong>《明日方舟：終末地》</strong>製作的非牟利開源地圖。我們希望每位玩家都能用上一張<em>美觀</em>、<em>流暢</em>、<em>功能齊全</em>的地圖。和你一樣的玩家，正一起完善這張地圖。</>,
  },
  ja: {
    title: '終末地マップ集', subtitle: 'アークナイツ：エンドフィールドのインタラクティブマップ',
    open: 'マップを開く', github: 'GitHub で見る',
    about: <> は<strong>『アークナイツ：エンドフィールド』</strong>の非営利オープンソースマップです。<em>美しさ</em>、<em>軽快さ</em>、<em>機能性</em>を追求し、あなたと同じプレイヤーたちが作り上げています。</>,
  },
  ko: {
    title: '엔드필드 지도', subtitle: '명일방주: 엔드필드 인터랙티브 지도',
    open: '지도 열기', github: 'GitHub에서 보기',
    about: <>는 <strong>명일방주: 엔드필드</strong>를 위한 비영리 오픈 소스 지도입니다. 여러분과 같은 플레이어들이 <em>아름다운 디자인</em>, <em>빠른 성능</em>, <em>다양한 기능</em>을 갖춘 지도를 함께 만들어 갑니다.</>,
  },
  ru: {
    title: 'Open Endfield Map', subtitle: 'Интерактивная карта Arknights: Endfield',
    open: 'Открыть карту', github: 'Код на GitHub',
    about: <> — некоммерческая карта <strong>Arknights: Endfield</strong> с открытым исходным кодом. Такие же игроки, как и вы, делают её <em>красивой</em>, <em>быстрой</em> и <em>функциональной</em>.</>,
  },
};

export default async function HomePage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const { about, ...hero } = copy[lang as keyof typeof copy];
  return (
    <main className="home-page">
      <section className="home-intro">
        <HeroBanner {...hero} />
        <p className="home-info__text">
          <span className="home-info__name">Open Endfield Map (<strong className="home-info__oem">OEM</strong>)</span>
          {about}
        </p>
      </section>
      <Highlights lang={lang as keyof typeof copy} />
    </main>
  );
}
