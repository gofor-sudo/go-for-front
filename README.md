# GOFOR Aircraft Detailing

Premium GOFOR Aviation Noir marketing site using Next.js App Router, React, TypeScript and Tailwind CSS. English (US) is the default language.

## Run locally

```sh
npm install
npm run dev
npm run build
npm start
```

## Browser QA

Install local browser binaries with `npx playwright install chromium`; run the E2E suite with `npx playwright test`. Playwright starts the production server on port 3100 and writes actual full-page captures to `artifacts/visual-qa/`.

## Quote requests

The quote form validates required fields and opens a prefilled email to `Goforaircraft@gmail.com`. It does not claim to send or store a request. Configure an authenticated server-side delivery provider before replacing the email fallback; keep credentials in server-only environment variables.

## Media workflow

Approved starter derivatives and the original PDF page attribution are under `public/media` and `src/data/gallery-seed.json`. Keep full-resolution originals in ignored `assets/source/`, never in `public/` or Git. `scripts/prepare-media.mjs` creates responsive WebP derivatives and a metadata manifest with `sharp`; point the gallery storage adapter at local derivatives or a future CDN. Publish only editorially approved images. Gallery currently renders a small curated set; paginate/virtualize catalog queries when integrating the full catalog.

Add catalog entries to the manifest with id, src, thumbnail, dimensions, alt, category, title, sortOrder, optional beforeAfterGroup and publish status. New commercial services should be approved before adding them to `lib/services.ts`.

## Remaining launch configuration

- Editorial review of photo rights, registrations, identifiable people and cockpit details.
- Final verification of airport codes shown in the source portfolio.
- Confirm whether to add server-side quote delivery and configure credentials.
- Configure canonical domain, social preview asset and production hosting when approved.

## Local photography catalog import

Copy originals into `assets/source/`; never place originals in `public/`. The directory is Git-ignored. The importer reads originals without modifying or deleting them, creates WebP variants at 320, 640, 960 and 1600px, strips EXIF by default through Sharp's output encoding, and writes a draft manifest to ignored `assets/processed/`. Exact SHA-256 duplicates are identified; a 64-bit average hash flags likely near-duplicates for human review. Similarity results are leads, not automatic deletions.

The importer is dry-run by default. Review a preview with:

```sh
npm run media:prepare -- --source=assets/source --output=assets/processed --category=unassigned
```

Write optimized derivatives only after reviewing the output:

```sh
npm run media:prepare -- --write --source=assets/source --output=assets/processed --category=aircraft-interiors
```

Allowed categories: `aircraft-interiors`, `flight-deck-cabin`, `exterior-detailing`, `brightwork-polishing`, `airstair-detailing`, `professional-equipment`, `before-after`, `unassigned`. Every manifest item starts as `draft`; the importer does not publish or copy media into `public/`. Review rights, visible registrations, people, operator identifiers and cockpit content, then manually add approved derivatives and metadata to the delivery manifest. Assign before/after groups only to verified matching source pairs. Original files are never written by this workflow.

## Current local source intake (Phase 4)

The present source folder is `assets/source/GOFOR ` (the directory name includes a trailing space). It contains 49 decodable still images, 14 video files and one PDF. The complete source tree is about 1.5 GB, mostly videos; still-image inputs are about 90 MB. The current HEIC importer uses macOS `sips` to create temporary JPEG intermediates when needed, then Sharp emits metadata-stripped WebP derivatives. On non-macOS systems, convert HEIC support will need to be provided by an installed decoder before import.

A dry run found 0 corrupt still images, 0 exact duplicates and 1 possible near-duplicate. It generated no files. The validated write produced 196 responsive WebP files (320/640/960/1600 widths), 49 draft records and about 24 MB of derivatives. Videos and PDF were reported and left untouched. All 49 images remain unapproved and unpublished.

Open the local-only review UI with `npm run media:review` and visit `http://127.0.0.1:4177`. It serves only 640px derivatives from `assets/processed/`, not originals, and binds to loopback. Reviewers can edit category, title, alt text, caption, description, sort order, before/after group and featured status; save drafts, exclude images, or explicitly approve them. Approval requires both rights and privacy review checks plus a specific title and alt text. Approval copies optimized variants into `public/media/catalog/` and writes `src/data/approved-gallery.json`; rebuild Next.js to include approved entries in the site carousel and featured hero. Existing public demo seed photos remain unchanged. No newly ingested photo is approved or public by default.

The importer scans recursively and is restartable: existing outputs are skipped only when the source hash matches the saved manifest. Run it with the exact current source directory:

```sh
npm run media:prepare -- --source='assets/source/GOFOR ' --output=assets/processed --category=unassigned
npm run media:prepare -- --write --source='assets/source/GOFOR ' --output=assets/processed --category=unassigned
```

Never move originals into `public/` or commit `assets/source/` or `assets/processed/`. Review possible duplicates rather than deleting them. Publication remains a manual rights, privacy and editorial decision.

## Video inventory, review and delivery

Run `npm run media:inspect-videos` on macOS to inventory the local MOV collection through AVFoundation and generate draft poster frames plus `assets/processed/video-inventory.json`. This reads originals and writes only posters/report under ignored `assets/processed/`. FFmpeg/FFprobe are not required. The local review screen includes both still and video index cards with video duration, resolution, aspect ratio, codec, audio presence, file size, poster, editable metadata and rights/privacy approval checks. It binds only to `127.0.0.1:4177`.

Approved-video optimization is a separate dry-run-first stage:

```sh
npm run media:optimize-videos
npm run media:optimize-videos -- --write
```

The encoder uses the already-installed macOS `avconvert` to produce an MP4 1080p master and a 720p mobile encode for approved items only. It keeps fast-start behavior, uses the default metadata filter, records source hashes and output byte counts, and can resume if matching outputs exist. The output is under `public/media/video/` only after explicit review approval. No videos are currently approved, so the current dry run encodes nothing. The site uses the approved featured-video entry only after its public optimized `src` is present; otherwise the responsive GOFOR photo hero remains.

A private contact sheet is generated with `npm run media:contact-sheet` at ignored `assets/processed/contact-sheet.jpg`. The downloadable/reportable video inventory is `artifacts/visual-qa/video-inventory.md`.
# Quote request delivery

The quote form posts to `app/api/quote/route.ts`. Submissions are validated on the server and are not written to a database or application logs. The in-memory limiter allows five requests per normalized client IP per 15 minutes per running process; a multi-instance deployment must configure an edge or platform rate limit and ensure its proxy overwrites `x-real-ip`.

With no provider configuration, the endpoint returns `delivery: unconfigured`; the customer sees that the request was not delivered and can open a prefilled email draft to GOFOR. Configure Resend only after the business authorizes the provider and verifies the sender domain. A successful provider API response means accepted for processing, not confirmed inbox delivery; the client reuses a UUID idempotency key on unchanged retries. Copy `.env.example` to an ignored local `.env.local` and set:

- `GOFOR_EMAIL_PROVIDER=resend`
- `RESEND_API_KEY` to the server-only API key
- `GOFOR_QUOTE_FROM` to a sender address verified by Resend
- `GOFOR_QUOTE_TO` to the business recipient (defaults to `Goforaircraft@gmail.com`)
- `SITE_URL` to the canonical HTTPS origin; set this at build time so metadata, robots and sitemap use the real domain

Never prefix secrets with `NEXT_PUBLIC_`. Playwright starts a fresh application server with provider settings cleared; the configured-delivery test invokes the server handler with a mocked `fetch`, so no test sends email.

Airport names and identifiers shown in the quote form are request-location choices only and do not confirm GOFOR access or availability. They were checked against FAA airport references: [MIA](https://www.faa.gov/air_traffic/publications/atpubs/aip_html/part3_ad_2.0_florida.html), [FXE](https://www.gcr1.com/5010ReportRouter/FXE.pdf), and [OPF](https://www.faa.gov/flight_deck/opf).
