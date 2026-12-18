import type { Metadata } from 'next';
import { canonicalUrl } from '@/src/lib/seo';

export const metadata: Metadata = { title: 'Privacy Notice', description: 'How GOFOR Aircraft Detailing handles quote requests and website information.', alternates: canonicalUrl('/privacy') ? { canonical: canonicalUrl('/privacy') } : undefined };

export default function Privacy() {
  return <main className="section" style={{paddingTop:160}}><article className="wrap privacy-copy">
    <p className="eyebrow">GOFOR Aircraft Detailing</p>
    <h1 className="display serif">Privacy <span className="gold">Notice.</span></h1>
    <p className="muted">This notice describes the current quote form and website behavior. GOFOR should review and approve it before launch.</p>
    <h2 className="subhead serif">Quote requests</h2>
    <p className="muted">If you submit the website form, GOFOR receives the contact, aircraft, requested service, location, and other details you provide so it can respond to your inquiry. The website does not write quote submissions to a database or application logs. A network address is used transiently in application memory for a 15-minute rate-limit window; expired entries are purged on a later quote request or when the process exits.</p>
    <p className="muted">Until server-side email delivery is configured, the form tells you that the request was not emailed and offers an email draft that you choose whether to open and send. If GOFOR later enables Resend delivery, the form data will be sent to Resend to transmit the request to GOFOR; Resend will process it under its own <a href="https://resend.com/legal/privacy-policy" rel="noreferrer">privacy notice</a>. Provider acceptance does not guarantee inbox delivery.</p>
    <h2 className="subhead serif">Contact</h2>
    <p className="muted">For questions about a quote request or this notice, contact GOFOR at <a href="mailto:Goforaircraft@gmail.com">Goforaircraft@gmail.com</a>, call <a href="tel:+13862129794">+1 (386) 212-9794</a> (Lidia Forero, English / Spanish), or call <a href="tel:+17542079444">+1 (754) 207-9444</a> (David Gómez, Spanish).</p>
  </article></main>;
}
