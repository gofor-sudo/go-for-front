import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const siteUrl = process.env.SITE_URL;
  let sitemap: string | undefined;
  try {
    if (siteUrl) {
      const url = new URL(siteUrl);
      if (url.protocol === 'https:' || url.protocol === 'http:') sitemap = new URL('/sitemap.xml', url).toString();
    }
  } catch {
    sitemap = undefined;
  }

  return {
    rules: { userAgent: '*', allow: sitemap ? '/' : undefined, disallow: sitemap ? ['/api/'] : '/' },
    ...(sitemap ? { sitemap } : {}),
  };
}
