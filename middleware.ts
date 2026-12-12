import { NextResponse, type NextRequest } from 'next/server';
import { i18n, localeCookie, localizePath, preferredLanguage } from './lib/i18n';

export function middleware(request: NextRequest) {
  const url = request.nextUrl.clone();
  const path = url.pathname;
  const first = path.split('/')[1];
  if (['api', '_next', 'icons', 'fonts'].includes(first) || /\.[^/]+$/.test(path)) {
    return NextResponse.next();
  }

  const explicit = i18n.languages.includes(first);
  const lang = explicit ? first : preferredLanguage(
    request.cookies.get(localeCookie)?.value, request.headers.get('accept-language'),
  );
  const route = explicit ? path.slice(lang.length + 1) : path;
  const legacy = route === '/community/supporters' || route === '/sponsors/friendlinks';
  if (legacy || !explicit || route === '/home') {
    url.pathname = localizePath(legacy ? '/sponsors' : route, lang);
    if (route === '/sponsors/friendlinks') url.hash = 'friendlinks';
    const response = NextResponse.redirect(url, explicit ? 308 : 307);
    if (!explicit) {
      response.headers.set('Cache-Control', 'private, no-store');
      response.headers.set('Vary', 'Cookie, Accept-Language');
    }
    return response;
  }

  if (!route) {
    url.pathname = `/${lang}/home`;
    return NextResponse.rewrite(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
