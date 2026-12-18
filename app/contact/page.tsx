import type { Metadata } from 'next';
import { canonicalUrl } from '@/src/lib/seo';
import { QuoteForm } from '@/components/quote-form';

export const metadata: Metadata = { title: 'Request an Aircraft Detailing Quote', description: 'Tell GOFOR about your aircraft, requested service and preferred South Florida location.', alternates: canonicalUrl('/contact') ? { canonical: canonicalUrl('/contact') } : undefined };

export default function Contact() {
  return <main className="section quote-page" style={{paddingTop:160}}><div className="wrap quote-layout">
    <section className="quote-copy"><p className="eyebrow">Request a Quote</p><h1 className="display serif">Let’s talk about<br/><span className="gold">your aircraft.</span></h1><p className="muted">Share a few details about your aircraft, requested service, and preferred location. GOFOR will review your inquiry and follow up.</p><div className="line"/><p className="eyebrow">Contact GOFOR directly</p><p className="quote-contact"><a href="tel:+13862129794">(386) 212-9794</a><br/><a href="tel:+17542079444">(754) 207-9444</a><br/><a href="mailto:Goforaircraft@gmail.com">Goforaircraft@gmail.com</a></p><small className="field-note">English and Spanish phone contacts are available.</small></section>
    <QuoteForm />
  </div></main>;
}
