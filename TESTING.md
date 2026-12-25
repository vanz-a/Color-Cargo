# V1.3.0 iPhone playtest

Use the [27-check playtest](iphone-test.html) in Safari alongside the installed game. Start by downloading a full save from the copy that holds the progress. Leave unavailable checks marked **Not tested**. Record device and iOS versions, and include exact steps and a screenshot for any failure. Test imports only in a disposable copy.

Run `npm test` for the puzzle, progression, graphics, offline asset list and save recovery suites. For an upgrade check, play V1.2.2 over HTTP on localhost or HTTPS, switch the same origin to V1.3.0, reopen online, and compare the company, tools, coins, daily board and campaign. Allow the new service worker to activate before testing offline. No physical device result is implied by the automated tests.

## Earlier acceptance lists

## V1.0 acceptance checklist

## Automated (`npm test`)

- [x] Solve each of the 30 fixed levels with zero boosters, verify all cargo shipped.
- [x] Validate deterministic generated levels 31–65.
- [x] Verify auto-loading, truck departure, full buffer rules, free engine states and booster behavior.
- [x] Validate JavaScript syntax.

## Browser / device acceptance

- [ ] Level 1 through the victory screen and next level.
- [ ] Lose from a full buffer, retry, verify identical setup.
- [ ] Purchase and use boosters; verify coin balance and no cost for unavailable actions.
- [ ] At 320, 390, 768 and desktop widths, verify no clipping of important controls.
- [ ] Verify pause, sound, vibration, dark mode and reduced motion.
- [ ] Verify all navigation, company identity, fleet unlock/equip, distribution expansion.
- [ ] Refresh or close/reopen to check local progress; verify offline reload after service worker installation.
- [ ] Verify Pages production link and mobile home-screen installation.

Physical iOS and Android testing is outstanding. Actual ad, purchase and native distribution tests are outside V1.0.

## V1.1 automated acceptance
- [x] Color modifiers and priority rules; all 30 authored and 35 generated routes validated.
- [x] Daily puzzle reproducibility and campaign isolation; stars, objective claims and inventory.
- [x] Legacy save validation, bounded rotating backups, malformed save rejection and recovery.
- [ ] Physical-device playtest of animated loading, audio, visual layout, optional simulated ad, and manual save recovery.
