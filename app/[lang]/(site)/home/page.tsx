import { HeroBanner } from './hero-banner';
import './home.scss';

const copy = {
  en: {
    title: 'Open Endfield Map', subtitle: 'Interactive map for Arknights: Endfield',
    open: 'Open map', github: 'View on GitHub',
    about: ' is an open-source, non-profit community project. Explore regions, find resources and track your progress.',
  },
  'zh-cn': {
    title: '终末地地图集', subtitle: '《明日方舟：终末地》互动地图',
    open: '打开地图', github: '查看 GitHub',
    about: ' 是由社区维护的开源非营利项目。可在地图上查看区域、查找资源，记录探索进度。',
  },
  'zh-hk': {
    title: '終末地地圖集', subtitle: '《明日方舟：終末地》互動地圖',
    open: '開啟地圖', github: '查看 GitHub',
    about: ' 是由社群維護的開源非牟利項目。可在地圖上瀏覽區域、尋找資源及記錄探索進度。',
  },
  ja: {
    title: '終末地マップ集', subtitle: 'アークナイツ：エンドフィールドのインタラクティブマップ',
    open: 'マップを開く', github: 'GitHub で見る',
    about: ' はコミュニティが運営する非営利のオープンソースプロジェクトです。エリアや資源の位置を調べ、探索の進捗を記録できます。',
  },
  ko: {
    title: '엔드필드 지도', subtitle: '명일방주: 엔드필드 인터랙티브 지도',
    open: '지도 열기', github: 'GitHub에서 보기',
    about: '는 커뮤니티가 운영하는 비영리 오픈 소스 프로젝트입니다. 지역과 자원 위치를 확인하고 탐험 진행 상황을 기록할 수 있습니다.',
  },
  ru: {
    title: 'Open Endfield Map', subtitle: 'Интерактивная карта Arknights: Endfield',
    open: 'Открыть карту', github: 'Код на GitHub',
    about: ' — некоммерческий проект сообщества с открытым исходным кодом. Изучайте регионы, находите ресурсы и отмечайте прогресс на карте.',
  },
};

export default async function HomePage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const { about, ...hero } = copy[lang as keyof typeof copy];
  return (
    <main className="home-page">
      <HeroBanner {...hero} />
      <section className="home-info">
        <p className="home-info__text">
          <span className="home-info__name">Open Endfield Map (<strong className="home-info__oem">OEM</strong>)</span>
          {about}
        </p>
      </section>
    </main>
  );
}
