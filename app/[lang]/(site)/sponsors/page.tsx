import type { Metadata } from 'next';
import Link from 'next/link';
import { i18n, sectionLabels } from '@/lib/i18n';
import { communitySource, sponsorsSource } from '@/lib/source';
import { getSponsorsEnv } from '@/lib/sponsors/cloudflare';
import { providers as sponsorPlatforms, type Provider } from '@/lib/sponsors/model';
import { getPublicSponsors } from '@/lib/sponsors/store';
import { communityLinks, copy, hallOfFame, platforms, tools } from './content';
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
      {avatar && <img src={avatar} alt="" width={56} height={56} loading="lazy" decoding="async" referrerPolicy="no-referrer" />}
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
  const articles = [...articleSlugs].map((slug) => ({
    page: resolveArticle(sponsorsSource, slug.split('/')),
    label: slug === 'others' ? text.other : undefined,
  }));
  const guide = resolveArticle(communitySource, ['support-us']);
  const defaultPrefix = `/${i18n.defaultLanguage}`;
  const canonicalUrl = (url: string) => url.startsWith(`${defaultPrefix}/`) ? url.slice(defaultPrefix.length) : url;
  const platformName = (provider: Provider) => provider === 'afdian'
    ? text.afdian
    : platforms[provider].name;

  return (
    <main className={styles.page}>
      <header className={styles.hero}>
        <span className={styles.kicker} lang="en">Sponsors</span>
        <h1>{text.title}</h1>
        <p>{text.intro}</p>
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
                      <a href={href} className={styles.textLink}>{name}</a>
                    ) : <p dir="auto">{name}</p>}
                    {description && <p className={styles.detail}>{description}</p>}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {roster.length > 0 && (
        <section id="supporters" aria-label={text.roster} className={styles.roster}>
          <h2>{text.roster} <span className={styles.count}>{roster.length.toLocaleString(locale)}</span></h2>
          <ul className={styles.avatarWall} role="list">
            {roster.map(({ alias, avatar, amount, providers }, index) => {
              const label = amount && new Intl.NumberFormat(locale, {
                style: 'currency',
                currency: amount.currency,
                minimumFractionDigits: Number.isInteger(amount.value) ? 0 : undefined,
              }).format(amount.value);
              return (
                <li key={index}>
                  <button
                    type="button"
                    popoverTarget={`sponsor-${index}`}
                    className={styles.supporter}
                    aria-label={label ? `${alias}, ${label}` : alias}
                  >
                    <Avatar alias={alias} avatar={avatar} locale={locale} />
                    {label && <span className={styles.amount} dir="auto">{label}</span>}
                  </button>
                  <div id={`sponsor-${index}`} popover="auto" className={styles.identity}>
                    <p dir="auto">{alias}</p>
                    <p className={styles.detail}>{providers.map(platformName).join(' · ')}</p>
                    {label && <p className={styles.detail}>{label}</p>}
                  </div>
                </li>
              );
            })}
          </ul>
          <p className={styles.credit}>{text.credit}</p>
        </section>
      )}

      <section id="sponsor-us" aria-labelledby="sponsor-title" className={styles.callout}>
        <div>
          <h2 id="sponsor-title">{text.sponsor}</h2>
          <p>{text.funding}</p>
          <nav aria-label={text.articles} className={styles.articles}>
            {guide && <Link href={canonicalUrl(guide.url)} className={styles.textLink}>{text.guide}</Link>}
            {articles.map(({ page, label }) => page && (
              <Link key={page.url} href={canonicalUrl(page.url)} className={styles.textLink}>{label ?? page.data.title}</Link>
            ))}
          </nav>
        </div>
        <ul className={styles.platformGrid}>
          {sponsorPlatforms.map((provider) => (
            <li key={provider}>
              <a href={platforms[provider].href}>{platformName(provider)}</a>
            </li>
          ))}
        </ul>
      </section>
      <section id="friendlinks" aria-labelledby="links-title" className={styles.links}>
        <h2 id="links-title">{text.friends}</h2>
        <ul className={styles.projects}>
          {communityLinks.map(({ name, href, description }) => (
            <li key={href}>
              <a href={href}>{name}<span>{text[description]}</span></a>
            </li>
          ))}
        </ul>
        <h3>{text.technology}</h3>
        <ul className={styles.tools}>
          {tools.map(({ name, href }) => (
            <li key={href}><a href={href} className={styles.textLink}>{name}</a></li>
          ))}
        </ul>
      </section>
    </main>
  );
}
