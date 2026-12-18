import type { Metadata } from 'next';
import './globals.css';
import { Header, Footer } from '@/components/site';
import { canonicalUrl } from '@/src/lib/seo';

function getSiteUrl() {
  const value = process.env.SITE_URL;
  if (!value) return undefined;
  try {
    const url = new URL(value);
    return ['https:', 'http:'].includes(url.protocol) ? url : undefined;
  } catch {
    return undefined;
  }
}

const siteUrl = getSiteUrl();
const title = 'GOFOR Aircraft Detailing | Excellence in Every Detail';
const description = 'Meticulous aircraft appearance care for general and business aviation in South Florida.';

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: { default: title, template: '%s | GOFOR Aircraft Detailing' },
  description,
  alternates: siteUrl ? { canonical: canonicalUrl('/') } : undefined,
  applicationName: 'GOFOR Aircraft Detailing',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    siteName: 'GOFOR Aircraft Detailing',
    title,
    description,
    ...(siteUrl ? { url: siteUrl, images: [{ url: new URL('/brand/gofor-logo.png', siteUrl), width: 500, height: 140, alt: 'GOFOR Aircraft Detailing' }] } : {}),
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
    ...(siteUrl ? { images: [new URL('/brand/gofor-logo.png', siteUrl)] } : {}),
  },
  robots: siteUrl ? { index: true, follow: true } : { index: false, follow: false },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en" data-scroll-behavior="smooth"><body><Header />{children}<Footer /></body></html>; }
