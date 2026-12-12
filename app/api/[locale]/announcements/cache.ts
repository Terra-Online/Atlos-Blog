import { NextResponse } from 'next/server';
import { i18n } from '@/lib/i18n';

const headers = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET',
  'Cache-Control': 'public, max-age=0, s-maxage=60, must-revalidate',
};

export function announcementResponse(locale: string, data: unknown) {
  if (!i18n.languages.includes(locale)) {
    return NextResponse.json({ error: 'Unsupported locale', supportedLocales: i18n.languages }, { status: 400 });
  }
  return NextResponse.json(data, { headers });
}
