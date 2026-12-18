import { NextRequest, NextResponse } from 'next/server';
import { services } from '@/src/data/services';
import { airports } from '@/src/data/airports';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type QuoteInput = {
  name?: unknown;
  company?: unknown;
  email?: unknown;
  phone?: unknown;
  manufacturer?: unknown;
  model?: unknown;
  registration?: unknown;
  service?: unknown;
  airportCode?: unknown;
  otherLocation?: unknown;
  preferredDate?: unknown;
  details?: unknown;
  website?: unknown;
};

const windows = new Map<string, { count: number; resetAt: number }>();
const LIMIT = 5;
const WINDOW_MS = 15 * 60 * 1000;

function text(value: unknown, max: number): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed.length <= max ? trimmed : null;
}

function emailIsValid(value: string) {
  return /^[A-Z0-9.!#$%&'*+=?^_{}|~-]+@(?:[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?\.)+[A-Z]{2,63}$/i.test(value) && value.length <= 254;
}

function dateIsValid(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]!);
}

function limitKey(request: NextRequest) {
  // Trust only the platform-normalized client address. Generic forwarded headers
  // can be supplied by clients unless the hosting proxy explicitly overwrites them.
  return request.headers.get('x-real-ip')?.trim() || 'unknown';
}

function rateLimited(request: NextRequest) {
  const now = Date.now();
  for (const [key, value] of windows) if (value.resetAt <= now) windows.delete(key);
  const requestedKey = limitKey(request);
  // Bound memory under spoofed or high-cardinality forwarded IP headers.
  const key = windows.has(requestedKey) || windows.size < 500 ? requestedKey : '__overflow__';
  const current = windows.get(key);
  if (!current || current.resetAt <= now) {
    windows.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  current.count += 1;
  return current.count > LIMIT;
}

export async function POST(request: NextRequest) {
  const origin = request.headers.get('origin');
  try {
    if (origin && new URL(origin).host !== request.headers.get('host')) return NextResponse.json({ error: 'Unable to process this request.' }, { status: 403 });
  } catch {
    return NextResponse.json({ error: 'Unable to process this request.' }, { status: 403 });
  }
  if (rateLimited(request)) {
    return NextResponse.json({ error: 'Too many requests. Please wait a few minutes or contact GOFOR directly.' }, { status: 429 });
  }

  const contentLength = Number(request.headers.get('content-length') || 0);
  if (contentLength > 12_000) return NextResponse.json({ error: 'Request is too large.' }, { status: 413 });

  let body: QuoteInput;
  try {
    const raw = await request.text();
    if (Buffer.byteLength(raw, 'utf8') > 12_000) return NextResponse.json({ error: 'Request is too large.' }, { status: 413 });
    body = JSON.parse(raw) as QuoteInput;
  } catch {
    return NextResponse.json({ error: 'Please check the form and try again.' }, { status: 400 });
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) return NextResponse.json({ error: 'Please check the form and try again.' }, { status: 400 });

  // Honeypot: discard silently without storing or delivering the request.
  if (typeof body.website === 'string' && body.website.trim()) {
    return NextResponse.json({ status: 'not-delivered', delivery: 'unavailable' }, { status: 202 });
  }

  const name = text(body.name, 120);
  const company = text(body.company ?? '', 160);
  const email = text(body.email, 254);
  const phone = text(body.phone ?? '', 80);
  const manufacturer = text(body.manufacturer, 100);
  const model = text(body.model, 100);
  const registration = text(body.registration ?? '', 24);
  const service = text(body.service, 120);
  const airportCode = text(body.airportCode, 12);
  const otherLocation = text(body.otherLocation ?? '', 180);
  const preferredDate = text(body.preferredDate ?? '', 10);
  const details = text(body.details ?? '', 4000);

  if ([name, company, email, phone, manufacturer, model, registration, service, airportCode, otherLocation, preferredDate, details].some(value => value === null)) {
    return NextResponse.json({ error: 'One or more fields are too long or invalid. Please review the form.' }, { status: 400 });
  }
  if (!name || !email || !manufacturer || !model || !service || !airportCode) {
    return NextResponse.json({ error: 'Complete your name, email, aircraft, airport or location, and requested service.' }, { status: 400 });
  }
  if (!emailIsValid(email)) return NextResponse.json({ error: 'Enter a valid email address.' }, { status: 400 });
  if (phone && !/^[+()\d.\-\s]{7,30}$/.test(phone)) return NextResponse.json({ error: 'Enter a valid phone number or leave the field blank.' }, { status: 400 });
  if (!services.some(item => item.title === service)) return NextResponse.json({ error: 'Select a service from the GOFOR catalog.' }, { status: 400 });
  const selectedAirport = airports.find(item => item.code === airportCode);
  if (!selectedAirport && airportCode !== 'other') return NextResponse.json({ error: 'Select an airport or choose another location.' }, { status: 400 });
  if (airportCode === 'other' && !otherLocation) return NextResponse.json({ error: 'Enter the airport identifier or service location.' }, { status: 400 });
  if (preferredDate && !dateIsValid(preferredDate)) return NextResponse.json({ error: 'Enter a valid preferred date.' }, { status: 400 });

  const location = selectedAirport?.label || otherLocation!;
  const to = process.env.GOFOR_QUOTE_TO || 'Goforaircraft@gmail.com';
  const providerConfigured = process.env.GOFOR_EMAIL_PROVIDER === 'resend'
    && Boolean(process.env.RESEND_API_KEY)
    && Boolean(process.env.GOFOR_QUOTE_FROM)
    && Boolean(to);

  // No customer data is persisted or logged. Keep the current email fallback explicit.
  if (!providerConfigured) return NextResponse.json({ status: 'not-sent', delivery: 'unconfigured' });

  const idempotencyKey = request.headers.get('idempotency-key');
  if (!idempotencyKey || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(idempotencyKey)) {
    return NextResponse.json({ error: 'Refresh the form and try your request again.' }, { status: 400 });
  }

  const summary = [
    ['Name', name!], ['Company', company!], ['Email', email!], ['Phone', phone!],
    ['Aircraft manufacturer', manufacturer!], ['Aircraft model', model!], ['Registration', registration!],
    ['Requested service', service!], ['Requested airport / location', location],
    ['Preferred service date', preferredDate!], ['Additional details', details!],
  ].filter(([, value]) => value);
  const rows = summary.map(([label, value]) => `<tr><th align="left" style="padding:8px 12px;border-bottom:1px solid #ded8cd">${escapeHtml(label)}</th><td style="padding:8px 12px;border-bottom:1px solid #ded8cd">${escapeHtml(value)}</td></tr>`).join('');
  const textBody = summary.map(([label, value]) => `${label}: ${value}`).join('\n');

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'content-type': 'application/json', 'idempotency-key': idempotencyKey },
      body: JSON.stringify({
        from: process.env.GOFOR_QUOTE_FROM,
        to: [to],
        reply_to: email,
        subject: `GOFOR quote request · ${manufacturer} ${model}`.replace(/[\r\n\u0000-\u001f]/g, ' '),
        text: `A new quote request was submitted through the GOFOR website.\n\n${textBody}`,
        html: `<div style="font-family:Arial,sans-serif;color:#171717"><p>A quote request was submitted through the GOFOR website.</p><table style="border-collapse:collapse;width:100%;max-width:720px">${rows}</table></div>`,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) return NextResponse.json({ error: 'We could not confirm the request status. Retry the form or use the email option below, then contact GOFOR directly if time-sensitive.' }, { status: 502 });
    return NextResponse.json({ status: 'accepted', delivery: 'provider-accepted' });
  } catch {
    return NextResponse.json({ error: 'We could not confirm the request status. Retry the form or use the email option below, then contact GOFOR directly if time-sensitive.' }, { status: 502 });
  }
}
