# Changelog

## 1.3.0 — Chroma Depot

- The harbor now switches between daylight and moonlight. New art covers the conveyors, crates, six fleet models, loading bays, shop, toolkit, rewards and menus. Shapes identify all six cargo colors.
- The dispatch controls sit within thumb reach. Lane numbers correspond to hints, and the live star display follows storage use and booster penalties.
- A failed save now shows Retry save and Export, including inside dialogs. The game distinguishes an unsaved move from a backup failure, checks imports and protects a save that another tab changed.
- Settings includes a version check. The [iPhone playtest](iphone-test.html) records results separately from the game.
- The existing app identity, icon, save keys, authored lane orders, reward values and simulated ad remain in place.

## 1.2.2 — Chroma Depot

- Renamed the game, launcher artwork, default company and exported save files. Custom company names and previous saves remain compatible.
- Added iPhone title metadata and fresh icon paths. Kept the published URL, app identity and service worker scope.

## 1.2.1 — VANZA identity

- New Color Cargo mark for the header, browser, iPhone and Android. Dedicated maskable artwork and a fresh offline cache preserve the existing app identity and saves.

## 1.2.0 — Waterfront terminal

- Tap again during crate transfers. Each bay animates independently, with a standard 960 ms exchange. A new load at that bay advances the animation to the current truck.
- See the active three-star target and ask for a free, solver-checked hint. All 30 authored routes can earn three stars. Existing scores remain intact.
- See daily progress on the completion screen and find rewards in Routes. Unlimited retries and optional tools remain available.
- New day and night harbor, illuminated docks, cargo highlights, fleet showcase, responsive controls and reduced-motion support.
- Retain the existing save key, sync every move, avoid decoding five backups per tap and validate authored levels on demand.

## 1.1.0 — routes, retention and recovery

- Animated crate transfers, cargo-door and truck exchanges; capacity-based fleet types, improved layered warehouse art and synthesized mechanical loading, shutter and engine audio.
- Locked crates (another lane must move), mystery cargo (reveals at the front), priority shipments (dispatch first when a matching truck is available), introduced at levels 6, 10 and 15. All authored and generated manifests are solver-validated.
- Three-star route ratings, earned and purchasable booster inventory, four cosmetic distribution center stages, vehicle paint swatches and contextual three-level tutorial.
- Daily puzzle separated from campaign progress, three daily goals and optional 4-second test-ad preview for a daily free booster; no commercial ads or purchases.
- Legacy save migration, autosave, five rotating backups, corruption recovery, manual restoration and save-file export/import.

## 1.0.2 — animated dispatch cycle

- Full trucks secure their cargo, garage shutters rise, trucks depart and queued replacements arrive before the shutter closes and cargo area reopens.
- Multiple completed trucks from auto-loading or Express dispatch animate in queue order; simultaneous docks animate together.
- A brief, skippable animation prevents accidental taps during a truck exchange; animation preference and system reduced motion are respected.
- Saves, puzzle rules and rewards are unchanged; cached assets updated.

## 1.0.1 — adaptive display and realistic fleet

- Full-height responsive app shell, safe-area support, persistent navigation, adaptive desktop/landscape play layout, compact mobile controls.
- Device-following light/dark appearance is the default, with optional manual light/dark overrides; legacy saves migrate appearance only.
- Six distinct original vehicle silhouettes and detailed loading bay art, including truck cargo spaces and warehouse markings.
- Updated PWA cache and unrestricted orientation; gameplay and saved progress are unchanged.

## 1.0.0 — first playable web prototype

- Deterministic cargo sorting, active truck queue, auto-loading buffer and free retries.
- 30 authored and solver-validated routes, seeded generation beyond 30, optional boosters.
- Local coin economy, fleet and company customization, distribution milestone, settings and local diagnostic export.
- Responsive HTML5 interface, offline PWA assets and automated engine tests.
- Native builds, payments, ads and external analytics are deliberately not enabled.
