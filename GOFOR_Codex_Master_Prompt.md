# GOFOR Aircraft Detailing | Codex Master Prompt (Phase 1)

## Your role
Act as a senior creative director, luxury-brand UX/UI designer, senior React/Next.js engineer, accessibility specialist, and performance-focused frontend architect. Your mission is to DESIGN AND BUILD a working production-quality website for GOFOR Aircraft Detailing, a South Florida company providing aircraft appearance care for general and business aviation.

This is a coding/implementation task, not a strategy-only exercise. Inspect the existing repository first. If it is empty, initialize a clean Next.js project. Implement working pages, components, content, styles, and image gallery; run tests and a production build; report anything that remains unconfigured. Do not stop with a plan, generic landing-page boilerplate, or screenshots of an unimplemented concept.

## 1. Brand source of truth
The user provided `GOFOR_Corporate_Portfolio.pdf` (11 pages). Use it as the brand/content reference if available in the repository. The optional `GOFOR_Web_Starter_Assets.zip` contains selected photographs extracted from that PDF, a black-background GOFOR logo, and `src/data/gallery-seed.json`. The complete 1.5 GB photo catalog will be provided later; do not block on it.

Verified company details from the PDF:
- Name: GOFOR Aircraft Detailing.
- Tagline: **Excellence in Every Detail.**
- Descriptor: Aircraft Appearance Care / General & Business Aviation.
- Market: South Florida, United States.
- Customer groups: flight schools, private owners, flying clubs, corporate flight departments, aircraft management companies, and FBOs.
- Scope: light piston aircraft, flight training fleets, turboprops, and executive jets.
- Values: **Precision / Professionalism / Presentation.**
- Process positioning: attentive care, professional-grade equipment and carefully selected products compatible with aircraft materials/finishes, following applicable aircraft manufacturer guidance.
- Main services exactly grounded in the portfolio: **Interior Cleaning & Disinfection**, **Exterior Washing & Polishing**, **Brightwork Polishing**, and **Business & General Aviation Detailing**.
- Supporting content and photo categories shown in the portfolio: Passenger Cabin & Flight Deck; Galley Surfaces & Finishes; Exterior & Airstair Detailing; Professional Equipment & Interior Floor Care; Brightwork & Leading Edge Polishing; Finishing Touch.
- Public contact details: English phone **(386) 212-9794**; Spanish phone **(754) 207-9444**; email **Goforaircraft@gmail.com**.
- Service-area airport codes printed in the portfolio: **SUA / DJT / LNA / BCT / FXL / FLL / OPF / MIA**. Preserve these as draft content; flag for final verification before publication rather than silently altering any code.

Treat the PDF as brand evidence, not as an exact layout to reproduce. Its black-and-gold identity and imagery are the foundation; its document-like composition is NOT the web design direction. Avoid unsupported claims about FAA certification, insurance, aircraft safety compliance, specific manufacturer approval, 24/7 availability, customer counts, reviews, prices, or geographic coverage. No fabricated logos, reviews, metrics, or testimonials.

## 2. Creative direction: 'GOFOR AVIATION NOIR'
Design a premium editorial aviation experience with **Liquid Glass-inspired UI**. The emotional result should evoke a bespoke private aviation brand: quiet luxury, engineering precision, immaculate finish, cinematic photography, and trust.

Aesthetic keywords:
- Aviation Noir; quiet luxury; deep black; brushed champagne gold; precise typography; generous whitespace; polished photography; tasteful translucency.
- Apple-inspired craft and materiality, NOT an Apple clone.
- Premium South Florida business aviation, NOT generic housekeeping or automotive car-wash templates.

Suggested starting palette (visually inferred from PDF, not official corporate HEX values):
- `#090A0B` -- deep onyx background.
- `#1A1D20` -- charcoal / graphite surfaces.
- `#C6A052` -- muted metallic GOFOR gold accent.
- `#EAD3A0` -- champagne highlight.
- `#F5F3EF` -- warm ivory text/background.
- Use subtle overlays and gradients rather than loud yellow, glossy fake-gold gradients, or neon glow.

Typography: modern premium sans-serif for navigation/body (e.g., Manrope or Geist), confident editorial-size headings. Consider ONE restrained serif display accent if it improves the composition. Keep mobile text legible. Use the official logo asset when available; do not redraw the brand from generic fonts and do not make aircraft silhouettes the primary corporate logo.

Liquid Glass requirements:
- Implement selective frosted/translucent nav, image caption panels, gallery controls, and quote CTA overlays using layered backgrounds, realistic blur, fine translucent borders, subtle specular highlights, and restrained reflections.
- Glass elements must remain readable over photographs. Provide fallback styles for unsupported blur and honor `prefers-reduced-motion`.
- Avoid making every section a translucent card. Use glass to frame exceptional photography, not to hide it.
- Use consistent corners, spacing, hover states, scroll transitions, and polished microinteractions. No distracting mouse followers, excessive parallax, or long unskippable animations.

## 3. Information architecture
Build an effective premium marketing site; keep the layout responsive, accessible, and SEO-friendly.

### Home `/`
1. Transparent/sticky nav with logo and links: Services, Our Work, Why GOFOR, Service Area, Contact. Persistent **Request a Quote** CTA.
2. Immersive photo-led hero. If assets exist, select the strongest authentic aircraft/cabin photograph and apply a readable dark gradient.
   - Eyebrow: `SOUTH FLORIDA / GENERAL & BUSINESS AVIATION`
   - H1: `Excellence in Every Detail.`
   - Supporting copy suggestion: `Meticulous aircraft appearance care, from the flight deck to the final polish.`
   - CTA 1: `Request a Quote`; CTA 2: `Explore Our Services`.
   - Small tasteful visual indicator for scroll, if useful.
3. Brand promise with `Precision / Professionalism / Presentation` and credible aircraft-material care copy.
4. Four service features with excellent images, short benefit-oriented descriptions, and route to detailed services.
5. Featured-work immersive photographic carousel. The photos are the star. Show rich controls with thumbnails, next/previous, drag/swipe, pause, alt descriptions, keyboard navigation, and a counter. Provide photo filters (All, Interior, Exterior, Flight Deck, Brightwork, Airstairs) based on real metadata.
6. A small authentic before/after interactive slider ONLY for paired images. The source PDF has an airstair before/after pair (page 3). Label it accurately; do not create fictional comparisons.
7. Why GOFOR: material-aware care, attention to sensitive components, consistent presentation across aircraft types. Only source-supported claims.
8. Service area: South Florida, customer types, source airport codes, with note to verify codes before launch.
9. High-conversion CTA: `Your aircraft deserves meticulous care.` plus a visible contact method.
10. Elegant footer with logo, navigation, contact, service area, and a concise disclaimer that GOFOR provides appearance care, not maintenance or airworthiness services if such clarification fits the content.

### Services `/services` and detail pages `/services/[slug]`
- Beautiful photo-first cards, clear service summaries, included treatment areas where supported, editorial large imagery, and a quote CTA.
- Exact primary service categories:
  1. `Interior Cleaning & Disinfection`
  2. `Exterior Washing & Polishing`
  3. `Brightwork Polishing`
  4. `Business & General Aviation Detailing`
- Subtopics can be represented as photo categories (passenger cabin, galley, flight deck, airstairs, interior floor care, leading edges, finishing). Avoid marketing them as standalone commercially offered packages until confirmed.
- Link services and galleries with structured data models; no copy-pasted hardcoded cards.

### Portfolio `/our-work` (or `/gallery`)
- Cinematic photo catalog with category filters, horizontal featured carousel, responsive masonry-like gallery if appropriate, and an accessible fullscreen lightbox.
- Data-driven images, alt text, photo captions, and grouping. Make it simple to add thousands of images later without code changes to each component.
- Use approved real photography rather than generic airplane stock when starter assets are available.

### About `/about`
- Brand story anchored in the PDF. Do not invent the founding year, team count, credentials, or biographies.
- Highlight craft, care, equipment, and commitment to materials and operator requirements.

### Contact `/contact` or `/request-quote`
- A premium, short quote form with: full name, email, phone (optional), aircraft type, airport/location, requested service(s), preferred date (optional), details (optional), consent/notice as appropriate.
- Client-side and server-side validation, accessible labels, anti-spam/honeypot, no raw personal data in analytics or console.
- Use a proper server-side delivery integration ONLY when environment credentials are configured. Without credentials, offer a transparent `Open Email to Request a Quote` fallback with a prefilled draft and visible phone/email options. Never show a fake `Your quote was sent` message.
- Enable click-to-call links for both published phone numbers and a mailto link for the published email.

## 4. Photo strategy for the 1.5 GB catalog
Do NOT put the 1.5 GB source catalog in `/public`, ship the originals to browsers, or commit them to Git.

Implement an extendable photo pipeline:
1. `assets/source/` (gitignored) for raw local imports when the full catalog arrives.
2. A documented `scripts/prepare-media` workflow using `sharp` or an equivalent maintained tool to generate optimized web-ready responsive variants, thumbnail previews, and a JSON media manifest. No destructive edits to the originals.
3. Capture `id`, `src`, `thumbnail`, `width`, `height`, `alt`, `category`, `title`, `sortOrder`, `beforeAfterGroup` (optional), and approval/publish status. Strip private EXIF metadata from public derivative files.
4. Use `next/image`, sizes, responsive formats, image priority ONLY for LCP/hero, lazy loading for below-fold media, and virtualized/paginated loading when the catalog grows. Avoid loading all photos in one client bundle.
5. Keep gallery storage abstract so local optimized assets can later migrate to object storage / CDN without rewriting UI. Do not provision paid storage/services without approval.
6. If `GOFOR_Web_Starter_Assets.zip` is provided, unpack its `public/` and `src/data/` contents as demo seed assets. Preserve `gallery-seed.json` attribution/source-page metadata. If absent, create clearly marked temporary visual placeholders and still implement functional carousels and layout.
7. Review photos for publishing rights and sensitive elements: identifiable people, aircraft tail registrations, operator identifiers, cockpit information, and third-party trademarks. Do not invent before/after comparisons or AI-generated 'real GOFOR work' photos.

## 5. Stack and architecture
- Next.js current stable release, App Router, React, TypeScript, Tailwind CSS (current compatible stable release).
- Default to Server Components; Client Components only for interactive sections, forms, carousel, or necessary animation.
- Modular components, centralized CSS design tokens, consistent responsive breakpoints, semantic HTML, typed content models and predictable routing.
- `next/image` for photo rendering. Consider Embla Carousel for touch-friendly interactions and Motion for React only when it materially improves storytelling. Avoid dependency bloat.
- Follow current official Next.js conventions rather than pinning unverified versions.
- Accessible modal/lightbox behavior: focus management, Escape to close, proper button labels, keyboard access, visible focus state, touch controls.
- SEO: meaningful meta titles/descriptions, Open Graph/social preview (using approved assets), sitemap, robots, location-aware metadata targeting South Florida without keyword spam; structured data only when truthful.
- Build for WCAG 2.2 AA, responsive from small mobile devices to large desktop. Honor reduced-motion preferences and preserve adequate color contrast over glass and photography.
- Target strong Core Web Vitals and test with Lighthouse; report actual measurements rather than claiming scores you did not measure.
- English (US) is the default language. Organize copy for future Spanish localization; optionally add a Spanish switch only if all visible copy and routes work, not as a decorative dead control.
- Security and privacy: validate input server-side, never expose API keys client-side, avoid remote photo URLs from uncontrolled hosts, do not deploy analytics/trackers without approval.

## 6. Desired visual quality
This must NOT look like a generic Tailwind landing page or a startup dashboard. Use an exceptional above-the-fold composition, carefully cropped photography, editorial hierarchy, meaningful white space, sophisticated section transitions, quality imagery, and refined buttons/icons. The site should look convincing to a demanding US private-aviation operator in its first five seconds.

Avoid:
- Generic blue gradients, excessive blobs/glows, 3D spinning airplanes, emojis as icons, loud gold everywhere, repeated identical cards, random stock imagery, fake testimonials, giant walls of text, nonfunctional CTAs.

## 7. Git, execution and acceptance criteria
- Inspect the existing repository and protect unrelated work. If Git is already in use, create a working branch such as `feat/gofor-premium-web` before making modifications when appropriate. Do NOT push, merge, deploy, create paid resources, or publish externally without explicit approval.
- Execute the implementation in the current workspace. Provide a short initial design plan, then write actual code immediately.
- Create/update a readable README covering install, dev, build, media import, environment variables, quote form behavior, and how to add new services/images.
- `npm run build` must pass; run lint and any tests that are available. Fix broken links, imports, TypeScript errors, missing images, and console errors.
- If browser preview is available, inspect desktop and mobile screenshots and refine spacing, readability, gallery interactions, and visual hierarchy.
- Confirm the home, services, gallery, about, and contact flows work with keyboard and pointer controls.
- In the final response report: implemented routes, component overview, demo asset usage, tests run and their exact results, how to run it locally, remaining approvals/configuration, and the next step to ingest the 1.5 GB catalog.

## 8. Delivery order
1. Establish design tokens, typography, navigation, and cinematic homepage.
2. Build data-driven services, portfolio carousel, gallery and before/after interaction.
3. Build quote/contact experience and detailed content routes.
4. Implement accessibility, responsive behavior, SEO, performance and media-import workflow.
5. Verify via build/tests and visual review.

Do not overengineer a CMS or backend for phase 1. Prioritize a complete, polished, usable front end with a future-proof photo pipeline.
