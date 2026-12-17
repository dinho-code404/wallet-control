# Hamyon — Product Brief Addenda

Append these two specification blocks to the original Hamyon brief. They override earlier
decisions where they conflict.

## 1. Design update — Light "Ice Blue" (default theme)

Default theme is now a LIGHT "Ice Blue" frosted-glass theme (reference: a clean SaaS dashboard
with pale blue translucent panels, soft white cards, thin white borders, very soft shadows,
rounded 20–24 px corners). Dark theme stays as a secondary variant.

- Background: soft light-blue gradient with a few large blurred color blobs (sky, lilac, mint).
- Cards: `rgba(255,255,255,0.55)`, `backdrop-filter: blur(20px)`, `1px solid rgba(255,255,255,0.8)`,
  `box-shadow: 0 8px 32px rgba(70,120,200,0.12)`.
- Accent: blue. Income: green. Expense: coral-red. Text: deep navy, never pure black.

### Layout (desktop, 3-column shell + sectioned content)

1. Narrow floating icon rail (far left): user avatar on top, icon buttons (home, operations,
   stats, settings, notifications), and at the bottom small colored circles for the user's
   accounts (Uzcard, Humo, Cash).
2. Wide glass sidebar: logo "Hamyon", section label "ASOSIY", menu items:
   - Bosh sahifa (expandable submenu: Faollik, Statistika, Hisobotlar)
   - Operatsiyalar (with a small red count badge for uncategorized items)
   - Byudjet, Maqsadlar, Saqlangan

   Below: section "SO'NGI HISOBLAR" with a list of accounts (colored dot, name, balance).
3. Top bar: large glass search input ("Operatsiya qidirish..."), notification bell, quick "+".
4. Content grid (dashboard), clearly separated glass cards:
   - Row 1: Greeting card ("Salom, {name}", total balance with count-up) | Kirim card (number,
     green sparkline, +% vs last month) | Chiqim card (number, red sparkline, −% vs last month)
   - Row 2 (wide): "Oxirgi operatsiyalar" table: checkbox, name, date, category pill (colored),
     account, receipt attachment chip, amount (green/red). Has "Hammasi" link and inner scroll.
   - Row 3: "Byudjet ogohlantirishlari" scrollable list with progress bars and warning dots.
   - Row 4: two cards side by side: "Kategoriyalar bo'yicha" (donut + legend with values) and
     "Oylar bo'yicha" (bar/area chart).
5. Each card has a small title (uppercase, muted), an action link at top right ("Hammasi"), and
   consistent padding.

### Responsive

- Tablet: icon rail hidden, wide sidebar collapses to icons.
- Mobile: sidebars replaced by a bottom glass tab bar; cards stack in one column; quick-add as a
  floating button.

### Phase changes

- PHASE 1 builds exactly this shell (icon rail, wide sidebar with submenu, top search bar,
  responsive behavior) with placeholder cards.
- PHASE 4 fills the dashboard grid above with real data and sparklines.

## 2. Draggable sliding pill — segmented tab bar

**Component:** a segmented tab bar (iOS/macOS style) with tabs and a colored "pill" indicator
behind the active tab.

**Bug:** the active tab's button sits visually on top of the pill (same stacking area), so
mousedown/touchstart events land on the button instead of the pill. Pressing and dragging on the
active (colored) tab does nothing — the pill never moves with the pointer.

**Required fix:**

1. Attach a single `pointerdown` / `pointermove` / `pointerup` listener to the tab bar
   CONTAINER (not the pill), so the button and pill share one hit region.
2. On `pointerdown`, detect the pressed tab via `event.target.closest('.tab')` and its index.
3. Only start a drag if the pressed tab is the CURRENTLY ACTIVE tab. Pressing an inactive tab is
   a normal click that switches instantly (no drag).
4. Use `element.setPointerCapture(pointerId)` on the container so move/up keep firing outside the
   bar bounds.
5. While dragging, update the pill's `translateX()` in real time, clamped inside the container
   padding, with a slight squash (`scaleY(0.94)`) for a gel feel.
6. On `pointerup` / `pointercancel`, snap to the tab whose centre is closest to the pill centre
   using spring/overshoot easing `cubic-bezier(.34,1.56,.64,1)`, plus a brief overshoot-squish
   (width +6%, `scaleY(0.9)`) that settles — the "slime" landing effect.
7. Track a `moved` flag: a plain click/tap must not run snap logic twice. A real drag must
   suppress the subsequent click so it cannot undo the snap.
8. Mouse and touch through the unified Pointer Events API only.

**Visual:** rounded pill container; active tab solid accent background with contrasting text
and icon; inactive tabs transparent with muted text; smooth colour transition.

### Implementation notes (Phase 0)

- Built in `src/components/ui/GlassTabs.tsx` with container-level pointer capture, live drag,
  nearest-centre snapping and a `pill-land` keyframe.
- The pill uses `--grad-primary`, which resolves to violet→cyan in dark and blue in light.
- The component also keeps arrow-key navigation and `role="tablist"` semantics.

## 3. Direction update (current implementation)

After reviewing both options, the **deep-space dark theme is the default** again; the Ice Blue
light theme remains available as a secondary variant. The layout was also simplified:

- One fixed glass **left sidebar** contains the logo, grouped sections (Asosiy, Boshqaruv,
  Resurslar), the user card, and links to Bosh sahifa, Operatsiyalar, Byudjet, Maqsadlar,
  Saqlangan, Statistika, Sozlamalar and the design catalogue.
- The top bar carries the page title, search, notifications, theme switch and quick add.
- Mobile replaces the sidebar with a slide-over glass drawer (Escape + backdrop close, scroll
  lock) instead of a separate icon rail.
- Phase 1 placeholder pages and a dashboard preview are wired to real routes; Phase 4 will fill
  the dashboard with live data and sparklines.


## 4. Liquid-glass engines (current implementation)

The interface now uses two complementary approaches to Apple's Liquid Glass:

1. **`LiquidGlass` (SVG refraction)** — `src/components/ui/LiquidGlass.tsx`.
   A displacement map is generated (vendored from `liquid-glass-react`, MIT) and applied with
   `feImage` + `feDisplacementMap` to a `backdrop-filter` layer. The centre stays clean while
   the rim bends and separates into RGB fringes. Pointer proximity adds elastic translation
   and directional squash. Used for the dashboard balance capsule and the catalogue demo.
2. **`FluidGlass` (WebGL2 lens)** — `src/components/ui/FluidGlass.tsx`, vendored verbatim from
   React Bits (MIT + Commons Clause). Renders a shaded glass object with dispersion, caustics,
   shadows and morphing between lens/blob/pill/torus/diamond. It is lazy-loaded and interactive
   in the catalogue (`08 — Suyuq shisha`); the decorative dashboard orb was removed because it
   read as an unwanted bubble.

Fallbacks: reduced motion disables the lean, `data-reduce-transparency="true"` replaces the
refraction with a solid surface, and the WebGL lens is decorative (the layout never depends on
it). Both engines are attributed in-file and in the README.
