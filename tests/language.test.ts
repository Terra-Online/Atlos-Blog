import assert from 'node:assert/strict';
import { test } from 'node:test';
import { NextRequest } from 'next/server';
import { articleHref, localeCookie } from '../lib/i18n';
import { middleware } from '../middleware';

function visit(path: string, accept = 'zh-TW', saved = '') {
  return middleware(new NextRequest('https://blog.opendfieldmap.org' + path, {
    headers: { 'accept-language': accept, cookie: `${localeCookie}=${saved}` },
  }));
}

test('explicit language takes precedence without writing the preference cookie', () => {
  const article = visit('/ja/docs/privacy', 'zh-CN', 'ru');
  assert.equal(article.headers.get('location'), null);
  assert.equal(article.headers.get('set-cookie'), null);
  assert.equal(visit('/ja').headers.get('x-middleware-rewrite'), 'https://blog.opendfieldmap.org/ja/home');
});

test('article links retain the current locale without rewriting assets or other languages', () => {
  assert.equal(articleHref('/docs/privacy?a=1#data', 'ko'), '/ko/docs/privacy?a=1#data');
  for (const href of ['/ja/docs/privacy', '/blogs/fig.webp?x=1', '#links', './tos', '//example.org/docs', '/api/search']) {
    assert.equal(articleHref(href, 'ko'), href);
  }
});

test('legacy URLs use the saved choice, weighted browser languages and Chinese script variants', () => {
  for (const [header, saved, expected] of [
    ['zh-TW', 'en', 'en'], ['zh-TW', 'bad', 'zh-hk'], ['zh-Hant', '', 'zh-hk'],
    ['zh-Hans-HK', '', 'zh-cn'], ['zh-SG', '', 'zh-cn'], ['ja;q=0.4,ko-KR;q=0.9', '', 'ko'],
    ['de,fr,ru;q=0', '', 'en'], ['fr,ja-JP', '', 'ja'], ['ru-RU', '', 'ru'],
  ]) {
    const response = visit('/community/karma?from=map', header, saved);
    assert.equal(response.status, 307);
    assert.match(response.headers.get('cache-control') ?? '', /no-store/);
    assert.equal(response.headers.get('location'), `https://blog.opendfieldmap.org/${expected}/community/karma?from=map`);
  }
});

test('redirects preserve old bookmarks and leave machine endpoints and assets alone', () => {
  assert.equal(visit('/zh-cn/sponsors/friendlinks?from=map').headers.get('location'),
    'https://blog.opendfieldmap.org/zh-cn/sponsors?from=map#friendlinks');
  for (const path of ['/api/ru/announcements', '/api/search', '/api/sponsors/kofi', '/rss.xml', '/fonts/test.woff2']) {
    assert.equal(visit(path).headers.get('x-middleware-next'), '1');
  }
});
