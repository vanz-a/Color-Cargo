# Color Cargo — V1.0.1

An original, mobile-first hybrid-casual cargo sorting puzzle. Match cargo to trucks, manage a finite staging buffer, and unlock a cosmetic logistics fleet. Built in HTML5, CSS and modern JavaScript; no runtime dependencies, backend, account or paid service required.

## Play

The site is designed for GitHub Pages, served from the root of `main`. Once Pages is enabled, visit https://vanz-a.github.io/Color-Cargo/ . For local development, run `npm start` and open `http://localhost:8000/` (serve over HTTP rather than opening a file directly). Run `npm test` to validate the puzzle engine and levels.

## Rules and scope

- Tap one of three accessible front crates on the animated conveyor. The active trucks show color, symbol, capacity and the next truck. Matching cargo loads automatically, nonmatching cargo occupies one of five staging slots. Matching buffered cargo loads when a truck arrives.
- A full buffer is not instantly a loss: matching accessible crates can still ship. A jam occurs when no legal move remains. Unlimited identical retries, no timer, no energy or required purchases.
- 30 authored manifests and cargo orders (every fifth is a challenge), with tuned lane orders tested for solvability. After level 30, deterministic seeded generation validates candidates with the same game engine. A validated authored layout is used as a safety fallback if the generation budget is exhausted.
- Five optional coin boosters: Undo (75), Extra Storage (150), Reorganize (125), Express Delivery (200), Smart Sort (50). Start with 250 coins; first clear earns 50 or 100 for challenge, perfect earns 25 once per level, and every 10th first clear earns a 150 milestone. Replays do not farm first-clear rewards.
- Six cosmetic vehicles, company name/emblem/paint, optional distribution center after level 10 (300 coins). No cosmetic confers a gameplay advantage.
- Sound, vibration where supported, reduced motion, dark mode, symbol-coded colors, local versioned save, and installable/offline PWA. Local event log can be exported; no data sent remotely.
- Web release is entirely free; no actual advertising or payments. Native integration is deferred, with intended provider boundaries for rewarded ads and optional purchases and limited interstitials only between levels.

## Research-driven design rationale

The approved V1.0 design prioritizes a simple first interaction, satisfying visual feedback, short puzzle rounds, gradually expanding difficulty, occasional challenge levels, fair retries, and optional rather than mandatory meta-progression. For future monetization, keep opt-in rewarded assistance separate from free retries; do not paywall solvability. Measure level starts, clears, failures and booster use locally before deciding whether ads, purchases or larger expansion are worthwhile. This is a prototype for testing those hypotheses rather than evidence of achieved revenue or retention.

## Source layout

- `index.html`, `style.css`: responsive user interface and original vector/CSS visual assets.
- `src/appearance.js`: system theme preference and save migration.
- `src/vehicle-art.js`: distinctive vehicle models and detailed loading bays.
- `src/engine.js`: pure deterministic rules, booster actions and solver.
- `src/levels.js`: fixed level data and validated seeded generation.
- `src/app.js`: player state, menus, interaction, sound and local persistence.
- `sw.js`, `manifest.webmanifest`, icons: offline and installable web app.
- `tests/engine.test.js`: automated checks, including all 30 designed levels and 35 additional generated IDs.

## Deployment

Repository Settings → Pages → Build and deployment → Deploy from a branch → `main` / `(root)` → Save. The files require no build step. Browser and physical device acceptance checks should precede any native release.
