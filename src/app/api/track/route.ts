import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getDb, isDbConfigured } from '@/db';
import { pageEvents } from '@/db/schema';

const trackSchema = z.object({
  eventType: z.enum(['pageview', 'booking', 'pdf', 'video']).default('pageview'),
  path: z.string().trim().max(200).default('/'),
  label: z.string().trim().max(200).default(''),
  referrer: z.string().trim().max(300).optional().default(''),
});

const BOT_RE = /bot|crawl|spider|slurp|facebookexternalhit|bingpreview|lighthouse|headless|uptime/i;

function normalizeReferrer(raw: string): string {
  if (!raw) return 'Accès direct';
  try {
    const host = new URL(raw).hostname.replace(/^www\./, '').toLowerCase();
    if (!host || host.includes('colpodiscena.fr') || host.includes('colpodiscena.vercel.app')) {
      return 'Accès direct';
    }
    if (host.includes('google.')) return 'Google';
    if (host.includes('instagram.')) return 'Instagram';
    if (host.includes('facebook.') || host.includes('fb.com')) return 'Facebook';
    if (host.includes('helloasso.')) return 'HelloAsso';
    return host;
  } catch {
    return 'Accès direct';
  }
}

export async function POST(request: Request) {
  if (!isDbConfigured()) return NextResponse.json({ ok: true });

  const ua = request.headers.get('user-agent') || '';
  if (BOT_RE.test(ua)) {
    return NextResponse.json({ ok: true });
  }

  try {
    const body = await request.json();
    const parsed = trackSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    const device = /mobile|android|iphone|ipad/i.test(ua) ? 'mobile' : 'desktop';
    const referrer = normalizeReferrer(parsed.data.referrer);
    const country = (request.headers.get('x-vercel-ip-country') || '').trim().toUpperCase();
    const rawCity = request.headers.get('x-vercel-ip-city') || '';
    let city = rawCity;
    try {
      city = decodeURIComponent(rawCity);
    } catch {
      city = rawCity;
    }
    const latitude = (request.headers.get('x-vercel-ip-latitude') || '').trim();
    const longitude = (request.headers.get('x-vercel-ip-longitude') || '').trim();

    await getDb().insert(pageEvents).values({
      eventType: parsed.data.eventType,
      path: parsed.data.path,
      label: parsed.data.label,
      referrer,
      device,
      country,
      city,
      latitude,
      longitude,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('POST /api/track error:', err);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
