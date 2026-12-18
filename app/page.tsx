import Link from 'next/link';
import Image from 'next/image';
import { Gallery, BeforeAfter, HeroMedia } from '@/components/site';
import approvedVideosData from '@/src/data/approved-videos.json';
import approvedCatalogData from '@/src/data/approved-gallery.json';

const heroVideo = (approvedVideosData as { approval: string; featured: boolean; src: string | null; poster: string; title: string; alt: string }[])
  .find(item => item.approval === 'approved' && item.featured && item.src);
const approvedCatalog = approvedCatalogData as { approval: string; featured: boolean; src: string; alt: string }[];
const featuredPhoto = approvedCatalog.find(item => item.approval === 'approved' && item.featured);

const services = [
  { slug: 'interior', title: 'Interior Cleaning & Disinfection', description: 'Cabin, flight deck and galley care with attention to aircraft materials.', image: 'passenger-cabin' },
  { slug: 'exterior', title: 'Exterior Washing & Polishing', description: 'A considered finish for the aircraft exterior and airstairs.', image: 'aircraft-exterior' },
  { slug: 'brightwork', title: 'Brightwork Polishing', description: 'Careful polishing of brightwork and leading-edge surfaces.', image: 'brightwork-polishing' },
  { slug: 'aviation', title: 'Business & General Aviation Detailing', description: 'Appearance care tailored to piston aircraft, fleets, turboprops and executive jets.', image: 'cabin-completed' },
];

export default function Home() {
  return <main>
    <section className="hero">
      <HeroMedia photo={featuredPhoto?.src || '/media/aircraft-exterior.webp'} alt={featuredPhoto?.alt || 'Business aircraft on the ramp at sunset'} video={heroVideo}/>
      <div className="wrap hero-content"><div className="hero-copy-panel">
        <p className="eyebrow">South Florida / General & Business Aviation</p>
        <h1 className="display serif">Excellence in<br/><span className="gold">Every Detail.</span></h1>
        <p className="muted">Meticulous aircraft appearance care, from the flight deck to the final polish.</p>
        <div className="hero-actions"><Link className="button primary" href="/contact">Request a Quote</Link><a className="button" href="#services">Explore Our Services</a></div>
      </div></div>
    </section>

    <section className="section standard-section"><div className="wrap standard-grid">
      <div><p className="eyebrow">Our standard</p><h2 className="subhead serif">Precision. <span className="gold">Professionalism.</span><br/>Presentation.</h2></div>
      <p className="muted">Attentive care, professional-grade equipment and carefully selected products compatible with aircraft materials and finishes. We follow applicable aircraft manufacturer guidance and respect the details that make every cabin and exterior distinct.</p>
    </div></section>

    <section id="services" className="section services-section"><div className="wrap">
      <p className="eyebrow">The services</p><h2 className="subhead serif">Care, considered from<br/>every angle.</h2>
      <div className="service-editorial-grid">{services.map((service, index) => <article className={`card service-card service-card-${index + 1}`} key={service.slug}>
        <Link href={`/services/${service.slug}`} className="service-card-image" aria-label={`View ${service.title}`}>
          <Image src={`/media/${service.image}.webp`} alt="" width={1200} height={760} sizes="(max-width: 700px) calc(100vw - 36px), (max-width: 1100px) 50vw, 58vw"/>
          <span className="service-card-number">0{index + 1}</span><span className="service-card-open" aria-hidden="true">↗</span>
        </Link>
        <div className="cardbody"><h3>{service.title}</h3><p className="muted">{service.description}</p><Link className="gold service-card-link" href={`/services/${service.slug}`}>Discover service <span aria-hidden="true">↗</span></Link></div>
      </article>)}</div>
      <p className="services-all-link"><Link href="/services" className="button">View complete services</Link></p>
    </div></section>

    <section className="section home-gallery-section"><div className="wrap">
      <div className="section-heading-row"><div><p className="eyebrow">Selected work</p><h2 className="subhead serif">A closer look at the craft.</h2></div><Link href="/gallery" className="text-link">Explore the gallery <span aria-hidden="true">↗</span></Link></div>
      <Gallery showThumbnails/>
    </div></section>

    <section className="section comparison-section"><div className="wrap comparison-layout">
      <div><p className="eyebrow">Airstair detailing</p><h2 className="subhead serif">A closer look<br/>at the details.</h2><p className="muted">Selected details from GOFOR’s aircraft airstair photography.</p><p className="comparison-hint">Adjust the divider or use the arrow keys to give each detail more room.</p></div>
      <BeforeAfter/>
    </div></section>

    <section className="section approach-section"><div className="wrap approach-grid">
      <div><p className="eyebrow">Why GOFOR</p><h2 className="subhead serif">Careful by nature.<br/><span className="gold">Exacting by choice.</span></h2></div>
      <div><p className="muted">From sensitive cabin components to exterior finishes, our approach is guided by attentive craft, professional equipment and products selected for compatibility with aircraft materials.</p><p className="muted">Serving flight schools, private owners, flying clubs, corporate flight departments, aircraft management companies and FBOs.</p><Link href="/about" className="button">More about GOFOR</Link></div>
    </div></section>

    <section id="area" className="section area-section"><div className="wrap area-grid">
      <div><p className="eyebrow">Service area</p><h2 className="subhead serif">South Florida,<br/>within reach.</h2><p className="muted">Serving general and business aviation in South Florida. Customers may request an airport or service location; access and availability are confirmed individually.</p></div>
      <div className="glass area-panel"><p className="eyebrow">Service locations</p><p className="area-title serif">South Florida</p><p className="muted">Airport access and service availability are reviewed by request.</p><Link className="button" href="/contact">Request a Quote</Link></div>
    </div></section>

    <section className="section home-contact-section"><div className="wrap home-contact-panel glass">
      <div><p className="eyebrow">Start a conversation</p><h2 className="subhead serif">Your aircraft deserves<br/>meticulous care.</h2></div>
      <div><p className="muted">Tell us about your aircraft and the service you have in mind.</p><Link className="button primary" href="/contact">Request a Quote</Link><p className="home-contact-links"><a href="tel:+13862129794">+1 (386) 212-9794</a> <span className="muted">· Lidia Forero · English / Spanish</span><span aria-hidden="true"> · </span><a href="mailto:Goforaircraft@gmail.com">Email GOFOR</a></p></div>
    </div></section>
  </main>;
}
