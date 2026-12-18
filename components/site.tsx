'use client';
import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useState, useRef } from 'react';
import approvedCatalogData from '@/src/data/approved-gallery.json';
const approvedCatalog=approvedCatalogData as {approval:string;featured:boolean;src:string;thumbnail:string;id:string;title:string;category:string;alt:string;width?:number;height?:number}[];
import approvedVideosData from '@/src/data/approved-videos.json';
const approvedVideos=approvedVideosData as {approval:string;featured:boolean;src:string|null;poster:string;id:string;title:string;alt:string;category:string;mobileSrc?:string|null}[];
export function HeroMedia({photo,alt,video}:{photo:string;alt:string;video?:{src:string|null;mobileSrc?:string|null;poster:string;title:string;alt:string}|undefined}){const [playing,setPlaying]=useState(false),videoRef=useRef<HTMLVideoElement|null>(null);useEffect(()=>{const el=videoRef.current;if(!el)return;const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');if(reduce.matches){el.pause();return}el.muted=true;pauseOtherVideos(el);el.play().then(()=>setPlaying(true)).catch(()=>setPlaying(false));const change=()=>{if(reduce.matches){el.pause();setPlaying(false)}};reduce.addEventListener('change',change);return()=>reduce.removeEventListener('change',change)},[video?.src]);async function toggle(){const el=videoRef.current;if(!el)return;if(el.paused){try{pauseOtherVideos(el);await el.play();setPlaying(true)}catch{setPlaying(false)}}else{el.pause();setPlaying(false)}}return <>{video?.src?<><video ref={videoRef} className="hero-image" poster={video.poster} aria-label={video.alt||video.title} muted playsInline loop preload="none" onPause={()=>setPlaying(false)} onPlay={()=>setPlaying(true)}><source src={video.mobileSrc||video.src} media="(max-width: 760px)" type="video/mp4"/><source src={video.src} type="video/mp4"/></video><button type="button" className="glass hero-media-toggle" onClick={toggle} aria-label={playing?'Pause hero video':'Play hero video'}>{playing?'Pause motion':'Play motion'}</button></>:<Image className="hero-image" src={photo} alt={alt} fill priority sizes="100vw"/>}<div className="hero-shade"/></>}
function pauseOtherVideos(current:HTMLVideoElement){document.querySelectorAll('video').forEach(video=>{if(video!==current)video.pause()})}
export function Header(){const [open,setOpen]=useState(false);return <header className="header"><div className="wrap nav"><Link href="/" aria-label="GOFOR home"><Image className="brand" src="/brand/gofor-logo.png" alt="GOFOR Aircraft Detailing" width={750} height={410} priority /></Link><nav className="navlinks" aria-label="Primary navigation"><a href="/#services">Services</a><a href="/gallery">Our Work</a><a href="/about">Why GOFOR</a><a href="/#area">Service Area</a><a href="/contact">Contact</a></nav><Link className="button primary" href="/contact">Request a Quote</Link><button className="mobile-toggle" type="button" aria-label={open?"Close navigation":"Open navigation"} aria-expanded={open} aria-controls={open?"mobile-navigation":undefined} onClick={()=>setOpen(!open)}>{open?"×":"☰"}</button>{open&&<div id="mobile-navigation" className="glass mobile-navigation">{[['Services','/#services'],['Our Work','/gallery'],['Why GOFOR','/about'],['Service Area','/#area'],['Contact','/contact']].map(([a,b])=><Link key={a} href={b} onClick={()=>setOpen(false)}>{a}</Link>)}</div>}</div></header>}
export function Footer(){return <footer className="footer"><div className="wrap"><div className="grid2"><div><Image src="/brand/gofor-logo.png" alt="GOFOR" width={750} height={410} style={{width:138,height:'auto'}}/><p className="muted">Excellence in Every Detail.<br/>Aircraft Appearance Care · General & Business Aviation</p></div><div><p className="eyebrow">South Florida · By appointment</p><p><a href="tel:+13862129794">+1 (386) 212-9794</a> — Lidia Forero · English / Spanish<br/><a href="tel:+17542079444">+1 (754) 207-9444</a> — David Gómez · Spanish<br/><a href="mailto:Goforaircraft@gmail.com">Goforaircraft@gmail.com</a></p></div></div><div className="line"/><small className="muted">GOFOR provides aircraft appearance care, not maintenance or airworthiness services. © {new Date().getFullYear()} GOFOR Aircraft Detailing. · <Link href="/privacy">Privacy Notice</Link></small></div></footer>}
type GalleryItem = { id: string; title: string; categories: string[]; src: string; alt: string; kind: 'photo' | 'video'; poster?: string; mobileSrc?: string; width?: number; height?: number };

const galleryCategories = [
  ['all', 'All'], ['interior', 'Interior'], ['exterior', 'Exterior'], ['flight-deck', 'Flight Deck'],
  ['brightwork', 'Brightwork'], ['airstairs', 'Airstairs'], ['professional-equipment', 'Equipment'],
];

function publicCategory(category: string): string[] {
  const map: Record<string, string> = {
    'aircraft-interiors': 'interior', 'flight-deck-cabin': 'flight-deck', 'exterior-detailing': 'exterior',
    'brightwork-polishing': 'brightwork', 'airstair-detailing': 'airstairs',
  };
  return [map[category] || category];
}

export function Gallery({ initialCategory = 'all', showFilters = true, showThumbnails = false, includeIds }: { initialCategory?: string; showFilters?: boolean; showThumbnails?: boolean; includeIds?: string[] }) {
  const seed: GalleryItem[] = [
    { id: 'aircraft-exterior', title: 'Exterior', categories: ['exterior'], src: '/media/aircraft-exterior.webp', alt: 'Business aircraft exterior on the ramp', kind: 'photo' },
    { id: 'flight-deck', title: 'Flight deck', categories: ['flight-deck'], src: '/media/flight-deck.webp', alt: 'Aircraft flight deck and instrumentation', kind: 'photo' },
    { id: 'galley', title: 'Galley', categories: ['interior'], src: '/media/galley.webp', alt: 'Aircraft galley surfaces and finishes', kind: 'photo' },
    { id: 'brightwork-polishing', title: 'Brightwork', categories: ['brightwork'], src: '/media/brightwork-polishing.webp', alt: 'Technician polishing a metallic aircraft surface', kind: 'photo' },
    { id: 'airstair-after', title: 'Airstairs · Detail 1', categories: ['airstairs'], src: '/media/airstair-after.webp', alt: 'Close view of aircraft airstair treads and handrail', kind: 'photo', width: 1152, height: 1536 },
    { id: 'airstair-before', title: 'Airstairs · Detail 2', categories: ['airstairs'], src: '/media/airstair-before.webp', alt: 'Close view of aircraft airstair tread surfaces', kind: 'photo', width: 1152, height: 1536 },
    { id: 'passenger-cabin', title: 'Passenger cabin', categories: ['interior'], src: '/media/passenger-cabin.webp', alt: 'Aircraft passenger cabin', kind: 'photo', width: 1086, height: 1448 },
    { id: 'cabin-completed', title: 'Cabin', categories: ['interior'], src: '/media/cabin-completed.webp', alt: 'Aircraft passenger cabin with upholstered seating and center aisle', kind: 'photo', width: 740, height: 1600 },
    { id: 'floor-care', title: 'Floor care', categories: ['interior'], src: '/media/floor-care.webp', alt: 'Aircraft cabin floor care', kind: 'photo', width: 1086, height: 1448 },
    { id: 'lavatory-detail', title: 'Lavatory detail', categories: ['interior'], src: '/media/lavatory-detail.webp', alt: 'Aircraft lavatory detail', kind: 'photo', width: 740, height: 1600 },
  ];
  const importedPhotos: GalleryItem[] = approvedCatalog.filter(item => item.approval === 'approved' && item.category !== 'before-after').map(item => ({
    id: item.id, title: item.title, categories: publicCategory(item.category), src: item.src, alt: item.alt, kind: 'photo', width: item.width, height: item.height,
  }));
  const importedVideos: GalleryItem[] = approvedVideos.filter(item => item.approval === 'approved' && item.src).map(item => ({
    id: item.id, title: item.title, categories: publicCategory(item.category), src: item.src!, mobileSrc: item.mobileSrc || undefined,
    poster: item.poster, alt: item.alt, kind: 'video',
  }));
  const allItems = [...seed, ...importedPhotos, ...importedVideos];
  const items = includeIds ? allItems.filter(item => includeIds.includes(item.id)) : allItems;
  const featured = approvedCatalog.find(item => item.approval === 'approved' && item.featured);
  if (featured) {
    const featuredIndex = items.findIndex(item => item.id === featured.id);
    if (featuredIndex > 0) items.unshift(items.splice(featuredIndex, 1)[0]);
  }

  const [filter, setFilter] = useState(initialCategory);
  const [index, setIndex] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const [filtersAtEnd, setFiltersAtEnd] = useState(false);
  const filterRail = useRef<HTMLDivElement|null>(null);
  const touchStart = useRef(0);
  const visible = items.filter(item => filter === 'all' || item.categories.includes(filter));
  const current = visible.length ? visible[index % visible.length] : null;

  useEffect(() => { setFilter(initialCategory); setIndex(0); }, [initialCategory]);
  useEffect(() => { document.querySelectorAll('video').forEach(video => video.pause()); }, [index, filter, lightbox]);
  useEffect(() => {
    if (!lightbox) return;
    const key = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setLightbox(false);
      if (event.key === 'ArrowRight') setIndex(value => (value + 1) % visible.length);
      if (event.key === 'ArrowLeft') setIndex(value => (value - 1 + visible.length) % visible.length);
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [lightbox, visible.length]);

  function changeIndex(delta: number) {
    if (visible.length < 2) return;
    setIndex(value => (value + delta + visible.length) % visible.length);
  }

  const availableCategories = galleryCategories.filter(([id]) => id === 'all' || items.some(item => item.categories.includes(id)));

  return <div className="gallery-module">
    {showFilters && <div className={'gallery-filter-rail' + (filtersAtEnd ? ' at-end' : '')}>
      <div ref={filterRail} className="chips gallery-filters" role="group" aria-label="Filter gallery by category" onScroll={() => { const rail=filterRail.current; if(rail) setFiltersAtEnd(rail.scrollLeft+rail.clientWidth>=rail.scrollWidth-4); }}>
        {availableCategories.map(([id, label]) => <button key={id} type="button" className={'chip ' + (filter === id ? 'active' : '')}
          aria-pressed={filter === id} onClick={() => { setFilter(id); setIndex(0); }}>{label}</button>)}
      </div>
      {availableCategories.length>4 && <span className="gallery-filter-cue" aria-hidden="true">›</span>}
    </div>}
    {current ? <>
      <div className={'gallery-stage' + (current.width && current.height && current.height > current.width ? ' is-portrait' : '')} style={{ position: 'relative', ...(current.width && current.height && current.height > current.width ? {width:`min(100%, ${Math.max(360,Math.round(current.width/current.height*650))}px)`,marginInline:'auto'} : {}) }} onTouchStart={event => { touchStart.current = event.touches[0].clientX; }}
        onTouchEnd={event => { const delta = event.changedTouches[0].clientX - touchStart.current; if (Math.abs(delta) > 45) changeIndex(delta < 0 ? 1 : -1); }}>
        {current.kind === 'video' ? <video key={current.id} className="gallery-img" poster={current.poster} aria-label={current.alt} controls playsInline preload="none" onPlay={event => pauseOtherVideos(event.currentTarget)}>
          <source src={current.mobileSrc || current.src} media="(max-width: 760px)" type="video/mp4"/><source src={current.src} type="video/mp4"/>
        </video> : <button type="button" onClick={() => setLightbox(true)} aria-label={'Open photo: ' + current.title}
          style={{ display: 'block', width: '100%', padding: 0, border: 0, background: 'none', cursor: 'zoom-in' }}>
          <Image className="gallery-img" src={current.src} alt={current.alt} width={1600} height={1000}
            sizes="(max-width: 800px) calc(100vw - 36px), 1200px" priority={index === 0}/>
        </button>}
        <div className="glass" style={{ position: 'absolute', bottom: 18, left: 18, right: 18, padding: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>{current.title} · {String(index + 1).padStart(2, '0')} / {String(visible.length).padStart(2, '0')}</span>
          <span className="gallery-controls"><button className="chip" type="button" onClick={() => setLightbox(true)} aria-label="Open media viewer">Expand</button>
            <button className="chip" type="button" onClick={() => changeIndex(-1)} aria-label="Previous photo" disabled={visible.length < 2}>←</button>
            <button className="chip" type="button" onClick={() => changeIndex(1)} aria-label="Next photo" disabled={visible.length < 2}>→</button></span>
        </div>
      </div>
      {showThumbnails && visible.length > 1 && <div className="gallery-thumbnails" aria-label="Browse gallery images">{visible.map((item, itemIndex) => <button key={item.id} type="button" className={'gallery-thumb ' + (itemIndex === index ? 'active' : '')} aria-label={'Show ' + item.title} aria-current={itemIndex === index ? 'true' : undefined} onClick={() => setIndex(itemIndex)}><span className="gallery-thumb-image"><Image src={item.kind === 'video' ? item.poster || item.src : item.src} alt="" fill sizes="96px"/></span><span className="gallery-thumb-title">{item.title}</span></button>)}</div>}
      {lightbox && <div role="dialog" aria-modal="true" aria-label="Photo viewer" onClick={() => setLightbox(false)}
        style={{ position: 'fixed', inset: 0, zIndex: 50, background: 'rgba(0,0,0,.94)', display: 'grid', placeItems: 'center', padding: 24 }}>
        <button type="button" aria-label="Close photo viewer" className="chip" onClick={() => setLightbox(false)} style={{ position: 'absolute', right: 20, top: 20 }}>Close ×</button>
        {current.kind === 'video' ? <video poster={current.poster} aria-label={current.alt} controls autoPlay muted playsInline preload="metadata" onPlay={event => pauseOtherVideos(event.currentTarget)} style={{ maxWidth: '92vw', maxHeight: '82vh' }} onClick={event => event.stopPropagation()}>
          <source src={current.mobileSrc || current.src} media="(max-width: 760px)" type="video/mp4"/><source src={current.src} type="video/mp4"/>
        </video> : <Image src={current.src} alt={current.alt} width={1600} height={1000} sizes="92vw"
          style={{ maxWidth: '92vw', maxHeight: '82vh', width: 'auto', height: 'auto', objectFit: 'contain' }} onClick={event => event.stopPropagation()}/>}
        <div style={{ position: 'absolute', bottom: 22, display: 'flex', gap: 14 }}>
          <button type="button" className="chip" onClick={event => { event.stopPropagation(); changeIndex(-1); }} aria-label="Previous photo" disabled={visible.length < 2}>← Previous</button>
          <button type="button" className="chip" onClick={event => { event.stopPropagation(); changeIndex(1); }} aria-label="Next photo" disabled={visible.length < 2}>Next →</button>
        </div>
      </div>}
    </> : <p className="glass" role="status" style={{ padding: 24 }}>No selected imagery is available in this category.</p>}
  </div>;
}
export function BeforeAfter(){
  const [value,setValue]=useState(50);
  return <div className="before-after-frame" style={{gridTemplateColumns:`${value}fr ${100-value}fr`}}>
    <div className="before-after-panel detail-one-panel"><Image className="before-after-image" src="/media/airstair-after.webp" alt="Aircraft airstair treads with a visible handrail" fill sizes="(max-width: 800px) 50vw, 390px"/><span className="before-after-label detail-label-first glass">Detail 1</span></div>
    <div className="before-after-panel detail-two-panel"><Image className="before-after-image" src="/media/airstair-before.webp" alt="Close view of aircraft airstair tread surfaces" fill sizes="(max-width: 800px) 50vw, 390px"/><span className="before-after-label detail-label-second glass">Detail 2</span></div>
    <div className="before-after-divider" style={{left:`${value}%`}} aria-hidden="true"><span>↔</span></div>
    <input className="before-after-range" aria-label="Adjust airstair detail panel split" aria-valuetext={`First detail panel ${value}% width`} type="range" min="30" max="70" value={value} onChange={event=>setValue(+event.target.value)}/>
  </div>;
}
