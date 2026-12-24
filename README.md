# Mummi Service Portal

A polished, responsive IT self-service dashboard for **Mummi Service Portal**. Every internal service
lives on a clean card; click one and it opens in a new tab. A built-in edit mode lets anyone manage
the catalog (add, edit, delete, drag to reorder, pick an icon and accent) with every change saved
to a local SQLite database.

Built with zero frontend build steps: hand-written HTML, CSS and ES modules, bundled local fonts
(Inter + Plus Jakarta Sans) and inline SVG artwork. The only runtime dependency is Express 5;
persistence uses Node's built-in `node:sqlite` (`DatabaseSync`).

## Quick start

Requires **Node.js 22.5 or newer**.

```bash
npm install
npm start
```

Open <http://127.0.0.1:3000>.

| Command | What it does |
| --- | --- |
| `npm start` | Starts the portal on `http://127.0.0.1:3000` |
| `npm run dev` | Same, with `node --watch` auto-restart |
| `npm test` | API, persistence and static-serving tests (`node:test`) |
| `npm run test:e2e` | Full browser E2E suite (local Chrome via `playwright-core`) + screenshots |
| `npm run test:all` | Runs both suites |

Environment variables: `PORT` (default `3000`), `HOST` (default `127.0.0.1`),
`MUMMI_DB_PATH` (default `data/mummi.db`).

On first launch the database is seeded with three working demo services:

| Display Name | Address | Icon | Accent |
| --- | --- | --- | --- |
| IT Help Desk | `/services/it-help-desk` | headset | azure |
| Password & Access | `/services/password-access` | key | amber |
| Network & Systems | `/services/network-status` | pulse | emerald |

Seeding happens only once (tracked in SQLite), so emptying the catalog and restarting does not bring
the demos back. Internal `/services/...` addresses are served by a bundled destination page; the three
demo paths get rich offline pages, other internal paths get a friendly fallback page.

## Features

- **View mode** — the dashboard renders each service as a real link (`target="_blank"`,
  `rel="noopener noreferrer"`). Clicking a card opens its destination in a new tab.
- **Configure button** — toggles edit mode. In edit mode cards become editable tiles with an
  **Edit** action (or click the tile), a **trash** button and a **drag grip** for reordering, plus
  an **Add service** tile/button.
- **Drag to reorder** (press Escape to cancel a drag) — in edit mode, drag a card's grip to drop it before or after another card (with a
  drop indicator and floating ghost), or focus the grip and use arrow keys / Home / End. The full
  order is saved to SQLite immediately and restored on reload; a failed save rolls the cards back
  with an error toast.
- **Add / edit dialog** — validates Display Name and Address inline as you type (and again on the
  server), mirrors server normalization (whitespace collapse, bare domains become `https://...`),
  shows a live card preview icon, and offers optional **icon** (50 choices, including AI/agent and
  software icons) and **accent** pickers with keyboard arrow-key navigation. Icons are inferred from
  the name (e.g. "Expense Reports" → chart, "Docker Container" → container) until you pick one
  manually.
- **Safe addresses** — only `http(s)://` URLs and internal `/paths` are accepted. `javascript:`,
  protocol-relative `//host`, credentials in URLs, spaces and control characters are rejected.
  Internal paths must start with a single `/`.
- **Delete flow** — trash button (or "Delete service" inside the edit dialog) opens a confirmation
  dialog with a safe default focus ("Keep service"), then removes the service with a toast.
- **Empty state** — when the catalog has no services, view mode shows an inviting empty state with
  an "Add your first service" button.
- **Responsive** — 4-column desktop grid, centered 2-column tablet grid, compact 2-column phone grid
  with touch-friendly controls, mobile-safe dialogs and no horizontal overflow at 390 / 768 / 1024 / 1440.
- **Motion** — staggered card entrance, hover elevation, dialog entrance/exit, toast slide, and full
  `prefers-reduced-motion` support.
- **Resilient** — loading skeletons while the catalog loads, an offline panel with "Try again" if the
  API is unreachable, and an error toast if a mutation fails.
- **Accessible** — semantic landmarks, skip link, focus-visible rings, focus restoration after dialogs,
  `aria-live` counts/toasts, labelled icon/theme radio groups and Escape/backdrop dismissal.
- **No external requests** — fonts, icons, favicon and images are all served locally under a strict
  Content-Security-Policy (`default-src 'self'`).

## Project structure

```
server.js                 Entry point: starts Express on HOST/PORT with MUMMI_DB_PATH
src/
  app.js                  Express app: security headers/CSP, API routes, static files, /services/:slug, 404
  store.js                SQLite-backed service store (node:sqlite DatabaseSync) + demo seeding
  validation.js           Server-side normalization & validation for service payloads
  catalog.js              Shared icons, themes, limits, demo seeds, icon inference rules
public/
  index.html              Dashboard shell, add/edit dialog and delete confirmation dialog
  service.html             Destination page for internal /services/... addresses
  404.html                Branded 404 page
  js/
    app.js                Dashboard state, rendering, edit mode, dialogs, validation, toasts
    api.js                Fetch wrapper with typed ApiError details
    icons.js              Icon/theme metadata, inline SVG sprite, icon inference mirror
    service.js            Bundled demo destination pages + fallback content
  css/
    tokens.css            Design tokens, bundled @font-face rules, accent themes, base/reset
    app.css               Header, hero, workspace, service cards, add tile, skeletons, empty state
    overlays.css          Modal dialogs, form fields, pickers, confirmation, toasts
    responsive.css        Breakpoints (1120 / 900 / 720 / 640 / 600 / 520 / 420 / 359) + reduced motion
    service.css           Destination page styling
  assets/
    favicon.svg
    fonts/                Bundled Inter + Plus Jakarta Sans woff2 files
data/mummi.db             Created at runtime (gitignored)
tests/
  api.test.js             API/store/static/validation/security tests
  e2e.mjs                 Playwright E2E suite (spawns a real server on a temp database)
  shots/                  Screenshots produced by the E2E run (gitignored)
```

## API

All responses are JSON. Errors use `{ "error": { "code", "message", "fields"? } }`. Write requests
must send `Content-Type: application/json` (otherwise `415`).

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/health` | `{ status, database, storage, serviceCount, uptimeSeconds, timestamp }` |
| `GET` | `/api/services` | `{ services: Service[], count }` ordered by `position` |
| `GET` | `/api/services/:id` | `{ service }` or `404 NOT_FOUND` |
| `POST` | `/api/services` | Create from `{ displayName, address, icon?, theme? }` → `201 { service }` |
| `PUT` | `/api/services/:id` | Replace display name, address, icon, theme → `{ service }` |
| `PATCH` | `/api/services/:id` | Partially update provided fields → `{ service }` |
| `DELETE` | `/api/services/:id` | Remove a service → `204 No Content` |
| `PUT` | `/api/services/order` | Save the full order `{ order: ServiceId[] }` → `{ services, count }`; `422` on invalid input, `409 ORDER_CONFLICT` if the catalog changed |

A `Service` looks like:

```json
{
  "id": "svc-help-desk",
  "displayName": "IT Help Desk",
  "address": "/services/it-help-desk",
  "icon": "headset",
  "theme": "azure",
  "position": 0,
  "createdAt": "2026-01-01T00:00:00.000Z",
  "updatedAt": "2026-01-01T00:00:00.000Z"
}
```

Validation rules:

- `displayName`: required string, whitespace collapsed and trimmed, max 48 characters, must be
  unique (case-insensitive) → `409 DUPLICATE_NAME` with `fields.displayName`.
- `address`: required string, trimmed, max 500 characters, no whitespace/control characters. Accepts
  absolute `http(s)://` URLs (a bare domain like `intranet.example.com` is normalized to
  `https://intranet.example.com/`) or internal paths starting with a single `/`. Rejects
  `javascript:`, `//protocol-relative`, embedded credentials and malformed values → `422 VALIDATION_ERROR`
  with per-field messages in `fields`.
- `icon`: optional, one of the 50 IDs listed in `src/catalog.js` / `public/js/icons.js` — the
  original 10 (`headset`, `key`, `pulse`, `ticket`, `book`, `mail`, `cloud`, `chart`, `shield`,
  `layers`) plus 40 AI/agent and software icons (`bot`, `spark`, `brain`, `chip`, `terminal`,
  `code`, `git`, `pull-request`, `api`, `webhook`, `database`, `server`, `container`, `cluster`,
  `pipeline`, `workflow`, `automation`, `scheduler`, `test`, `bug`, `deploy`, `logs`, `search`,
  `vector`, `prompt`, `model`, `training`, `chat`, `voice`, `vision`, `document`, `rag`, `tool`,
  `memory`, `guardrail`, `plugin`, `sandbox`, `queue`, `cache`, `web`) — inferred from the name on
  create when omitted.
- `theme`: optional, one of `azure`, `amber`, `violet`, `emerald`, `rose` (defaults to `azure`).

Static routes: `/` serves the dashboard, `/services/:slug` serves `service.html` for any slug,
unknown paths return the branded `404.html` with status `404`.

## Persistence

Services are stored in SQLite via Node's built-in `node:sqlite` driver:

- Table `services (id TEXT PRIMARY KEY, display_name TEXT NOT NULL COLLATE NOCASE UNIQUE, address TEXT NOT NULL, icon TEXT NOT NULL, theme TEXT NOT NULL, position INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL, updated_at TEXT NOT NULL)` with index `idx_services_position (position, created_at, id)`; databases created before ordering existed get `position` added automatically on startup.
- Table `meta (key TEXT PRIMARY KEY, value TEXT NOT NULL)` with a `seeded` marker so demo data is
  inserted only once, on a brand-new database.
- Data survives browser refreshes, server restarts and deleting every service.
- Override the database location with `MUMMI_DB_PATH` (used by the test suites to isolate state).

## Testing

```bash
npm test          # 18 API / store / static tests
npm run test:e2e  # 10 end-to-end browser checks + screenshots in tests/shots/
```

The E2E suite spawns the real server with a temporary SQLite database and drives local Chrome
(`CHROME_PATH` overrides discovery; falls back to Edge/Chromium). It covers initial render and
bundled fonts, new-tab destinations for all three demos, edit-mode toggling, add/edit/delete flows
with validation and duplicate errors, icon inference and pickers, link rendering and reload
persistence, server restart without reseeding, responsive layouts at 1440/1024/768/390, mobile
dialogs, drag and keyboard reordering with persistence, console errors and failed requests.
