# CLAUDE.md - Loto 7/39 Web App Guidelines

This file serves as the source of truth for Claude Code regarding development commands, code styling, and design systems for the Serbian Loto 7/39 project.

---

## 1. Development Commands

Use these exact commands when managing the project via terminal:

- **Install Dependencies:** `npm install` (or `bun install` / `yarn install` depending on lockfile)
- **Run Development Server:** `npm run dev`
- **Build Project:** `npm run build`
- **Lint Code:** `npm run lint`
- **Update Official Draw History:** `npm run scrape` — incrementally fetches new Loto 7/39 results from the State Lottery of Serbia and merges them into `data/lotoHistory.json` (never duplicates or overwrites existing entries). Safe to re-run any time; run it periodically (e.g. before a deploy) to keep historical stats current.
- `npm run dev` also serves `/api/history` and `/api/register-beta` locally via Vite middlewares (see section 6a) that mirror the real Cloudflare Pages Functions in `functions/api/` — no `wrangler pages dev` needed for local testing. Note: like any Vite dev server, `npm run dev` serves every file under the project root (source files, `data/`, `CLAUDE.md`, etc.) as a raw static asset over HTTP by default — this is standard Vite dev-mode behavior, not something specific to this app, and does not carry over to `vite build`/production.
- **Hosting:** Cloudflare Pages (not Vercel). `npm run build` output (`dist/`) is the static site; `functions/` is auto-detected by Cloudflare Pages as serverless Functions with no separate build step or config file needed.

---

## 2. Tech Stack & Architecture

- **Framework:** React (Vite / Next.js - _adjust based on your setup_)
- **Styling:** Tailwind CSS (Utility-first, responsive grid system)
- **Icons:** Lucide React
- **Localization:**
  - All source code (variables, functions, comments) must be in **English**.
  - All user-facing UI copy, labels, and text must be strictly in **Serbian (Latin script)**.
  - No hardcoded UI strings in components — everything renders through the `t()` translation function. See "Localization / i18n System" below.

---

## 2a. Localization / i18n System

All user-facing copy lives in `src/locales/sr.json` (nested by feature namespace: `header`, `actions`, `grid`, `stats`, `aiAdvisor`, `ticketHistory`, `globalStats`, `officialDraws`, `footer`, `legal`, `paywall`, `pricing`, `checkout`) and is accessed through a lightweight custom i18n layer rather than a third-party library — kept intentionally tiny since the app only ships one locale today.

- **Engine:** `src/utils/i18n.js` exports `TranslationProvider` (wraps the app in `main.jsx`) and `useTranslation()`, which returns `{ t, tList, locale, setLocale }`.
- **Usage:** `const { t } = useTranslation(); t('stats.sumLabel')`. Dot-path keys resolve through the nested JSON.
- **Interpolation:** `t('grid.lockedCount', { locked: 3, total: 7 })` replaces `{{locked}}`/`{{total}}` placeholders in the JSON string. If a key needs to wrap part of its text in JSX (e.g. an inline `<code>npm run scrape</code>` block), call `t()` with no vars and `.split('{{command}}')` the raw string to get the prefix/suffix around the element — see `DrawHistoryTable.jsx` / `NumberFrequencyPanel.jsx`.
- **List-type copy:** `tList('pricing.tiers.premium.features')` resolves to an array of strings rather than a single interpolated string — used for feature bullet lists (`Pricing.jsx`, `CheckoutModal.jsx`'s benefits list). `t()` only ever returns strings by design; `tList()` is the separate escape hatch for arrays rather than special-casing arrays through `t()`.
- **Missing keys:** resolve to the key itself (with a `console.warn` in dev) rather than crashing, so a typo'd key fails loudly but doesn't break the page.
- **Adding a language:** create `src/locales/en.json` with the same key shape, import it in `i18n.js`, and add it to the `MESSAGES` map — no component changes needed since they all already read through `t()`. `TranslationProvider`'s `setLocale` is already wired to support runtime switching once a second locale exists.
- **Grammar note:** `DrawHistoryTable.jsx`'s `hitsLabel()` still contains the Serbian genitive declension logic (3-4 hits → singular "pogotka", 5+ → plural "pogodaka") in code, since that's a plural-form rule tied to the count rather than static copy — it just pulls the two template strings (`officialDraws.hitsLabelSingular`/`hitsLabelPlural`) from the locale file instead of hardcoding them.

---

## 2b. Client-Side Routing & Legal Pages

Legal compliance content (Privacy Policy, Disclaimer) lives on standalone routes, not modals — this was migrated off the original `DisclaimerModal` approach so each page is linkable/shareable and can be opened in a new tab from `CheckoutModal.jsx` without losing in-progress form state.

- **Router:** `src/utils/router.js` — a minimal custom `RouterProvider`/`useRouter()`/`Link` built on the History API (`pushState`/`popstate`), in the same spirit as the custom i18n layer: with only 3 routes (`/`, `/privacy`, `/disclaimer`) a full router dependency isn't worth the bundle weight. `Link` renders a real `<a href>` (so ctrl/cmd-click and `target="_blank"` still behave like a normal link) and only intercepts plain left-clicks to route client-side via `navigate()`.
- **Route table:** `src/AppRoutes.jsx` (rendered by `main.jsx` inside `RouterProvider`) is the only place path-to-page mapping happens — `/privacy` → `PrivacyPage`, `/disclaimer` → `DisclaimerPage`, everything else → `App` (the main generator UI). Kept in its own file rather than inlined in `main.jsx` because a component defined in the entry file with no exports trips `react-refresh/only-export-components`.
- **Pages:** `src/pages/PrivacyPage.jsx` / `DisclaimerPage.jsx` are thin wrappers around the shared `src/components/LegalPageLayout.jsx` (light-themed card, "Nazad na početnu" back-link, `window.scrollTo(0, 0)` on mount) — each just supplies a title and its `sr.json` section-key list under the `legal.privacy.sections.*` / `legal.disclaimer.sections.*` namespaces.
- **SPA fallback:** `public/_redirects` (`/*  /index.html  200`) makes Cloudflare Pages serve `index.html` for direct navigation/hard-refresh on `/privacy` or `/disclaimer` instead of 404ing — Vite's dev server already does this automatically, but the static production host needs it spelled out.
- **Footer & CheckoutModal integration:** `Footer.jsx` links directly to `/privacy` and `/disclaimer` (no more modal-open state in `App.jsx`). `CheckoutModal.jsx`'s signup form renders `legal.termsNote` (split on the `{{privacyLink}}` placeholder, same split-and-wrap pattern as section 2a) with the `legal.privacyLinkText` portion as a `Link to="/privacy" target="_blank"` — opening in a new tab so a user mid-signup never loses their typed email.

---

## 3. Strict Design System (Light Theme Only)

Do not write or refactor components into dark mode. The UI must feel premium, clean, and trustworthy (fintech/lifestyle aesthetic).

- **Background:** Soft light-gray (`bg-slate-50` or `bg-slate-100/50`)
- **Cards/Containers:** Crisp white with micro-shadows (`bg-white border border-slate-100 shadow-sm`)
- **Primary Color:** Trustworthy Royal Blue (`text-indigo-600` / `bg-indigo-600`)
- **Accent Color:** Warm Gold/Amber (`text-amber-500` / `bg-amber-500`) for winning numbers and highlights
- **Typography:** Modern sans-serif, crisp hierarchy

---

## 4. Responsive & Layout Constraints

Before committing any frontend changes, ensure they meet these responsive criteria:

- **7 Balls Row:** On screens `< 400px`, the 7 balls must gracefully wrap into a balanced two-row layout or scale down (`scale-90` to `scale-95`). They must never cause horizontal scrolling.
- **1-39 Number Grid:**
  - **Mobile:** 5 or 6 columns (`grid-cols-6`). Minimum tap target size of 42px (`w-10 h-10`).
  - **Desktop:** 10 columns (`md:grid-cols-10`).
- **Layout Flow:**
  - **Mobile:** Single vertical stack (Header -> Balls -> Grid -> Stats -> History).
  - **Desktop (`lg`):** Split-screen layout. Main game elements occupy 8 columns, while Statistics and History sidebars occupy 4.

---

## 5. UI Behaviors & State

- **Rolling Animation:** When "Generiši" is clicked, trigger a ~1.2s rapid number rolling animation inside the balls.
- **Locking:** Users must be able to click numbers to lock them, forcing the generator to only fill the empty slots randomly.
- **Calculations:** Live calculation of even/odd ratio, total sum, and high/low distribution of current numbers.

---

## 6. Official Draw History & Data Source

Historical Loto 7/39 results come from the State Lottery of Serbia (lutrija.rs), scraped into a local, version-controlled JSON file. As of the tier-gated history feature (section 6a), this file is **server-only** — it lives outside `src/`, is never imported by client code, and is only read by the Cloudflare Pages Function and the scraper script. The frontend fetches it over HTTP from `/api/history`.

- **Data file:** `data/lotoHistory.json` (project root, sibling to `src/` and `functions/` — not inside `public/`, so `vite build` never copies it into `dist/`) — an array of records, sorted oldest-first:
  ```js
  {
    round: 56,               // resets yearly, see quirk below
    date: "2026-07-14",
    numbers: [1, 4, 7, 20, 27, 29, 39],       // main Loto 7/39, 7 ascending ints (1-39)
    lotoPlusNumbers: [4, 5, 6, 11, 12, 18, 28], // Loto Plus draw, 7 ascending ints; [] if unavailable
    joker: "460163",          // 6-digit Joker number as a string; "" if unavailable
    lotoPrizes: [              // Struktura dobitaka (Loto), ordered 7 -> 3 hits
      { hits: 7, winners: 0, amount: 0 },
      { hits: 6, winners: 5, amount: 646227 },
      // ...down to hits: 3
    ],
    jackpotWon: false,        // derived: true when the hits:7 lotoPrizes row has winners > 0
    jokerPrizes: [             // Struktura dobitaka (Joker) - tier count varies by date, see below
      { hits: 6, winners: 0, amount: 0 },
      { hits: 5, winners: 1, amount: 500000 },
      { hits: 4, winners: 17, amount: 50000 },
    ],
    jokerJackpotWon: false,    // derived: true when the hits:6 jokerPrizes row has winners > 0
  }
  ```
  `lotoPlusNumbers`/`joker`/`lotoPrizes`/`jokerPrizes` fall back to empty (`[]`/`""`/`[]`/`[]`) if the upstream API omits them for a given round.
- **Scraper:** `scripts/scrapeLotoResults.mjs`. Two modes:
  - `npm run scrape` (no args) — incremental: fetches only the date range since the last stored draw and appends new records. Never rewrites or duplicates existing ones. If the record schema itself changes, this won't backfill old rows with new fields — reset the file to `[]` and re-run to fully repopulate.
  - `node scripts/scrapeLotoResults.mjs --start=YYYY-MM-DD --end=YYYY-MM-DD` — backfill: fetches an explicit range regardless of what's already stored (used to backfill 2024-2025; the data file currently spans 2024-01-05 through the present, 263 draws as of this writing). Same merge path as incremental (dedupe by `date`, then full re-sort ascending), so it's safe to run with a range that lands before, after, or overlapping existing data.
- **Upstream source:** `https://www.lutrija.rs/rezultati` is a Blazor WebAssembly app — results are **not** present in the static HTML, so scraping the page directly won't work. The underlying data comes from an internal REST endpoint, found by extracting string constants out of the compiled client assembly (`_framework/ILPlatform.Client.*.wasm`) and probing routes:

  ```
  POST https://www.lutrija.rs/api/results
  Content-Type: application/json

  { "game": "LOTO", "startDate": "YYYY-MM-DD", "endDate": "YYYY-MM-DD", "page": 1, "pageSize": 100, "lang": "sr-Latn-RS" }
  ```

  No authentication is required. The response shape is `{ data: [...], TotalCount, TotalPages, Err }`, where each entry has `Round`, `Date`, `LotoNumbers` (7 numbers), `LotoPlusNumbers` (7 numbers), `JokerDigits` (6 digits), `LotoPrizes` (array of `{ Category, Winners, Amount }`, always 5 tiers, hits 7 down to 3 — consistent across the entire 2024-2026 dataset), and `JokerPrizes` (same shape, but tier count **varies by date**: draws from 2024-01-05 through 2024-11-29 only report 1 tier ("Joker 6"); draws from 2024-12-03 onward report all 3 ("Joker 6"/"Joker 5"/"Joker 4"). This is a real change in what the lottery itself reports, not a scraper bug — confirmed by inspecting the raw API payload directly for a 1-tier date. There is no "Joker 3/2/1" data anywhere, at any date. `Category` strings use inconsistent Serbian plural/genitive grammar and put the hit-count digit at different ends ("7 pogodaka" leads with it, "Joker 6" trails with it), so the scraper's `toPrizeEntries()` matches a digit at either end and the UI re-derives the label itself; see `hitsLabel()` in `DrawHistoryTable.jsx`. `PrizeTable` in `DrawHistoryTable.jsx` already renders whatever tiers are present, so 1-tier Joker rounds display correctly with no additional handling needed.

- **Important quirk:** the API's `Round` ("kolo") number **resets to 1 every calendar year**, so it is not a safe unique key on its own — the scraper de-duplicates by draw `date` instead.
- **No jackpot rollover figure:** when a jackpot tier (`hits: 7` for Loto, `hits: 6` for Joker) has `winners: 0`, the API also reports `amount: 0` for that tier — it does not expose a "carried over to next round" total anywhere in the payload. The UI shows a plain "Sedmica nije izvučena" / "Šestica nije izvučena" badge in that case rather than a fabricated rollover amount.
- **Stats helpers:** `getRankedFrequency(history)` and `getFrequencyStats(history, topCount)` in `src/utils/lotoHelpers.js` compute hot/cold number frequency and average sum/even-odd distribution from this data (based on `numbers` only). `formatCurrency(amount)` formats RSD prize amounts with Serbian locale grouping. UI: `DrawHistoryTable.jsx` (expandable draw list with Loto Plus balls, Joker badge, and a Loto/Joker tab-switched prize-structure table) and `NumberFrequencyPanel.jsx` (hot/cold bars + summary).

---

## 6a. History API, Early Bird Beta & Free-Tier Preview Paywall

Backend runs as **Cloudflare Pages Functions** (`functions/api/`), not Vercel — the project migrated off Vercel entirely; there is no `api/` directory anymore. Cloudflare Pages auto-detects `functions/` at deploy time with no separate build step or config file: any `functions/api/<name>.js` exporting `onRequest<METHOD>` becomes `https://<site>/api/<name>`.

**Cloudflare Functions run on the Workers runtime (V8 isolates), which has no filesystem access at request time** — this is the key difference from the old Vercel Node functions and shaped how the code is structured:

- **`functions/api/history.js`** — `GET /api/history`. Reads `x-user-tier` from request headers (`free` | `premium` | `pro`; anything else/missing is treated as `free`) via `onRequestGet(context)` / `context.request.headers.get(...)`, returns `{ draws, total, tier }` as a `Response`. Free tier gets the data file's *last* 10 entries (it's oldest-first, so that's `slice(-10)`, the *most recent* draws — not `slice(0, 10)`, which would return the oldest ones). Premium/Pro get the full array.
- **`functions/api/_lib/getHistoryPayload.js`** — imports `data/lotoHistory.json` directly as an ES module (`import lotoHistory from '../../../data/lotoHistory.json'`). Since Workers can't read files at runtime, static data has to be inlined into the compiled Worker script at build time instead — Cloudflare's Functions bundler (esbuild, via Wrangler) does this automatically for JSON imports. That compiled script is never served to clients (only its HTTP responses are), so this preserves the exact same guarantee as before: a free-tier browser only ever receives the sliced JSON, never the full dataset.
- **`functions/api/_lib/historySlicer.js`** — the actual tier-slicing rule (`sliceHistoryForTier(history, tierHeader)`), kept free of any import/fs mechanics so it's shared verbatim by both `getHistoryPayload.js` (JSON-import-based, for the real Cloudflare Function) and the Vite dev middleware (`fs`-based, for `npm run dev` — see below). Only the "how do I get the array" part differs per environment; the slicing logic itself has one implementation.
- **Files/folders prefixed with `_` under `functions/`** are excluded from Cloudflare Pages' file-based routing (same convention Vercel uses under `api/`) — `_lib` is shared code, never its own route.
- **Local dev:** `vite.config.js` registers two dev-server middlewares (`/api/history`, `/api/register-beta`) that mirror the real Functions' behavior, so `npm run dev` works standalone with no Cloudflare tooling installed. They read `data/lotoHistory.json` via Node `fs.readFileSync` directly (rather than transitively importing the JSON through `functions/api/_lib/getHistoryPayload.js`) to avoid relying on Vite's config-loader JSON-import behavior, which isn't guaranteed the same way Wrangler's esbuild bundling is — both paths call the same `sliceHistoryForTier()`, so the actual business logic can't drift between dev and production even though the I/O differs.
- **Frontend:** `src/hooks/useOfficialHistory.js` — `useOfficialHistory(userTier)` fetches `/api/history` on mount and whenever `userTier` changes, returning `{ draws, total, isLoading }`. `App.jsx` is the only place this is called; passed down to `DrawHistoryTable.jsx` and `NumberFrequencyPanel.jsx`.
- **Free-tier upsell banner:** `DrawHistoryTable.jsx` renders a fade-to-white gradient over decorative placeholder rows (never real draw data — the real hidden rows never reach the client at all) with a glassmorphic "Postani Premium" CTA, shown only when `userTier === 'free'` and `totalDraws > draws.length`.
- **Mock-data-swap hardening (`AITicketAdvisor.jsx`, `NumberFrequencyPanel.jsx`):** a CSS-only blur is trivially defeated via devtools. Both components take a `userTier` prop and, when `userTier === 'free'`, take an early-return branch that renders a fully hardcoded static template *without ever calling* `getTicketRating()` / `getFrequencyStats()`. The real computed result never exists in that render, so there's nothing sensitive for devtools to reveal even with the blur wrapper removed.

### Early Bird Beta signup (`functions/api/register-beta.js`)

- **`POST /api/register-beta`**, body `{ email }`. Validates the email format, then forwards `{ email }` to a Google Apps Script webhook URL (which appends it to a Google Sheet) read from the `GOOGLE_SHEET_WEBHOOK_URL` environment variable — set in the Cloudflare Pages dashboard (Settings → Environment variables), **not committed anywhere in this repo**.
- **Robustness:** the whole handler body is wrapped in one top-level `try/catch` — malformed JSON, a missing/invalid email, a webhook that returns non-2xx, or any unexpected exception all resolve to a JSON `Response` (never an unhandled-exception platform error). A failed webhook fetch returns `500` with the real HTTP status + response body snippet from Google in the `error` message (e.g. `"Server Error: Google Sheets webhook returned HTTP 403: ..."`) instead of a generic `webhook_failed` string — the goal is that a broken webhook is diagnosable from the response body alone, without needing server-side log access.
- **`functions/api/_lib/registerBeta.js`** — shared `isValidEmail()` + `registerBeta(email, webhookUrl)`. Treats an unset **or placeholder-looking** webhook URL (contains `"YOUR_"`) as "not configured yet" and returns `{ success: true, mock: true, warning: '...' }` instead of failing — this is what makes local dev, and any deploy made before the env var is set to a real URL, still work end-to-end. Explicitly passes `redirect: 'follow'` to `fetch()` since Google Apps Script Web Apps respond via a 302 redirect to the actual content (this is fetch's default behavior anyway, but it's spelled out rather than silently relied on). Gracefully handles Apps Script replying with plain text instead of JSON on success.
- **Local dev:** the Vite middleware for this route reads `process.env.GOOGLE_SHEET_WEBHOOK_URL` (plain Node env, e.g. from a `.env` file or the shell) and calls the same `registerBeta()` — unset by default locally, so you get the mock-success fallback out of the box. Mirrors the same top-level try/catch and error-message shape as the real function.
- **Frontend flow:** `CheckoutModal.jsx` — opened from `Pricing.jsx` (any paid tier CTA) — is the Early Bird signup form, not a payment flow. Title/subtitle/benefits list ("Pristup istoriji dužoj od 2 godine", hot/cold numbers, AI Analiza Tiketa) all come from `sr.json`'s `checkout` namespace. On successful `POST /api/register-beta`, it calls `onSignupSuccess()`, which `App.jsx` wires to `setUserTier('premium')`, then shows a success state with a "Započni igru" button that closes the modal. There is no separate "Pro" outcome — the beta grants full Premium access to anyone who signs up, regardless of which pricing card they clicked through from.
- **`userTier` persistence:** `App.jsx` initializes `userTier` from `localStorage` (key `userTier`, one of `free`/`premium`/`pro`; anything else defaults to `free`) and writes it back on every change via a `useEffect`. This survives page reloads but is still plain client-side state with **no auth and no server-side enforcement** — anyone can open devtools and run `localStorage.setItem('userTier', 'premium')`, or just call `/api/history` directly with `x-user-tier: premium`, to get full access today. That's an acceptable gap for a personal/beta project but would need real auth + a server-side session-to-tier lookup before this could gate anything of real value.
