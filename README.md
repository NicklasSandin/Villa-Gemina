# Villa Gemina · Legio VII Gemina

A family-led concept for a Roman-inspired rural hospitality and culinary retreat in the olive landscape near Priego de Córdoba and Almedinilla, Andalucía, Spain.

**Project status:** preliminary planning — no property, permits, funding, confirmed opening dates or operational bookings are represented as secured.

## Project workspace

- `index.html` — visitor website (English, Español, Svenska).
- `project.html` — project dossier, planning model and partner information.
- `docs/` — source documents, recipe book, planning notes and assumptions.
- `assets/` — concept illustrations, not photographs of an existing property.
- `data/` — reusable project data.
- `scripts/` — local validation.

## Run locally

Node.js 20+ is recommended. No runtime framework or external dependency is needed.

```sh
npm test
npm run dev
```

Open http://localhost:4173. Deploy as a static website; see the deployment notes in `docs/roadmap.md`.

## Source of truth

The latest documented working baseline is the latest **Villa Gemina – Project Dossier EN-ES** (26 December 2026, rev. 3) and **Villa Gemina – Romersk gastronomi** (rev. 3). All prices, capacities, costs and financial scenarios are provisional and must be validated. The current project is distinct from earlier generic camping ideas.

The project combines Villa Gemina (premium four-day stays), Castra Gemina (independent camping), Mercatus Gemina (regional products), Pistrinum Gemina (mobile bakery), and Castrum Gemina (living history and education).

This repository is public; keep private family records, credentials, individual customer data, contracts and invoices out of Git.

## Build and deploy

Run `npm run build` to validate the project and export the static website to
`public/`. The output includes both pages, illustrations, shared application
data and linked project documents. The output folder is generated, not tracked.

Vercel reads `vercel.json` and publishes `public/` after a successful build.
The project needs no external runtime dependencies or framework.
