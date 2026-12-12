import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { i18n } from './lib/i18n';

const { defaultLanguage: defaultLocale, languages: locales } = i18n;

function isBypassPath(pathname: string) {
  return (
    pathname.startsWith('/api') ||
    pathname.startsWith('/_next') ||
    pathname.startsWith('/icons') ||
    pathname.startsWith('/fonts') ||
    pathname === '/favicon.ico' ||
    /\.[^/]+$/.test(pathname)
  );
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (isBypassPath(pathname)) {
    return NextResponse.next();
  }

  if (pathname === '/home') {
    const url = request.nextUrl.clone();
    url.pathname = '/';
    return NextResponse.redirect(url);
  }

  const prefixedLocale = locales.find(
    (locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`),
  );

  const localePrefix = prefixedLocale ? `/${prefixedLocale}` : '';
  const friendlinks = pathname === `${localePrefix}/sponsors/friendlinks`;
  if (friendlinks || pathname === `${localePrefix}/community/supporters`) {
    const url = request.nextUrl.clone();
    url.pathname = prefixedLocale && prefixedLocale !== defaultLocale ? `${localePrefix}/sponsors` : '/sponsors';
    if (friendlinks) url.hash = 'friendlinks';
    return NextResponse.redirect(url, 308);
  }

  if (prefixedLocale && pathname === `/${prefixedLocale}/home`) {
    const url = request.nextUrl.clone();
    url.pathname = '/';
    return NextResponse.redirect(url);
  }

  if (prefixedLocale === defaultLocale) {
    const url = request.nextUrl.clone();
    const nextPath = pathname.replace(new RegExp(`^/${defaultLocale}`), '') || '/';
    url.pathname = nextPath === '/home' ? '/' : nextPath;
    return NextResponse.redirect(url);
  }

  if (prefixedLocale) {
    return NextResponse.next();
  }

  const url = request.nextUrl.clone();
  url.pathname = pathname === '/' ? `/${defaultLocale}/home` : `/${defaultLocale}${pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
