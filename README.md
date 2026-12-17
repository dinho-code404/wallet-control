# Hamyon

Personal finance tracker for Uzbekistan — a "liquid glass" interface built with Vite, React,
TypeScript, Tailwind CSS, Framer Motion and Zustand.

The full app is in place: dashboard, operations, budgets, goals, saved templates and
statistics, all backed by local browser storage. A living component catalogue is available at
`/design`.

## Run

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # strict type-check + production build
npm run preview    # preview the production build
npm run lint       # oxlint
```

Space Grotesk is loaded from Google Fonts. For fully offline development, self-host the font in
`public/fonts/` and update the `<link>` in `index.html`.

The app icon is the green wallet render in `public/favicon.png`, used as a PNG favicon and
Apple touch icon.

## What is here

- **Design tokens** — colours, radii, blur, shadows, spacing, motion and gradients in
  `src/styles/globals.css`, mapped into `tailwind.config.js`.
- **Deep-space dark theme** (default) with a light **Ice Blue** variant, animated aurora mesh, film
  grain, and a reduce-transparency fallback.
- **Glass system** — three glass levels with pointer-tracked specular highlights.
- **Two real liquid-glass surfaces**
  - `LiquidGlass` — edge refraction via an SVG displacement map over `backdrop-filter`,
    chromatic aberration at the rim and an elastic lean towards the pointer. Technique
    adapted from [liquid-glass-react](https://github.com/rdev/liquid-glass-react) (MIT).
    Used for the dashboard balance capsule and the catalogue demo.
  - `FluidGlass` — a WebGL2 glass lens with dispersion, shadows and shape morphing, vendored
    from [React Bits](https://reactbits.dev/components/fluid-glass) (MIT + Commons Clause).
    Code-split and used in the catalogue's interactive demo.
- **App shell** (`src/app/AppShell.tsx`) — fixed glass sidebar with sections and sub-navigation
  targets, mobile slide-over drawer, sticky top bar with search, notifications and quick add.
- **Pages** — dashboard (`/`) computed from real transactions; operations (`/operations`) with
  search, type/category/account filters and full add/edit/delete; budgets (`/budget`) with
  monthly category limits and automatic spend tracking; goals (`/goals`) with progress and
  contributions; saved templates (`/saved`) that create today's transaction in one tap;
  statistics (`/stats`) with income/expense dynamics, monthly bars, category share and
  insights; settings (`/settings`) with theme controls, JSON export/import and data reset.
  The design catalogue gains a **08 — Suyuq shisha** section showcasing both glass engines.
- **Data** — accounts, transactions, budgets, goals and templates live in a Zustand store
  persisted to `localStorage` (`hamyon-finance`). The app starts completely empty (0 so'm,
  no transactions); all data is created by the user. From settings you can download a branded
  `.hamyon` backup file (JSON inside, for re-import) or a human-readable CSV report that
  opens in Excel / Google Sheets.
  With Supabase configured, the same blob syncs to the cloud per user (see Deploy).
- **Onboarding** — on first visit a blocking welcome dialog asks for a display name, which is
  then used in the dashboard greeting and the sidebar profile card (changeable in settings).
- **Base components**
  - `GlassCard` (`components/ui/GlassCard.tsx`) — levels 1–3, sheen, hover liquid edge.
  - `GlassButton` — primary / glass / ghost / danger, sizes, loading, liquid edge.
  - `GlassInput` — icon, trailing slot, hint, error, focus ring.
  - `GlassModal` — portal, focus trap, Escape, scroll lock, spring entrance.
  - `GlassTabs` — draggable liquid pill with pointer capture and slingshot snap.
  - `GlassProgress` — liquid fill, auto warning/alert tones.
  - `GlassSwitch`, `GlassChip`, `ThemeToggle`, `AuroraBackground`, `Reveal`.
- **Theme controls** — theme + reduce transparency persisted with Zustand (`hamyon-settings`).
- **Design preview** — `/design` covers tokens, typography, glass layers, buttons, fields,
  navigation, progress, switches and the modal. All copy lives in `src/lib/i18n/uz.ts`.
- **Utilities** — money/date formatting, class names, pointer-glow helper.

## Structure

```
src/
  app/            AppShell, navigation config, ThemeSync
  components/ui/  glass primitives
  features/       dashboard, settings, section placeholders, design catalogue
  lib/            i18n, formatting, liquid pointer helper
  store/          Zustand settings store
  styles/         globals.css (all design tokens)
docs/BRIEF.md     Product addenda and implementation notes
```

## Deploy

The app is a static SPA — any static host works.

- **Vercel**: `vercel.json` rewrites every path to `index.html`. Import the repo, framework
  preset *Vite*, done.
- **Netlify** (recommended): `netlify.toml` is committed — build command `npm run build`,
  publish directory `dist`, Node 22, SPA rewrite (`/* -> /index.html`), immutable cache
  headers for `/assets/*` and basic security headers. Just connect the repo or drag the
  `dist` folder onto Netlify: the same rewrite also lives in `public/_redirects`.
- **Cross-device sync (optional)**: set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`
  (locally in `.env`, on Netlify under Site configuration → Environment variables) and run
  `supabase/schema.sql` once in the Supabase SQL editor. Users then sign in with
  email/password (or Google) and their data syncs between devices in real time. Without
  these variables the app runs fully local. Full guide: `docs/SUPABASE.md`.
- **Any static server**: serve `dist/` and fall back to `index.html` for unknown paths
  (SPA routing), otherwise deep links like `/operations` will 404.

Routes are code-split with `React.lazy`, so Recharts and the design catalogue only load on
demand. A basic `manifest.webmanifest` (icon: `public/favicon.png`) enables install prompts.

## Design decisions

- Default theme is the original **deep-space dark** glass look; the light **Ice Blue** theme is
  selectable in the top bar and in settings.
- Navigation lives in a single left glass sidebar (logo, section groups, account card) rather
  than the icon-rail + wide-sidebar experiment; mobile uses a slide-over drawer.
- The draggable tab pill uses the active accent gradient, which is sage→mint in dark and
  green in light.
- Liquid glass degrades safely: `prefers-reduced-motion` removes the elastic lean,
  `data-reduce-transparency` swaps the SVG refraction for a solid surface, and the WebGL lens
  is skipped below 640px. SVG displacement is strongest in Chromium; Safari/Firefox fall back
  to the frosted backdrop layer.
- Every surface honours `prefers-reduced-motion`; `data-reduce-transparency="true"` replaces
  backdrop blur with solid surfaces.

## Roadmap

- [x] Phase 0 — Foundation & design system
- [x] Phase 1 — App shell (glass sidebar, top bar, responsive nav)
- [x] Phase 2 — Data layer (localStorage persistence + seed data)
- [x] Phase 3 — Accounts & transactions (CRUD, filters, search)
- [x] Phase 4 — Dashboard grid with real data and sparklines
- [x] Phase 5 — Statistics (Recharts, period switch, insights)
- [x] Phase 6 — Budgets & goals
- [x] Phase 7 — Settings & data (export/import/reset)
- [x] Phase 8 — Polish & PWA (manifest, OG meta, code-splitting, SPA rewrites)

<!-- Screenshots will be added in Phase 8. -->
