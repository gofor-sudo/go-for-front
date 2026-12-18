import type { MetadataRoute } from 'next';

function siteOrigin() {
  const value = process.env.SITE_URL;
  if (!value) return null;
  try {
    const url = new URL(value);
    return ['https:', 'http:'].includes(url.protocol) ? url.origin : null;
  } catch {
    return null;
  }
}

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = siteOrigin();
  if (!origin) return [];

  return [
    ['', 1], ['/services', 0.8], ['/services/interior', 0.7], ['/services/exterior', 0.7],
    ['/services/brightwork', 0.7], ['/services/aviation', 0.7], ['/gallery', 0.8],
    ['/about', 0.6], ['/contact', 0.8], ['/privacy', 0.3],
  ].map(([route, priority]) => ({
    url: new URL(String(route), `${origin}/`).toString(),
    changeFrequency: route === '' ? 'monthly' as const : 'yearly' as const,
    priority: Number(priority),
  }));
}
