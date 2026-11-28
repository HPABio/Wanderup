# Zahnarztpraxis Dr. Peter Hansen & Partner – Website

Relaunch of [zahnarzt-wanderup.de](https://www.zahnarzt-wanderup.de): a family dental practice in Wanderup (Kreis Schleswig-Flensburg) since 1973.

- **Website:** Astro 7 (server rendering) + React islands + Tailwind CSS 4 + shadcn/ui, TypeScript, Bun
- **CMS:** Payload 3 (Next.js 16, SQLite) with a German admin for the practice team
- **Content:** everything from the old WordPress site, crawled into Markdown/JSON and curated

## Repository layout

| Path | What it is |
|---|---|
| `apps/web` | The website (Astro). Pages in `src/pages`, interactive React islands in `src/islands` |
| `apps/cms` | Payload CMS: collections, globals, seed script, admin at `/admin` |
| `packages/content` | Shared types, opening-hours/holiday/Festzuschuss/tooth-chart logic (with tests), curated seed content |
| `content/crawl` | Complete crawl of the old site: `site.json`, Markdown per page/post, 121 images, PDFs ([README](content/crawl/README.md)) |
| `tools/crawler` | The reproducible crawler (`bun run crawl`) |
| `docs/` | [Design system](docs/DESIGN.md), [CMS guide (German)](docs/CMS.md), [content & legal review list](docs/CONTENT-REVIEW.md) |

## Quick start

```bash
bun install
```

Website only, with the bundled content (no CMS needed):

```bash
bun run dev
```

Opens on http://localhost:4321. `bun run dev` first builds `packages/content` (WebP images into `apps/web/public/media`, `generated/site-data.json`).

With the CMS:

```bash
cp apps/cms/.env.example apps/cms/.env
```

Set `PAYLOAD_SECRET` and `REVALIDATE_SECRET` in that file, then seed and start the CMS:

```bash
SEED_ADMIN_EMAIL=you@example.com SEED_ADMIN_PASSWORD=choose-one bun run seed
```

```bash
bun run dev:cms
```

The admin is at http://localhost:3001/admin. Start the website against the CMS (same `REVALIDATE_SECRET`):

```bash
CMS_URL=http://localhost:3001 REVALIDATE_SECRET=… bun run --cwd apps/web dev
```

Edits in the CMS appear on the website immediately: every save calls `POST /api/revalidate`. If the CMS is unreachable, the website keeps serving the last good CMS data or the bundled content.

### Checks

```bash
bun run test
```

```bash
bun run check
```

```bash
bun run build
```

## What the site does

**Pages:** Startseite, Leistungen (14 treatments with FAQ), Team, Praxis & Geschichte, Labor, Patientenservice (PDF forms), Termin, Kontakt (form → CMS inbox), Notdienst, Aktuelles (12 posts + archive), Ratgeber, Impressum, Datenschutz, Barrierefreiheit. Every old WordPress URL redirects (301) to its new page.

**Interactive features** (from the research in the brief):

| Feature | Where | Notes |
|---|---|---|
| Termin-Assistent | `/termin` | Reason → what to bring / urgent routing → hand-off to Dr. Flex (link or embed script, configurable in the CMS). Nothing goes to Dr. Flex before the click; phone always visible |
| Live status | header, contact, booking | „Jetzt geöffnet / öffnet Montag um 8:00“ in Europe/Berlin time, CMS closures and public holidays in Schleswig-Holstein, Notdienst hand-off when closed |
| „Wo tut’s weh?“ tooth chart | `/ratgeber/zahnschema`, homepage | FDI teeth on computed arches, mirror/dentist view, arrow-key navigation, list alternative, urgency check, runs only in the browser |
| Festzuschuss-Check | `/ratgeber/festzuschuss` | Bonusheft levels, 2026 vs. approvals from 1.1.2027, rates editable in the CMS |
| Zahnersatz erklärt | `/ratgeber/zahnersatz` | Crown, bridge, implant, prosthesis as illustrated steps |
| Angst-Check, Putzuhr | `/ratgeber/angst-check`, `/ratgeber/putzuhr` | Anonymous self-check; 2-minute brushing timer for children |

**Accessibility:** WCAG 2.1 AA target (the BFSG applies with 16 employees and online booking). Atkinson Hyperlegible body type at 18px, AA contrast for all text, visible keyboard focus, skip link, reduced-motion support, alt text for every image. An axe-core scan of 13 key pages reports no violations.

**Privacy:** No cookies, no tracking, no Google Fonts or Maps. Fonts are self-hosted, the map loads only on click (OpenStreetMap), and Dr. Flex loads only on click.

## Deployment notes

- `apps/web` builds to a Node server (`node apps/web/dist/server/entry.mjs`; `PORT`, `HOST`). Needs `CMS_URL`, `PUBLIC_CMS_URL`, `REVALIDATE_SECRET`, `PUBLIC_SITE_URL`.
- `apps/cms` is a Next.js app (`bun run build:cms`, then `bun run --cwd apps/cms start`). SQLite file and `media/` uploads must live on persistent storage; for multi-instance hosting switch to `@payloadcms/db-postgres` and an S3 storage adapter.
- Configure an email adapter in Payload if staff should get mail for new contact messages.

Before going live, work through [docs/CONTENT-REVIEW.md](docs/CONTENT-REVIEW.md) with the practice, its data-protection officer and, ideally, a lawyer.
