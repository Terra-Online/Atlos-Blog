import { blogSource } from '@/lib/source';
import { postDate } from '@/lib/i18n';
import Image from 'next/image';
import Link from 'next/link';
import './blogs.scss';



type BlogCard = {
  title: string;
  description?: string;
  date: ReturnType<typeof postDate>;
  url: string;
  section: string;
  card: 'small' | 'large';
  cover?: string;
};

function sectionTitle(section: string, lang: string) {
  const labels: Record<string, Record<string, string>> = {
    announcements: { 'zh-cn': '公告', 'zh-hk': '公告', ja: 'お知らせ', ko: '공지사항', ru: 'Объявления' },
    'best-practice': { 'zh-cn': '使用指南', 'zh-hk': '使用指南', ja: 'ガイド', ko: '가이드', ru: 'Руководства' },
    development: { 'zh-cn': '开发记录', 'zh-hk': '開發記錄', ja: '開発記録', ko: '개발 일지', ru: 'Дневник разработки' },
  };
  if (labels[section]?.[lang]) return labels[section][lang];
  return section
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function getCards(lang: string): BlogCard[] {
  return blogSource
    .getPages(lang)
    .map((page): BlogCard => {
      const data = page.data as typeof page.data & {
        date?: string | Date;
        section?: string;
        card?: string;
        cover?: string;
      };

      return {
        title: data.title,
        description: data.description,
        date: postDate(data.date, lang),
        url: page.url,
        section: data.section ?? page.slugs[0] ?? 'posts',
        card: data.card === 'large' ? 'large' : 'small',
        cover: data.cover,
      };
    })
    .sort((a, b) => (b.date?.iso ?? '').localeCompare(a.date?.iso ?? ''));
}

function SmallBlogCard({ card }: { card: BlogCard }) {
  return (
    <Link href={card.url} className="blog-card blog-card-small">
      <h3>{card.title}</h3>
      {card.description ? <p>{card.description}</p> : null}
      {card.date && <time dateTime={card.date.iso}>{card.date.label}</time>}
    </Link>
  );
}

function LargeBlogCard({ card }: { card: BlogCard }) {
  return (
    <Link href={card.url} className="blog-card blog-card-large">
      {card.cover ? (
        <Image
          src={card.cover}
          alt=""
          fill
          sizes="(max-width: 768px) 100vw, 420px"
          className="object-cover"
        />
      ) : (
        <div className="blog-card-large-fallback" aria-hidden />
      )}
      <div className="blog-card-large-overlay" />
      <div className="blog-card-large-content">
        <h3>{card.title}</h3>
        {card.date && <time dateTime={card.date.iso}>{card.date.label}</time>}
      </div>
    </Link>
  );
}

export default async function BlogIndexPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const cards = getCards(lang);
  const sections = Array.from(new Set(cards.map((card) => card.section)));

  return (
    <main className="blog-index">
      {sections.map((section) => {
        const sectionCards = cards.filter((card) => card.section === section);

        return (
          <section key={section} className="blog-section">
            <h2>{sectionTitle(section, lang)}</h2>
            <div className="blog-grid">
              {sectionCards.map((card) =>
                card.card === 'large' ? (
                  <LargeBlogCard key={card.url} card={card} />
                ) : (
                  <SmallBlogCard key={card.url} card={card} />
                ),
              )}
            </div>
          </section>
        );
      })}
    </main>
  );
}
