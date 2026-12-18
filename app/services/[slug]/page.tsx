import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Gallery } from '@/components/site';
import { canonicalUrl } from '@/src/lib/seo';

type ServiceDetail = {
  title: string;
  description: string;
  image: string;
  alt: string;
  imagePosition: string;
  relatedTitle?: string;
  relatedIds?: string[];
};

const details: Record<string, ServiceDetail> = {
  interior: {
    title: 'Interior Cleaning & Disinfection',
    description: 'Passenger cabin, flight deck and galley care with attention to surfaces, components and finishes.',
    image: 'passenger-cabin',
    alt: 'Aircraft cabin seating and flight deck',
    imagePosition: 'center 58%',
    relatedTitle: 'Cabin details',
    relatedIds: ['cabin-completed', 'floor-care', 'lavatory-detail'],
  },
  exterior: {
    title: 'Exterior Washing & Polishing',
    description: 'Exterior washing and polishing with focused care for airstairs and the overall presentation.',
    image: 'aircraft-exterior',
    alt: 'Business aircraft on the ramp at sunset',
    imagePosition: 'center 54%',
    relatedTitle: 'Airstair detailing',
    relatedIds: ['airstair-before', 'airstair-after'],
  },
  brightwork: {
    title: 'Brightwork Polishing',
    description: 'Attentive polishing for brightwork and leading edges, guided by the aircraft finish and materials.',
    image: 'brightwork-polishing',
    alt: 'Detailing technician polishing a metallic aircraft surface',
    imagePosition: 'center 50%',
  },
  aviation: {
    title: 'Business & General Aviation Detailing',
    description: 'Appearance care for light piston aircraft, flight training fleets, turboprops and executive jets.',
    image: 'cabin-completed',
    alt: 'Aircraft passenger cabin with finished seating and aisle',
    imagePosition: 'center 70%',
    relatedTitle: 'Cabin and flight deck',
    relatedIds: ['passenger-cabin', 'flight-deck'],
  },
};

export function generateStaticParams() {
  return Object.keys(details).map(slug => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const service = details[slug];
  if (!service) return { title: 'Service Not Found' };
  return {
    title: service.title,
    description: service.description,
    alternates: canonicalUrl(`/services/${slug}`) ? { canonical: canonicalUrl(`/services/${slug}`) } : undefined,
  };
}

export default async function Service({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const service = details[slug];
  if (!service) return notFound();

  return <main className="section service-detail-page">
    <div className="wrap">
      <section className="service-intro">
        <div className="service-copy">
          <p className="eyebrow">GOFOR / Services</p>
          <h1 className="display serif">{service.title}</h1>
          <p className="muted service-description">{service.description}</p>
          <Link href="/contact" className="button primary">Request a Quote</Link>
        </div>
        <figure className="service-lead-frame" style={{ '--service-focus': service.imagePosition } as React.CSSProperties}>
          <Image src={`/media/${service.image}.webp`} alt={service.alt} fill priority sizes="(max-width: 800px) calc(100vw - 36px), 60vw" className="service-lead-image"/>
          <figcaption className="glass service-image-caption">{service.title}</figcaption>
        </figure>
      </section>

      {service.relatedIds?.length ? <section className="service-related" aria-labelledby="service-related-title">
        <div className="service-related-heading"><p className="eyebrow">Selected details</p><h2 id="service-related-title" className="subhead serif">{service.relatedTitle}</h2></div>
        <Gallery initialCategory="all" showFilters={false} showThumbnails includeIds={service.relatedIds}/>
      </section> : null}

      <div className="service-page-actions"><Link href="/services" className="button">All Services</Link><Link href="/contact" className="button primary">Request a Quote</Link></div>
    </div>
  </main>;
}
