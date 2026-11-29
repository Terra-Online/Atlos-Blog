import { ArrowDown, ArrowRight, ArrowUpRight, Heart } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { i18n, sectionLabels } from '@/lib/i18n';
import { communitySource, sponsorsSource } from '@/lib/source';
import { getSponsorsEnv } from '@/lib/sponsors/cloudflare';
import { providers as sponsorPlatforms, type Provider } from '@/lib/sponsors/model';
import { getPublicSponsors } from '@/lib/sponsors/store';
import { copy, hallOfFame, platforms } from './content';
import styles from './page.module.css';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ lang: string }> };
type Locale = keyof typeof copy;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  const locale = lang as Locale;
  return {
    title: sectionLabels.sponsors[locale] ?? sectionLabels.sponsors.en,
    description: (copy[locale] ?? copy.en).intro,
  };
}

async function readRoster() {
  const { SPONSORS_DB: db } = getSponsorsEnv();
  if (!db) return [];
  try {
    return await getPublicSponsors(db);
  } catch {
    console.error('Could not read the public sponsor roster.');
    return [];
  }
}

function Avatar({ alias, avatar, locale }: { alias: string; avatar?: string; locale: Locale }) {
  const segmenter = new Intl.Segmenter(locale);
  const initials = alias.trim().split(/\s+/u).slice(0, 2)
    .map((word) => segmenter.segment(word).containing(0)?.segment ?? '')
    .join('').toLocaleUpperCase(locale);

  return (
    <span aria-hidden className={styles.avatar}>
      {initials}
      {avatar && <img src={avatar} alt="" width={40} height={40} loading="lazy" decoding="async" referrerPolicy="no-referrer" />}
    </span>
  );
}

export default async function SponsorsPage({ params }: Props) {
  const { lang } = await params;
  const locale = lang as Locale;
  const text = copy[locale] ?? copy.en;
  const roster = await readRoster();
  const articleSlugs = new Set(
    [...sponsorsSource.getPages(), ...sponsorsSource.getPages(lang)].map((article) => article.slugs.join('/')),
  );
  const resolveArticle = (source: typeof sponsorsSource, slugs: string[]) => {
    const page = source.getPage(slugs, lang);
    return page?.missingTranslation ? source.getPage(slugs, page.sourceLocale) : page;
  };
  const articles = [...articleSlugs].map((slug) => resolveArticle(sponsorsSource, slug.split('/')));
  const guide = resolveArticle(communitySource, ['support-us']);
  const defaultPrefix = `/${i18n.defaultLanguage}`;
  const canonicalUrl = (url: string) => url.startsWith(`${defaultPrefix}/`) ? url.slice(defaultPrefix.length) : url;
  const platformName = (provider: Provider) => provider === 'afdian'
    ? text.afdian
    : platforms[provider].name;

  return (
    <main className={styles.page}>
      <header className={styles.hero}>
        <div className={styles.heroIcon}>
          <Heart aria-hidden size={21} />
        </div>
        <h1>{sectionLabels.sponsors[locale]}</h1>
        <p>{text.intro}</p>
        <a href="#sponsor-us" className={styles.textLink}>
          {text.sponsor} <ArrowDown aria-hidden size={16} />
        </a>
      </header>

      {hallOfFame.length > 0 && (
        <section id="hall-of-fame" aria-labelledby="hall-title">
          <h2 id="hall-title">{text.hall}</h2>
          <ul className={styles.hallGrid}>
            {hallOfFame.map(({ name, avatar, note, href }) => {
              const description = note?.[locale] ?? note?.en;
              return (
                <li key={name} className={styles.honoree}>
                  <Avatar alias={name} avatar={avatar} locale={locale} />
                  <div className={styles.identity}>
                    {href ? (
                      <a href={href} className={styles.inlineLink}>
                        {name} <ArrowUpRight aria-hidden size={14} />
                      </a>
                    ) : <p dir="auto">{name}</p>}
                    {description && <p className={styles.detail}>{description}</p>}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <section id="supporters" aria-labelledby="supporters-title">
        <h2 id="supporters-title">{text.roster}</h2>
        {roster.length === 0 ? (
          <p className={styles.empty}>{text.empty}</p>
        ) : (
          <ul className={styles.avatarWall}>
            {roster.map(({ alias, avatar, amount, providers }, index) => {
              const label = amount && new Intl.NumberFormat(locale, {
                style: 'currency',
                currency: amount.currency,
                minimumFractionDigits: Number.isInteger(amount.value) ? 0 : undefined,
              }).format(amount.value);
              return (
                <li key={index}>
                  <details name="sponsor-avatar" className={styles.supporter}>
                    <summary aria-label={label ? `${alias}, ${label}` : alias} title={alias}>
                      <Avatar alias={alias} avatar={avatar} locale={locale} />
                      {label && <span className={styles.amount} dir="auto">{label}</span>}
                    </summary>
                    <div className={styles.identity}>
                      <p dir="auto">{alias}</p>
                      <p className={styles.detail}>{providers.map(platformName).join(' · ')}</p>
                    </div>
                  </details>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section aria-labelledby="articles-title" className={styles.articles}>
        <h2 id="articles-title">{text.articles}</h2>
        <ul>
          {articles.map((article) => article && (
            <li key={article.url}>
              <Link href={canonicalUrl(article.url)} className={styles.inlineLink}>
                {article.data.title} <ArrowRight aria-hidden size={14} />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section id="sponsor-us" aria-labelledby="sponsor-title" className={styles.callout}>
        <h2 id="sponsor-title">{text.sponsor}</h2>
        <p>{text.funding}</p>
        <ul className={styles.platformGrid}>
          {sponsorPlatforms.map((provider) => (
            <li key={provider}>
              <a href={platforms[provider].href}>
                {platformName(provider)} <ArrowUpRight aria-hidden size={14} />
              </a>
            </li>
          ))}
        </ul>
        {guide && (
          <Link href={canonicalUrl(guide.url)} className={styles.textLink}>
            {text.guide} <ArrowRight aria-hidden size={14} />
          </Link>
        )}
      </section>
    </main>
  );
}
