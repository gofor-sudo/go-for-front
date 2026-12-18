import Link from 'next/link';
import type { Metadata } from 'next';
import { canonicalUrl } from '@/src/lib/seo';

export const metadata: Metadata = {
  title: 'About GOFOR Aircraft Detailing',
  description: 'Learn about GOFOR Aircraft Detailing and its approach to general and business aviation appearance care in South Florida.',
  alternates: canonicalUrl('/about') ? { canonical: canonicalUrl('/about') } : undefined,
};

const standards = [
  { number: '01', title: 'Precision', detail: 'Attention to the materials, surfaces and finishes found throughout the aircraft.' },
  { number: '02', title: 'Professionalism', detail: 'Professional-grade equipment and carefully selected products compatible with aircraft materials.' },
  { number: '03', title: 'Presentation', detail: 'Respect for the details that make every cabin and exterior distinct.' },
];

export default function About() {
  return <main className="section about-page">
    <div className="wrap">
      <header className="about-intro">
        <p className="eyebrow">The GOFOR approach</p>
        <h1 className="display serif">Care for the craft.<br/><span className="gold">Respect for the aircraft.</span></h1>
        <div className="about-intro-copy">
          <p className="muted">GOFOR Aircraft Detailing provides aircraft appearance care for general and business aviation in South Florida. Our work is grounded in precision, professionalism and presentation.</p>
          <p className="muted">We bring attentive care, professional-grade equipment and carefully selected products compatible with aircraft materials and finishes, following applicable manufacturer guidance.</p>
          <Link className="button primary" href="/contact">Talk with GOFOR</Link>
        </div>
      </header>
      <section className="about-standards" aria-label="GOFOR standards">
        {standards.map(item => <article className="about-standard" key={item.number}><span className="about-standard-number">{item.number}</span><h2 className="serif">{item.title}</h2><p className="muted">{item.detail}</p></article>)}
      </section>
      <section className="about-clients"><div><p className="eyebrow">Who we serve</p><h2 className="subhead serif">Aviation, across<br/>the operation.</h2></div><div className="about-client-list">{['Flight schools','Private owners','Flying clubs','Corporate flight departments','Aircraft management companies','FBOs'].map(client=><p key={client}>{client}</p>)}</div></section>
    </div>
  </main>;
}
