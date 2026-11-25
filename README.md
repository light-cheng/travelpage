# TravelPage

[English](./README.md) | [简体中文](./README.zh-CN.md)

`travelpage` is a standalone agent skill that turns confirmed travel materials (itineraries, flights, stays, PDF tickets, and group checklists) into a protected, mobile-first travel handbook deployed on GitHub and Cloudflare Pages + D1.

## Install

### Universal (`npx skills`)

```bash
npx skills add light-cheng/travelpage --skill travelpage
```

### Claude Code (`/plugin`)

```text
/plugin marketplace add light-cheng/travelpage
/plugin install travelpage@travelpage
```

## Capabilities

- **Editorial travel handbook**: chapter-tabbed layout for daily itineraries, flights, accommodations, pre-trip to-dos, original materials, and driving notes, with instant daily page switching and an automatic tonight-first pocket view.
- **In-place Chinese / English localization**: switches UI and authored trip translations without resetting form inputs or mutating shared group records, keeping explicit fallback markers when one language is missing.
- **Source-backed regional maps and navigation**: renders verified `WGS84` destinations with real GeoJSON geographic outlines or fisheye hand-drawn sketch maps, and routes external navigation to regional defaults (`CN` -> Amap, `KR` -> Kakao, `RU` -> Yandex, other regions -> Google Maps, with Apple Maps alternatives).
- **Protected ticket previews**: converts supplied PDF tickets into authenticated PNG previews via `pdftoppm` so mobile Chromium and WebKit modals render reliably with zoom while preserving original PDFs.
- **Shared group state on Cloudflare Pages + D1**: protects HTML, JSON, PDFs, and API routes behind a single-group access code (`functions/_middleware.js`), synchronizing `todos`, `tickets`, and multi-currency integer-cent `ledger` state with optimistic revisions, durable idempotency receipts, sessionStorage retry journals, and trip-scoped JSON backups.

## Prerequisites

- **Node.js 22.13+** and `npm` (`node:sqlite` powers local D1 contract tests)
- **Poppler (`pdftoppm`)** when building projects that include PDF ticket attachments (`brew install poppler` on macOS, `apt-get install poppler-utils` on Debian/Ubuntu)
- **GitHub CLI (`gh`)** and **Wrangler** for authorized repository and Cloudflare Pages + D1 deployment

## Repository Layout

- `skills/travelpage/SKILL.md`: model-invoked workflow instructions for preparation, generation, incremental updates, Cloudflare deployment, and verification.
- `skills/travelpage/references/`: contracts for trip JSON validation, bilingual display and regional navigation, handbook design, D1 shared state, incremental updates, and deployment.
- `skills/travelpage/scripts/`: `create.mjs` (new project generator) and `update.mjs` (validated atomic `trip-data.json` updater with private backups).
- `skills/travelpage/assets/template/`: self-contained handbook runtime, Cloudflare Pages Functions (`functions/`, `server/`), D1 migration (`migrations/0001_state.sql`), map/build scripts, and browser/server test suites.

## Development and Verification

```bash
npm --prefix skills/travelpage/assets/template ci
npm test
```

## Attribution and License

- Newly authored skill contracts, Cloudflare Pages + D1 server/sync runtime, validation/build/update scripts, and handbook modules are released under the [MIT License](./LICENSE).
- Reused upstream template display, map, and ledger foundations originate from [`do-tongxue/Travel-Plan-Page`](https://github.com/do-tongxue/Travel-Plan-Page) under MIT; full lineage and preserved copyright notice live in [`skills/travelpage/ATTRIBUTION.md`](./skills/travelpage/ATTRIBUTION.md) and [`skills/travelpage/assets/template/LICENSE`](./skills/travelpage/assets/template/LICENSE).
