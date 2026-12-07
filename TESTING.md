# V1.0 acceptance checklist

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
