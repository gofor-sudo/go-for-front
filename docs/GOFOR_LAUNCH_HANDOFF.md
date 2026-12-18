# GOFOR production launch handoff

**Purpose:** operational checklist for a controlled launch. This document does not authorize DNS, credentials, media publication, customer email or deployment.

**Current handoff:** **NO-GO.** Release Candidate code is verified locally, but no hosting provider or production domain has been selected, no Resend delivery is configured, all 49 imported photos and 14 videos remain unapproved, and GOFOR has not approved the privacy notice. See [Release Readiness](RELEASE_READINESS.md) for the audit evidence.

## 1. Consolidated blocker checklist

Each launch item needs a named owner when the business assigns one. Roles below are suggested ownership, not an assignment.

### Business decisions and approvals

| Done | Blocker / decision | Responsible party | Required action | Verification evidence |
| --- | --- | --- | --- | --- |
| [ ] | Production host and canonical domain | GOFOR business owner | Select the hosting provider and public hostname (including `www` versus apex). Authorize any DNS/TLS changes separately. | Written host/domain decision; HTTPS certificate active; canonical hostname resolves to the production site. |
| [ ] | Quote delivery mode | GOFOR business owner | Decide whether launch uses the clearly disclosed email-draft fallback or authorizes server-side Resend delivery. No provider account or live email is part of this handoff. | Recorded decision. If Resend is authorized, approval for a designated test recipient and an end-to-end test. |
| [ ] | Resend sender, recipient and domain | GOFOR business owner / email-domain administrator | Approve the business recipient and sender identity; authorize the required sender-domain DNS verification records with the domain administrator. | Resend shows the sender domain verified; test recipient and sender approved; no credentials copied into source files. |
| [ ] | Privacy notice | GOFOR business owner and legal/privacy reviewer | Review `/privacy` for actual business practices and approve its wording, contact details, retention explanation and conditional Resend disclosure. | Written approval/version date; final notice visible at production `/privacy`. |
| [ ] | Public business details and coverage | GOFOR business owner | Reconfirm public telephone numbers, email, “South Florida” description and airport request locations. Confirm that location choices do not imply access or availability. | Written approval of published contact/location details; final site copy checked. |
| [ ] | Initial photo/video publication | GOFOR rights owner / designated media curator | Review every proposed asset; approve only individually cleared assets through the local review process below. Choose whether any imported media should be public at first release. | Completed asset review log; approved manifest matches chosen assets; approved/public counts recorded; public URLs verified. |
| [ ] | Initial release content threshold | GOFOR business owner / creative lead | Decide the minimum number and categories of newly approved photographs needed for release. Current imported-media count is 0 approved. Keep the photographic hero unless a video is explicitly approved and technically verified. | Written release threshold and selected asset IDs; homepage/gallery visually reviewed against the approved set. |
| [ ] | Before/after claims | GOFOR rights owner / media curator | Confirm that each proposed pair is authentic, depicts a supported matching before/after sequence and has rights/privacy clearance. Leave the comparison out if this cannot be shown. | Source evidence and reviewer sign-off for each pair; labels and pair IDs checked in the output. |

### Technical setup and release tasks

| Done | Blocker / task | Responsible party | Required action | Verification evidence |
| --- | --- | --- | --- | --- |
| [ ] | Hosting selection and production topology | Platform administrator / engineering lead | Select a host compatible with the Next.js production server, server route handlers and `next/image`; decide single versus multiple instances and where the edge rate limiter runs. | Host decision recorded; production topology diagram or settings record; preview environment available. |
| [ ] | Build-time canonical SEO configuration | Release engineer | Set `SITE_URL` to the final canonical HTTPS origin in the build environment. Build a production artifact with the correct origin; do not promote a build carrying a preview origin. | HTML canonical tags and Open Graph URL use the production origin; `robots.txt` allows the intended site and blocks `/api/`; `sitemap.xml` contains production URLs only. |
| [ ] | Quote provider environment | Platform administrator / release engineer | If authorized, configure `GOFOR_EMAIL_PROVIDER`, `RESEND_API_KEY`, `GOFOR_QUOTE_FROM`, and optionally `GOFOR_QUOTE_TO` in server-only runtime settings. Keep all secrets out of `NEXT_PUBLIC_*`, repository files, build logs and screenshots. | Secret scan/config review; configuration is server-only; mocked provider tests pass; separately authorized end-to-end test reports provider acceptance without claiming inbox delivery. |
| [ ] | Trusted client IP | Platform administrator | Ensure the trusted proxy overwrites `x-real-ip` before the Next.js route receives it. The application intentionally does not trust arbitrary `x-forwarded-for`. | Request inspected at the app boundary; client-supplied `x-real-ip` cannot override the edge-derived value. |
| [ ] | Distributed rate limiting | Platform administrator | Configure platform/edge/WAF protection for `POST /api/quote`, initially matching the app's limit of five requests per normalized IP per 15 minutes. The in-process map is only an additional per-process guard. | Deployed rate-limit policy captured; controlled staging requests demonstrate expected throttling and recovery without exposing customer data. |
| [ ] | Production security and TLS | Platform administrator / release engineer | Serve HTTPS, retain configured response headers, and avoid an intermediary that strips or contradicts the CSP/HSTS/security headers. | `curl -sSI` against production shows HTTPS and expected headers; browser console has no CSP errors on tested routes. |
| [ ] | Release artifact and private media boundary | Release engineer | Deploy lockfile-based dependencies (`npm ci`); include only approved public derivatives/manifests. Exclude `assets/source/`, `assets/processed/`, review-server code if not needed, local environment files, and private contact sheets/inventory. | Deployment artifact/file listing reviewed; no original media, draft-review pages or secrets reachable through public URLs. |
| [ ] | Immutable source/release provenance | Engineering lead / release engineer | This workspace currently has no `.git` directory, so an immutable source revision is not established here. Place the approved source in GOFOR's authorized version-control or signed release-artifact process and identify the release contents before launch. | Recorded source revision or artifact digest, lockfile and build result tied to that release; originals, secrets and draft source media excluded. |
| [ ] | Build and test evidence | Release engineer | Run `npm run lint`, `npm run build`, `npx playwright test` against production-mode Chromium. The current E2E tests read local ignored media manifests; CI must supply approved non-sensitive fixtures or run the tests in a controlled workspace. | Passing CI/run record and captured screenshots tied to the release commit/artifact. |
| [ ] | Production smoke test and rollback readiness | Release engineer / platform administrator | Follow sections 5–7 below using the selected provider's immutable release/traffic rollback mechanism. | Completed smoke-test record; prior known-good release ID and rollback operator documented. |
| [ ] | Accessibility and field performance follow-up | Accessibility reviewer / engineering lead | Formal WCAG review and real-user Core Web Vitals measurement remain unverified. Schedule after domain/hosting are live; remediate any material barrier before broad launch. | Accessibility findings with disposition; field LCP/INP/CLS evidence from real traffic or an approved measurement tool. |

## 2. Production configuration reference

No host is selected. Use the selected platform's encrypted server environment and build settings; the requirements below are platform-neutral. Do not paste production credentials into `.env.example`, documentation, source control or browser-visible settings.

### Canonical domain and SEO

Set this at **build time**:

```dotenv
SITE_URL=https://your-approved-canonical-host.example
```

Replace the example with the exact GOFOR-approved HTTPS origin, with no path. Choose one hostname (for example, `www` or apex) as canonical. The other hostname should redirect to it at the host/edge. This app generates route canonical URLs, Open Graph URLs, `robots.txt` and `sitemap.xml` from `SITE_URL`. With it unset, the app intentionally emits `noindex`, disallows crawling and has no sitemap entries. Rebuild after changing it; do not reuse a preview-origin build for production.

On a preview environment, keep indexing disabled or set an explicitly approved preview origin and ensure the preview is access-controlled. Never point preview metadata to the production canonical host unless that is an intentional release decision.

### Resend quote delivery

Current behavior without provider configuration: `POST /api/quote` returns `delivery: unconfigured`; the form says the request was not emailed or stored and offers a prefilled email draft that the customer chooses whether to open/send. Preserve this fallback until GOFOR explicitly authorizes live delivery.

When authorized, set runtime server environment values:

```dotenv
GOFOR_EMAIL_PROVIDER=resend
RESEND_API_KEY=<set securely in the host secret manager>
GOFOR_QUOTE_FROM=<GOFOR sender address verified by Resend>
GOFOR_QUOTE_TO=<approved business inbox; optional, defaults to Goforaircraft@gmail.com>
```

The angle-bracket values are instructions, not literal values. Store the API key as a server-only secret. Verify the sender domain and required DNS records through the approved domain administrator. Use a designated test inbox for any separately authorized real delivery test; automated tests mock the provider and send no email. A provider HTTP success is reported as **accepted for processing**, not confirmed inbox delivery. Retries reuse an idempotency key for unchanged form data; the provider's documented key retention is 24 hours, so do not assume indefinite deduplication.

### Trusted proxy and distributed rate limit

- The app reads only `x-real-ip` for its local five requests / 15-minute / process rate limit.
- Configure the selected platform's trusted ingress to overwrite or set `x-real-ip` from the actual client connection. Do not forward a caller-controlled `x-real-ip` value unchanged. Do not substitute arbitrary `x-forwarded-for` without an explicit trusted-proxy design and code review.
- Configure a distributed edge/platform/WAF limit on `POST /api/quote`. Start with five requests per client IP per 15 minutes to align with the in-process guard; provide an appropriate response/recovery path if the host returns its own 429 page.
- Confirm whether the platform retries requests automatically. Keep POST retries disabled unless the platform preserves the same `Idempotency-Key` through the application/provider path.
- The app has no persistent customer-data database. The process-local rate-limit map is not a distributed control and resets on process replacement.

## 3. Initial GOFOR photo/video approval procedure

The imported set is currently **49 photographs and 14 videos**: all pending, with **0 approved and 0 published**. The local review server binds to loopback and serves 640px photo derivatives and video posters, not original files. Approval in the review UI is an explicit action that copies approved outputs into the local public media directory and updates the approved manifest. Perform this workflow only after the designated reviewer has authority and is ready to make per-asset publication decisions. It does not deploy or change the public production site.

### Prepare the review

1. Keep originals in the configured source directory; do not move, rename, edit, upload to third-party AI services, or delete them. This workspace currently contains about 1.5 GB under `assets/source/`; both `assets/source/` and `assets/processed/` are ignored and must remain excluded from the release artifact.
2. Generate the local contact sheet with `npm run media:contact-sheet`. Start the review index with `npm run media:review` and open `http://127.0.0.1:4177` on the reviewer workstation. Do not bind this server to a public interface or expose it through a tunnel.
3. Confirm the review index reports 49 image records and 14 video records; compare IDs and filenames to `assets/processed/media-manifest.json` and `assets/processed/video-inventory.json`. Retain a separate decision log with asset ID, filename, reviewer, decision/date, category, rights basis, privacy observations and any restrictions.

### Review every candidate before approval

For each photo and each video, inspect the full frame/clip locally—not only the thumbnail/poster—and record:

- **Rights:** GOFOR owns the material or has documented permission for website/commercial use, including people, contractors, photographers, aircraft/operator/client rights as applicable. Local file possession is not evidence of rights.
- **Privacy and identifiers:** identifiable people/voices, aircraft registration/tail number, operator/customer branding, badges, paperwork, screens, cockpit instruments or sensitive flight/maintenance information, personal items and location/context clues. Decide whether publication is authorized, whether an approved derivative may be cropped/redacted, or whether to exclude it. Never modify originals.
- **Editorial accuracy:** it represents real GOFOR work and the chosen category/caption does not imply unsupported client relationships, results, service claims, certifications or regulatory approvals. Choose only a service category supported by the asset.
- **Metadata:** write a specific title, factual caption/description and concise alt text that describes the visible content without exposing private identifiers. Set sort order and featured status only after considering the whole collection.
- **Video-specific:** inspect the entire clip and its audio, people, visible identifiers and any embedded/private content. Review duration, resolution and encoding; poster suitability alone is not approval.
- **Before/after:** pair only assets with evidence that they show the same aircraft/item and actual before/after states from the same documented job. Do not infer a pair from similar appearance or filenames. If uncertain, leave the pairing blank and do not make a transformation claim.

Use **Save draft** while editing metadata. Use **Exclude** for assets that should remain out of the publishable set. Select **Approve & publish** only after rights/privacy review is complete, the reviewer has decided the image should be public, the metadata is final, and the review log records the decision. The server requires both rights and privacy checkboxes plus a specific title and alt text, but the human reviewer remains responsible for the evidence and decision.

Video approval adds its poster and approved record; it does not make the original video public. Only after explicit video approval should the authorized operator run the dry run:

```sh
npm run media:optimize-videos
```

Review the proposed approved count, inputs and outputs. If authorized and ready to generate public derivatives, run:

```sh
npm run media:optimize-videos -- --write
```

The existing workflow requires macOS `avconvert` and records derivative sizes. This is a local source-processing step; originals remain untouched. Before including the derivative in a release, independently verify the actual container/codec and successful Chromium/mobile playback; do not infer compatibility from an `.mp4` suffix. Include only approved derivatives, posters and approved manifests in the release artifact. Keep the photo hero until an approved featured video is optimized and verified.

After review, reconcile the asset decision log against both approved manifests and the public directories. Record counts for pending, excluded, approved and published photos/videos. Run the draft-URL privacy tests and inspect the public catalog after build. Removing approval later requires removing the item from approved manifests/public output and creating a new release; it does not erase copies already cached elsewhere.

### Privacy notice confirmation

1. GOFOR's designated reviewer reads the deployed candidate at `/privacy` and compares it to actual operations: no website database for submissions; no application-log storage of quote contents; temporary process-local IP rate limiting; email-draft fallback while provider is unconfigured; Resend processing only if enabled; provider acceptance is not inbox delivery.
2. Confirm the published contact addresses/numbers, privacy contact route, wording about how quote details are used, any retention/contact practices outside this codebase, and whether any required state/federal privacy disclosures need additions.
3. Legal/privacy reviewer documents approval and date. If wording or practice changes, update the notice and/or system, rerun build and tests, then re-review the final version.
4. Verify the approved notice is available from the quote form and footer and returns HTTP 200 over production HTTPS.

## 4. Host selection and deployment procedure

**Hosting provider: NOT SELECTED.** This handoff intentionally provides no provider-specific dashboard clicks or CLI commands. After selection, map each step to that provider and record the actual service/project/release identifiers. The platform must support the Next.js 16 production server, server-side `/api/quote`, image optimization, secure runtime environment, HTTPS and edge rate limiting. Do not use a static export.

1. **Name owners and select host/domain.** Record the production host, region/topology, canonical hostname, preview/staging URL, DNS/TLS owner, on-call/rollback operator and the person authorized to approve live email/media.
2. **Prepare a clean release input.** Use the approved source revision and lockfile. Confirm `assets/source/`, `assets/processed/`, `.env.local`, credentials, contact sheets and draft review outputs are excluded. If approved media is part of release, include only reviewed public derivatives and the matching approved manifests.
3. **Configure preview.** Set preview-specific `SITE_URL` at build time or ensure preview remains noindex/access-controlled. Keep Resend variables unset unless a separate staging sender/test recipient has been authorized. Configure the proxy's trusted `x-real-ip` and edge rate limiter before testing quote throttling.
4. **Run release checks in the release workspace:**

   ```sh
   npm ci
   npm run lint
   npm run build
   npx playwright test
   ```

   E2E tests use local media manifests from `assets/processed/`, which are ignored by Git. A CI workspace must receive approved, non-sensitive test fixtures through an approved private mechanism or run the suite in a secured workspace; do not add originals/private inventory to source control just to satisfy CI.

5. **Deploy a preview release.** Use the host's preview/staging deployment and inspect route behavior, responsive screenshots, logs and security headers. Do not treat preview provider acceptance as production validation. Keep preview from indexing.
6. **Configure production build/runtime.** Set production `SITE_URL` during build. Set only approved runtime provider secrets and email variables. Apply trusted proxy and distributed rate-limit settings. Use separate environment values for preview and production; changing build-time `SITE_URL` requires a new build.
7. **Deploy the production candidate using the provider's immutable release mechanism.** Keep the current live revision untouched until the new release passes smoke checks. Do not change DNS or route customer traffic until the authorized release operator records GO.
8. **Run smoke tests in section 6.** Capture the release ID, test time, host/origin, screenshots and sanitized response headers. Do not include email addresses, form contents, API keys or full customer submissions in evidence.
9. **Traffic cutover.** Only the authorized platform/domain administrator shifts traffic or changes DNS/alias. Monitor errors, quote endpoint status, image loading and provider responses. An accepted provider response is not proof of inbox receipt.

## 5. Rollback plan (provider-neutral)

Before traffic cutover, record the selected host's documented immutable-release rollback method. If an existing GOFOR site is live, record its release identifier and confirm it is a known-good fallback. If this is the first launch, define an approved static holding page or other safe fallback destination before cutover; do not assume a previous GOFOR deployment exists. The host must allow traffic to return to the fallback without rebuilding it.

Trigger rollback for a material increase in quote API 5xx responses, broken homepage/gallery, missing approved assets, incorrect canonical/indexing behavior, security-header regression, widespread mobile usability failure or unintended media exposure.

1. Stop further rollout and notify the release operator and GOFOR business owner.
2. Use the selected host's release/traffic control to point production traffic back to the recorded prior release or holding fallback. If DNS was changed, use the approved host/traffic alias rollback method first; only the authorized DNS owner may change DNS.
3. If quote delivery caused uncertainty, disable the provider configuration at the host and redeploy/restart with the approved fallback configuration. Do not blindly retry possibly accepted messages; preserve the same form idempotency key within the provider's retention window, and contact the business owner about any uncertain request.
4. If media was published incorrectly, roll traffic back to a revision that excludes it. Also remove the asset from the approved manifest/public derivative in a reviewed follow-up release. Do not delete original source photographs or videos.
5. Verify the previous release with the production smoke tests. Record trigger, timeline, release IDs, impact, remediation owner and any customer follow-up. Keep the failed release for diagnosis, access-restricted and with secrets redacted.

The site does not persist quote submissions in an application database, so there is no database rollback/migration procedure. The host's logs may still record request metadata; do not assume those logs are absent or share them without review.

## 6. Final production smoke tests

Run after cutover using the canonical HTTPS origin. Record PASS/FAIL, timestamp, tester and release ID for each item.

### Homepage and navigation

- [ ] Homepage returns 200 over HTTPS; GOFOR logo, tagline and photographic hero load.
- [ ] Request a Quote and Explore Services CTAs reach the correct routes/anchors.
- [ ] Desktop navigation works; mobile menu opens/closes and exposes accurate expanded state.
- [ ] No browser console/page errors, missing images, horizontal overflow or unintended draft media.

### Gallery and media privacy

- [ ] Gallery returns 200; category filters, next/previous, keyboard lightbox/Escape and mobile swipe work.
- [ ] Only asset IDs in the approved manifests appear publicly; each public image/video/poster loads.
- [ ] Test a known draft catalog derivative/poster URL; it must return 404. Do not test by exposing source files.
- [ ] Before/after control works and only uses an authentic, approved pair. If no imported pair is approved, confirm the existing portfolio seed comparison remains accurate.
- [ ] No unapproved video is used in the homepage hero; confirm poster fallback and controls if a video was separately approved.

### Quote request

- [ ] Required fields, service list and airport/location selection render; location note clearly says access/availability is not confirmed.
- [ ] Invalid email and missing required fields are rejected in browser/server validation.
- [ ] If Resend is not authorized/configured, submit a synthetic non-customer test request and confirm the UI says it was not emailed/stored and provides a draft. Do not open or send the draft.
- [ ] If Resend has been explicitly authorized, submit only a designated test request to the approved test recipient. Verify the UI says “accepted” rather than delivered, inspect the provider event and test mailbox separately, and avoid logging form contents. Confirm duplicate submission protection and rate limiting.
- [ ] Confirm the platform edge rate limiter operates across instances and client-supplied forwarded IP headers cannot bypass it.

### SEO, security and mobile

- [ ] Route titles/descriptions and canonical tags match the approved production hostname; Open Graph URLs use that origin.
- [ ] `robots.txt` allows approved public routes, disallows `/api/`, and references the canonical `sitemap.xml`; sitemap contains only real public routes and no preview host.
- [ ] HTTPS is valid; response includes CSP, HSTS, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, Referrer-Policy and Permissions-Policy. Confirm no CSP errors.
- [ ] At 390px mobile width, inspect homepage, gallery and quote form; header CTA/menu, form fields, buttons, content and images remain within viewport and usable by touch.
- [ ] Check at one desktop width (1440px or greater); images and layout are intact.
- [ ] Record that field Core Web Vitals are not established by this smoke test. Use the approved measurement setup and reassess after sufficient real traffic.

## 7. Simple GO / NO-GO

Mark every line. Any **NO** or unknown means **NO-GO**; pause cutover and assign an owner.

| GO decision | Yes / No |
| --- | --- |
| GOFOR selected/approved the host and canonical domain; DNS/TLS changes are authorized and complete. | ____ |
| Build-time `SITE_URL`, canonical tags, sitemap and robots were verified on the production origin. | ____ |
| GOFOR chose the quote mode. If Resend is enabled, sender/domain/recipient are authorized, secrets are server-only and the approved test passed. Otherwise the email-draft fallback is clearly operational. | ____ |
| Trusted `x-real-ip` handling and distributed quote rate limits are verified for the chosen hosting topology. | ____ |
| Privacy notice, public contacts and service-area copy have written GOFOR approval. | ____ |
| Every published imported asset has documented rights/privacy review and explicit manual approval; published counts and IDs reconcile with manifests. | ____ |
| Production build, TypeScript validation and Playwright release evidence pass; artifact excludes originals, drafts and secrets. | ____ |
| Production smoke tests pass on desktop/mobile and no draft media, console errors, broken images or security-header regressions are observed. | ____ |
| A previous known-good release or first-launch holding fallback and authorized rollback operator are recorded and ready. | ____ |
| Release owner and GOFOR business owner explicitly record GO for traffic cutover. | ____ |

**Decision:** `GO / NO-GO` (circle one)  
**Production release ID:** ____________________  
**Canonical origin:** ____________________  
**Business approver / date:** ____________________  
**Release operator / date:** ____________________  
**Rollback release ID / operator:** ____________________

## 8. Handoff status

- Hosting provider: **not selected**.
- This workspace has no `.git` directory; immutable release revision/provenance must be established in GOFOR's approved source/release system.
- Production domain and `SITE_URL`: **not configured**.
- Resend credentials/sender: **not configured**; no email sent.
- Distributed rate-limit policy: **not configured**.
- Imported photography/video approvals: **0 / 49 photos, 0 / 14 videos**.
- Privacy notice: **awaiting GOFOR review**.
- Deployment, DNS, production secrets, paid services and external accounts: **unchanged/not activated**.
