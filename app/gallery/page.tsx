import type { Metadata } from 'next';
import { Gallery } from '@/components/site';
import { canonicalUrl } from '@/src/lib/seo';

export const metadata: Metadata = {
  title: 'Aircraft Detailing Portfolio',
  description: 'A closer look at aircraft cabins, exterior finishes, brightwork and airstair detailing by GOFOR.',
  alternates: canonicalUrl('/gallery') ? { canonical: canonicalUrl('/gallery') } : undefined,
};

export default function GalleryPage() {
  return <main className="section gallery-page">
    <div className="wrap">
      <div className="gallery-page-intro">
        <div><p className="eyebrow">Portfolio</p><h1 className="display serif">Work, in its <span className="gold">finest light.</span></h1></div>
        <p className="muted">A closer look at cabin care, aircraft finishes and airstair detailing.</p>
      </div>
      <Gallery showThumbnails/>
    </div>
  </main>;
}
