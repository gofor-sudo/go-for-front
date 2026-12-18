import Link from 'next/link';
import Image from 'next/image';
import { services } from '@/src/data/services';
import type { Metadata } from 'next';
import { canonicalUrl } from '@/src/lib/seo';

export const metadata: Metadata = {
  title: 'Aircraft Detailing Services',
  description: 'Explore GOFOR aircraft interior, exterior, brightwork, and general aviation appearance care services in South Florida.',
  alternates: canonicalUrl('/services') ? { canonical: canonicalUrl('/services') } : undefined,
};

export default function Services() {
  return <main className="section" style={{paddingTop:160}}><div className="wrap"><p className="eyebrow">GOFOR services</p><h1 className="display serif">A considered finish<br/><span className="gold">for every aircraft.</span></h1><p className="muted">Four core services. Attentive care informed by aircraft materials and operator needs.</p><div className="grid2" style={{marginTop:50}}>{services.map(service=><Link className="card" href={'/services/'+service.slug} key={service.slug}><Image src={'/media/'+service.image+'.webp'} alt={service.title} width={900} height={550}/><div className="cardbody"><h2 className="serif">{service.title}</h2><p className="muted">{service.description}</p><span className="gold">Explore service ↗</span></div></Link>)}</div></div></main>
}
