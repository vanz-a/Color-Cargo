# Chroma Depot — V1.3.0

An original, mobile-first hybrid-casual cargo sorting puzzle. Match cargo to trucks, manage a finite staging buffer, and unlock a cosmetic logistics fleet. Built in HTML5, CSS and modern JavaScript; no runtime dependencies, backend, account or paid service required.

See the [VANZA style guide](VANZA.md) for the studio’s game icon and wordmark conventions.

## Play

The site is designed for GitHub Pages, served from the root of `main`. [Play Chroma Depot](https://vanz-a.github.io/Color-Cargo/) or open the [iPhone playtest](https://vanz-a.github.io/Color-Cargo/iphone-test.html). For local development, run `npm start` and open `http://localhost:8000/` (serve over HTTP rather than opening a file directly). Run `npm test` to validate the puzzle engine and levels.

## Home Screen and save continuity

This is the same game previously named Color Cargo. The site URL, manifest ID, start path, save key and backup format stay the same. Keep an installed copy with progress. If the old Home Screen icon remains after reopening online, first download the full save from Settings on that installed copy and verify the file in Files. Add the game from Safari again and check your level and coins. Import the file through Settings if needed. Keep the previous copy until you have confirmed the new one has your progress.

## Rules and scope

- Tap one of three accessible front crates on the animated conveyor. The active trucks show color, symbol, capacity and the next truck. Matching cargo loads automatically, nonmatching cargo occupies one of five staging slots. Matching buffered cargo loads when a truck arrives.
- A full buffer is not instantly a loss: matching accessible crates can still ship. A jam occurs when no legal move remains. Unlimited identical retries, no timer, no energy or required purchases.
- 30 authored manifests and cargo orders (every fifth is a challenge), with tuned lane orders tested for solvability. After level 30, deterministic seeded generation validates candidates with the same game engine. A validated authored layout is used as a safety fallback if the generation budget is exhausted.
- Five optional coin boosters: Undo (75), Extra Storage (150), Reorganize (125), Express Delivery (200), Smart Sort (50). Start with 250 coins; first clear earns 50 or 100 for challenge, three stars earn 25 on a first clear, and every 10th first clear earns a 150 milestone. Replays do not farm first-clear rewards.
- Six cosmetic vehicles, company name/emblem/paint, optional distribution center after level 10 (300 coins). No cosmetic confers a gameplay advantage.
- Sound, vibration where supported, reduced motion, dark mode, symbol-coded colors, local versioned save, and installable/offline PWA. Local event log can be exported; no data sent remotely.
- Web release is entirely free; no actual advertising or payments. Native integration is deferred, with intended provider boundaries for rewarded ads and optional purchases and limited interstitials only between levels.

## Research-driven design rationale

In 26 of the 30 original routes, no solution avoids the holding buffer. The old rule made three stars impossible there. Now a winning path sets an achievable limit on cumulative storage uses. A bounded search tightens that limit, so it may still allow some flexibility. Earn three stars at or below target without boosters, two above it without boosters, or one using a booster. Hint is free and has no effect on score. The hint solver prefers a three-star route when possible and falls back to a winning move. Search limits can prevent finding a hint.

### Evidence and design choices

- The [Cookie Cats experiment](https://diogomesquita.com/cookie-cats/) compared two progression gates. Day-seven retention was about 19.0% for level 30 and 18.2% for level 40. This is evidence that pacing can matter in a puzzle game. Chroma Depot keeps its existing challenge cadence and free retries.
- [Ascarza, Netzer and Runge](https://business.columbia.edu/faculty/research/personalized-game-design-improved-user-retention-and-monetization-freemium-games) found that reducing difficulty for players at risk of leaving improved engagement and retention. Chroma Depot offers optional help on the same board, preserving the puzzle and the option to solve it independently.
- [GameRefinery](https://www.gamerefinery.com/event-spotlight-how-mobile-game-developers-can-boost-engagement-in-the-casual-puzzle-genre-with-competitive-1v1-events/) reports competitive events in about 75% of casual puzzle games in its US top-grossing 200 sample. That describes adoption. It does not establish the impact of daily puzzles. This release surfaces existing solo daily goals after a win without adding a competitive requirement.

No retention lift has been measured for Chroma Depot. Local event exports include hints, retries, wins and level starts. For a future opt-in playtest, compare first-three-route completion, retries per clear, and day-one and day-seven return rates in comparable cohorts. No remote tracking was added.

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
