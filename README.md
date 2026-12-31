# Villa Gemina · Legio VII Gemina

[Visit the Villa Gemina shop](https://www.villagemina.store/shop.html) · [Spanish food guide](https://www.villagemina.store/catalog-en.html) · [Guía de productos](https://www.villagemina.store/catalog-es.html) · [Produktguide](https://www.villagemina.store/catalog-sv.html)

Family-led Roman-inspired rural hospitality and culinary concept near Priego de Córdoba and Almedinilla, Andalucía, Spain.

**Project status:** preliminary planning — no property, permits, funding, opening date or confirmed operational availability is represented as secured. Guest requests are non-binding until manually confirmed. There are no online payments.

## System
- `index.html` — original visitor website (English, Español, Svenska).
- `booking.html` — stay, camping and experience requests.
- `shop.html` — regional shop and bakery order requests for EU delivery or local collection.
- `admin.html` — authenticated Swedish operations portal: booking capacity, CRM, orders, inventory, pricing, financial planning and audit log.
- `api/gemina.js` — Vercel Node.js function; all customer and transactional records are stored in PostgreSQL, never in browser storage or Git.
- `server/` — schema, seed catalogue, transactional business rules, session authentication and validation.
- `docs/` — archival source PDFs and planning notes. They are retained in this repository, not copied to the deployed website. `project.html` now directs to administration.
- `assets/` — concept illustrations, not photos of an existing site.

## Run / install
Node.js 22 LTS on Vercel.
```sh
npm ci
npm test
npm run dev
```
Open http://localhost:4173. For actual database operations use a dedicated development PostgreSQL database and `.env.local` (never commit it).

## Vercel Production activation
1. Connect a Neon PostgreSQL database to the existing `villa-gemina` Vercel project. Vercel injects `DATABASE_URL` (or `POSTGRES_URL`).
2. In Project Settings > Environment Variables, set **Production** `ADMIN_EMAIL` and either `ADMIN_PASSWORD` (at least 16 characters, sensitive) or `ADMIN_PASSWORD_HASH`. To use a scrypt hash instead, execute `node scripts/hash-password.mjs` locally and save its output as a sensitive variable; remove `ADMIN_PASSWORD` if using the hash.
3. Optional/recommended: set a separate random `APP_SECRET` of 32+ characters for rate-limit hashing.
4. Deploy/redeploy after changing variables. No defaults or passwords are committed.
5. Visit `/api/gemina?action=health`: the expected JSON is `{"ready":true,"adminConfigured":true}`. The schema and seed data are initialized automatically on the first successful database request.
6. Visit `/admin.html` and sign in. Check the capacity, catalogue prices and stock; all are provisional until verified. Pending requests can be accepted only when capacity or stock is available. Stock starts unset and must be inventoried before order confirmation.
7. Before accepting real customers, review the concept, opening and permissions, product/pricing information, applicable privacy/retention notice and data handling, and verify the live environment. Enable backups in Neon; use a separate database for Preview deployments. No email notification, card payment, fiscal invoice or automated formal accounting is implemented.

## Build and deploy
`npm run build` runs static and real PostgreSQL-compatible PGlite integration tests, then exports the public frontend to `public/`. Vercel also builds the standalone `api/gemina.js` function. GitHub main is connected to Vercel. Runtime credentials belong only in Vercel secure environment settings. Actual financial and customer records must never be published or committed. Admin sessions expire after eight hours; a single configured admin is supported.

## Source of truth
The working baseline is the **Villa Gemina – Project Dossier EN-ES** (26 December 2026, rev. 3) and **Villa Gemina – Romersk gastronomi** (rev. 3). All prices, capacities and financial scenarios are preliminary. The public website and current app use generic tents; original source PDFs retain historical wording. The financial ledger separates planning from actual income/expense; booking/order values are not treated as revenue received.

## Two destination concepts (December 2026)
- Priego de Córdoba and Almedinilla, Andalucía: Roman villa El Ruedo, Iberian Cerro de la Cruz, medieval town and olive landscapes.
- Caravaca de la Cruz, Región de Murcia: Vera Cruz sanctuary, La Encarnación archaeology, historic town and Fuentes del Marqués.
- Choose the location on the home page, booking form and shop. The common catalogue has independent location capacity and inventory; orders, bookings and finance records carry the destination. Existing records are assigned to Priego by a non-destructive migration. A single common CRM and admin portal cover both destinations.
- Proposed motorcycle tours on guests' own motorcycles are available as requests for either destination. Price is agreed by admin before confirmation; road itineraries, guide availability, exact property and opening dates are not confirmed. The legionary activity area and its services have been paused, not deleted, so earlier records remain intact. Public gallery and itinerary no longer advertise it.
- The admin shows a provisional per-site baseline excluding the paused activity income/material costs and capital item; it is not a confirmed two-site business plan. Official place information is linked on the website. Source PDFs retained in Git document the original concept.

### Destination pages, photographs and route maps (29 December 2026)

- `/` is a dedicated, bilingual-plus-Swedish destination chooser. `/priego.html` and `/caravaca.html` provide independent landing pages and local heritage/tours, with a shared booking/shop/admin infrastructure. Historic `/?destination=caravaca` links redirect to the destination page. Photo credits are linked on the site; Wikimedia Commons originals, authors and Creative Commons/public-domain licenses are indexed in `data/photos.js`. All 12 images are real photographs and resized as local WebP files; the Villa Gemina accommodation and food vision remains clearly labelled as AI concept art.
- Four road routes in `data/routes.js` were calculated using the driving routing service on 29 December 2026. The La Encarnación waypoint uses the coordinates published by [Turismo Caravaca](https://www.turismocaravaca.com/es/nuestra-tierra/pedanias/la-encarnacion). The road geometry is displayed over an OpenStreetMap base map; attribution is displayed on every map. Google Maps navigation uses the same ordered waypoints. Distances and driving times are estimates excluding stops, not guided tour schedules; routes start and end at town centres rather than an unconfirmed Villa Gemina property.
- Map tiles load on demand from OpenStreetMap; the route line and stop list still render if tiles are unavailable. No API key is required for the preview. Routes and availability remain requests only.

### Gastronomy-first guest pages and expanded touring (29 December 2026)

The destination pages now prioritise the four-day / three-night culinary package (€475 per guest, €950 for two); the planned programme shows three breakfasts, one historical dinner, a Roman cooking class incorporating bread and saffron, an ingredient tasting and a local cultural visit. Other meals, transfers, admission charges and exact visit availability must be confirmed. Standalone dinner (€55), cooking class (€75) and bread workshop (€25) are linked directly to the existing booking service IDs. Camping and motorcycle tours follow the cuisine section. No database or price schema changes.

Each destination has six tours (two shorter loops, two half-day journeys and two full-day suggestions). The eight additional geometries are in `data/routes-{priego,caravaca}.js` and calculated with driving routing on 29 December 2026; `data/ride-guide.js` contains translated stop descriptions and tourism source links. Distances/körtid exclude stops; suggested outing durations include sightseeing and breaks and are editorial estimates, not advertised guaranteed schedules. The Calasparra cave sanctuary and El Sabinar waypoints use published location coordinates. Faster road connections may be included; access, opening times, weather and road conditions require verification. Google Maps navigation can recalculate.
Added 12 locally hosted real photographs (eight route highlights, four culinary example/ingredient photos) with their credited source and license in `data/photos.js`. Recipe recreation photos depict other cooks' work or ingredient inspiration, not an existing Villa Gemina operation. Existing accommodation/meal concept art retains its AI illustration label.

### Destination-specific gastronomy and retail (29 December 2026)
- Four selectable modern three-course dinner menus for each destination; shared Roman menu, place-specific regional food, vegetarian choices, and a Caravaca medieval-inspired Templar table. The dinner request carries the selected menu into the note. The €55 dinner and €475 four-day package trial prices remain unchanged; no online payments.
- New casual breakfast/lunch options are proposed on-site offerings, not additional inclusions in the overnight package. Photography credits and examples explicitly distinguish references from the planned kitchen.
- All 94 planned products are offered online from both pages. Physical ranges contain 56 each. The eu-shop-v6 seed preserves existing prices and inventory. New prices and pack sizes are illustrative. Regional inspiration: https://www.turismodelasubbetica.es/priego-de-cordoba/gastronomia/recetario and https://www.turismoregiondemurcia.es/es/para_llevarte_en_la_maleta/
- Shipping requests support all 27 EU countries. Review destination, supplier, mandatory product information, restrictions, shelf life and transport before quoting freight and agreeing terms directly with the customer. No payment, messaging or carrier booking is automatic. Orders store goods subtotal separately from freight. Confirmation allocates verified stock across sites, cancellation returns it to source. Legacy requests default to pickup.
- Local inspiration: [Priego traditional recipes](https://turismodepriego.com/en/traditional-recipes/), [Caravaca gastronomy](https://turismocaravaca.com/en/our-city/gastronomy), [Calasparra designation](https://www.mapa.gob.es/es/alimentacion/temas/calidad-diferenciada/dop-igp/detalle/arroz/dop_calasparra), [Caravaca Cross and Templar history](https://nueva.turismocaravaca.com/en/the-cross-of-caravaca), [Torreón de los Templarios](https://turismocaravaca.com/es/nuestra-tierra/patrimonio/torreon-de-los-templarios). No producer contracts, certifications, actual recipes/allergen matrices, stock, family blazon verification, or affiliation with a historical order are asserted.

### Purchasing
The authenticated purchasing view joins server/sourcing.js leads to products by stable ID. These are public leads, not approved suppliers. Check special recipes, pack sizes, delivery, contact and resale terms. Planning inputs in server/estimates.js convert public retail, wholesale and case prices or recipe scenarios to unit cost. Manual quotes take priority. Inbound and packaging defaults are estimates. Review destination VAT and adjust before use. The Spanish request draft groups a supplier’s products and sends nothing automatically. Save a quote or agreement per sales unit excluding VAT, add inbound costs and supply the VAT rate included in the displayed store price. The quote form keeps unconfirmed cost fields blank. The editable 35% target is a planning scenario only. Negotiated terms live in vg_purchasing, never in the public product API or the static build.

The margin35-v2 migration applies the updated catalogue once under the setup transaction lock. It keeps custom prices unless they fall below the 35% unit contribution threshold and leaves historical orders untouched. The minimum gross selling price in cents is ceil((net cost + inbound/packaging) × (10000 + VAT basis points) / 6500). Saved quotes and VAT override estimates. Manual price changes must respect the floor. A purchase change requiring a higher selling price needs explicit acceptance of the new amount and updates both in one transaction. The purchasing view compares indicative Spanish gross prices per selling unit, including approximate weights, other brands and promotions. Confirm resale terms and delivered cost before accepting orders.

### Municipal meetings
Open admin.html#project and sign in. Share only the Spanish presentation or handout window. Notes and next steps are saved in Neon and never passed to the presentation renderer. Close meeting tabs after use. The source repository is public. Only non-confidential editorial text, institutional switchboards and public links belong in source control. Legacy PDF originals were already in Git. Do not send them as current proposals. Serve the static public/ output and authenticated API only.

### Offertcenter

In Administration → Offertcenter, review the Spanish messages and individual recipients before sending. Select visible new contacts or one supplier. The reseller for Aceitunas Lanzas requires separate selection. Check the directory addresses before use. Sending runs sequentially from the open page and stops at the first error. Refresh before resuming. Accepted means queued by Resend. Check delivery or bounces in Resend.

Set RESEND_API_KEY (sending permission) and RFQ_FROM (plain mailbox on a verified domain) in the Vercel production environment and redeploy, or supply them for a single dispatch in the portal. Do not commit keys. RFQ_REPLY_TO defaults to ADMIN_EMAIL. RFQ_ORIGIN defaults to https://villa-gemina.vercel.app and must be the public HTTPS origin without a trailing slash. Use a stable private APP_SECRET. Changing the signing secret invalidates outstanding links. Keep preview environments on their own database, sender and origin.

Each request has a private 30-day link. The first form submission records a response. Record phone or mailbox replies manually. After seven days unanswered requests appear under Följ upp. Reminders use the original expiry. Close a request to revoke access or start a replacement. An uncertain send can be retried with the same provider idempotency key within 23 hours. Check provider status before opening a replacement.

Check quantities, pack sizes and currency. Net costs are in EUR per lot. For ingredients and bulk goods fill in the finished yield and additional cost per selling unit. Only after admin approval does the server replace purchasing data and publish the recalculated 35% floor, including a possible decrease. Earlier order totals are unchanged. Customer freight, payment fees and overhead are excluded.
