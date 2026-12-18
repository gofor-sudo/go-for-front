# GOFOR release readiness

**Assessment date:** December 15, 2026  
**Release Candidate status:** **BLOCKED for a controlled public launch.** The application builds and the production-mode Chromium suite passes. Online quote delivery, canonical-domain SEO, and human media/privacy approvals are not configured. The existing mail-draft fallback remains available.

## Launch gates

| Gate | Status | Evidence / required action |
| --- | --- | --- |
| Production build and TypeScript | PASS | `npm run build` and `npm run lint` passed. The configured `lint` script is TypeScript (`tsc --noEmit`); there is no separate ESLint script. |
| Production browser suite | PASS | `npx playwright test`: 14/14 tests passed on local Chromium against `next start`; screenshots are under `artifacts/visual-qa/`. |
| Core route and responsive behavior | PASS | Homepage at 1920×1080, 1440×900, 768×1024 and 390×844; all service routes, gallery, about, quote and privacy notice at desktop/mobile. No horizontal overflow, broken images or browser console/page errors were observed in the covered checks. |
| Quote validation and fallback | PASS | Server validation, catalog-bound services and airport options, honeypot, duplicate-submit UI guard, retry key reuse, and explicit unsent email-draft fallback tested. No customer data is persisted or application-logged. |
| Online quote delivery | BLOCKED | No Resend key or verified sender is configured. API returns `delivery: unconfigured`; customer receives a prefilled `mailto:` draft. Enable only after business approval and sender-domain verification. |
| Distributed abuse protection | BLOCKED for multi-instance hosting | Current limiter is bounded in-memory state: five submissions per normalized client IP per 15 minutes per process. Use a platform/edge rate limit for a multi-instance deployment and ensure the trusted proxy overwrites `x-real-ip`. |
| Media publication | BLOCKED pending human review | Current catalog: 49 photographs pending, 14 videos pending, 0 approved and 0 published from the imported catalog. Tests confirm draft derivatives/posters return 404 and the photographic hero remains active. Review rights, registrations, identifiable people and sensitive cockpit information before any approval. |
| Canonical domain, indexing and sitemap | BLOCKED | No production `SITE_URL` is configured. Safe behavior is `noindex`, `robots.txt` disallows crawling and the sitemap has no URLs. Set the canonical HTTPS origin at build time and verify generated metadata, robots and sitemap before launch. |
| Privacy notice approval | BLOCKED pending GOFOR review | `/privacy` documents current quote handling and conditional provider processing; GOFOR must review/approve the notice and confirm its business/privacy language before launch. |
| Business contact and service area | PASS, verify before launch | Public contact details match the supplied GOFOR materials. Copy describes South Florida and says airport access/availability is reviewed individually. MIA, FXE and OPF choices are request locations only, not promises of access. |
| Accessibility conformance | NOT VERIFIED | Manual screenshot review and automated checks cover labels, focus-visible styles, reduced-motion CSS, menu state, basic keyboard gallery controls and mobile overflow. No formal WCAG/axe audit has been run. |
| Production security headers | PASS with hardening note | Production responses include CSP, HSTS, `nosniff`, frame denial, referrer policy, permissions policy, COOP and CORP; `X-Powered-By` is disabled. CSP currently allows inline Next scripts/styles for compatibility; nonce-based CSP is a future hardening option. |
| Dependency vulnerability scan | PASS (current installed production tree) | `npm audit --omit=dev`: 0 reported vulnerabilities. `package.json` uses `latest` version ranges; preserve and deploy with the lockfile (`npm ci`) and consider pinning direct dependency ranges for maintenance clarity. |
| Field Core Web Vitals | NOT VERIFIED | Local production-browser timing is recorded in `artifacts/visual-qa/production-performance.json`; this is a single local run, not representative field LCP/INP/CLS data. Measure after a real domain and hosting are configured. |

## Verified capabilities

- Next.js App Router pages for home, services, four service details, gallery, about, quote and privacy.
- Responsive navigation, filters, gallery viewer, keyboard handling, touch swipe and genuine seed before/after comparison.
- Approved imported media is sourced only from the approved manifests; empty approved manifests keep all 49/14 imported assets out of public catalog routes.
- Quote endpoint validates request shape and field lengths, email syntax, date, service membership and airport/location membership; it rejects cross-origin requests and oversized bodies.
- Resend credentials remain server-side. Provider API success is reported as **accepted for processing**, not delivered to an inbox. Unchanged retries reuse a UUID `Idempotency-Key`; Resend documents that idempotency keys are retained for 24 hours, so retries beyond that window may not deduplicate.
- Escaped HTML and plain-text quote summaries; provider errors/timeouts return a generic recovery response without customer content in logs.
- Production metadata uses English (US), route-specific titles/descriptions, Open Graph/Twitter metadata and a site title/description. Route-specific canonical URLs are generated only when `SITE_URL` is present. When `SITE_URL` is absent it deliberately disables indexing.
- User-facing airport choices are MIA (Miami International Airport), FXE (Fort Lauderdale Executive Airport), and OPF (Miami-Opa Locka Executive Airport), based on the reviewed FAA references in the README. A customer selection does not imply airport authorization or confirmed service availability.

## Quote delivery and configuration

The live provider is **not configured** and no real email was sent during this audit. Required server environment variables when GOFOR authorizes delivery:

- `GOFOR_EMAIL_PROVIDER=resend`
- `RESEND_API_KEY` (server-only, never `NEXT_PUBLIC_*`)
- `GOFOR_QUOTE_FROM` (sender verified with Resend)
- `GOFOR_QUOTE_TO` (optional; defaults to the published business inbox)
- `SITE_URL` (canonical HTTPS origin, present during build for metadata, robots and sitemap)

Provider acceptance does not establish delivery, inbox placement or reading. Resend idempotency limits duplicate sends for repeated keys during its documented 24-hour retention window. The process-local rate limiter is useful as a basic guard but does not coordinate across replicas/restarts. At production, use a trusted proxy-provided client address and configure distributed edge/platform rate limiting. Do not treat arbitrary `x-forwarded-for` as authoritative.

## Media review status

| Imported media | Pending human review | Approved | Published |
| --- | ---: | ---: | ---: |
| Photographs | 49 | 0 | 0 |
| Videos | 14 | 0 | 0 |

No imported photo/video was automatically approved or published. Keep the existing photographic homepage hero until an appropriate video is explicitly approved, rights/privacy checks pass, and its optimized output is validated. The existing corporate-portfolio seed imagery, including the authentic airstair comparison, remains part of the already-public site; the counts above refer to the imported catalog.

## Security findings and remaining blockers

**Corrected during this audit:** quote success copy no longer claims inbox delivery; Resend idempotency is sent and reused for unchanged retries; provider timeout/error messaging acknowledges uncertain status; the process-local limiter has a hard key cap; generic forwarded IP headers are no longer trusted; security response headers are configured; unverified airport codes were removed from homepage copy; quote inputs fit the mobile card; mobile menu has stateful accessible labels; a linked privacy notice is present.

**Before launch:**

1. Choose/configure the production host, TLS/custom domain and canonical `SITE_URL`; build with that environment and verify canonical/Open Graph URLs, `robots.txt` and `sitemap.xml` on the real origin.
2. Decide whether to operate with the clearly disclosed email-draft fallback or authorize Resend delivery. If enabled, verify sender DNS/domain, set secrets only in server environment and conduct a separately authorized end-to-end delivery check.
3. Configure edge/platform rate limiting and confirm trusted proxy IP normalization for production topology.
4. Have GOFOR approve the privacy notice, public contacts, service-area language and any airport/location additions.
5. Complete per-asset human rights/privacy/content checks before approval or publication; preserve the unpublished state until that review is complete.
6. Add an approved 1200×630 social preview image if desired; current Open Graph image is the official logo.
7. Confirm repository release inputs include the package lockfile and ignored original/source media stay excluded. Deploy with `npm ci`; do not deploy `assets/source/` or draft private catalog output.

## Hosting profile

Use a maintained Node.js hosting platform compatible with the installed Next.js 16 production server, with HTTPS, a stable canonical hostname, server-only environment variables, build-time `SITE_URL`, image optimization/CDN support, a proxy that overwrites the trusted client-IP header, and an edge/WAF rate limit on `POST /api/quote`. Keep the local media review server bound to loopback and out of production. Ensure originals and `assets/processed/` are excluded from deployment artifacts unless a private review environment specifically needs them.

No hosting provider, external service, paid feature, credential, DNS record, media approval or deployment was created or activated for this assessment.

## Verification evidence

- `npm run lint` — passed; script runs TypeScript validation.
- `npm run build` — passed on Next.js 16.5.2; static route list includes `/privacy`, `/robots.txt`, `/sitemap.xml` and all four service details.
- `npx playwright test` — passed 14/14 on local production-mode Chromium. The email provider is mocked for the configured-path test; no external email request was made.
- `npm audit --omit=dev` — 0 reported vulnerabilities in the installed production dependency tree.
- Visual captures: `artifacts/visual-qa/home-desktop-1920.png`, `home-desktop-1440.png`, `home-tablet-768.png`, `home-mobile-390.png`, `services-desktop.png`, service-specific desktop/mobile captures, `gallery-desktop.png`, `gallery-mobile.png`, `about-desktop.png`, `about-mobile.png`, `quote-desktop.png`, `quote-mobile.png`, `privacy-desktop.png`, `privacy-mobile.png`.
- Local timing sample: `artifacts/visual-qa/production-performance.json` (navigation response start 7 ms, DOMContentLoaded 78 ms, load 147 ms, observed LCP entry 92 ms, hero served through Next image optimizer). These localhost figures are not field Core Web Vitals and should not be extrapolated to customers.
