# VANZA game style

Use this visual language across VANZA games. Arcfall established the look. Color Cargo uses the same colors and composition with its own symbol. The studio's existing corporate logo remains separate.

## App icons

| Element | Color | Role |
| --- | --- | --- |
| Midnight navy | `#06132B` | Opaque, full-bleed background |
| Electric cyan | `#47DCFF` | Bold, angular game silhouette |
| Signal orange | `#FFAB38` | One circular accent near the upper right |

Build a recognizable shape around each game's central action or object. Use flat fills and generous negative space. Leave lettering, shadows, borders, gradients and rounded corners out of the icon. Give the operating system room to crop it.

Arcfall uses a rising diagonal. Color Cargo uses an open C around three parcel faces. The orange dot is the shared identifying detail. Keep it separate from the main shape, about 19% of the canvas width.

## In-game branding

Pair the icon with a heavy, forward-leaning uppercase title. Use white for the first part and electric cyan for the second. A soft cyan glow may accent the wordmark. Keep gameplay colors distinct and use shape cues alongside color. Retain the navy logo area across light and dark modes.

## Release checks

Maintain a vector master. For Color Cargo, use `icon.svg`. Export a 180 px Apple touch icon and 192 and 512 px standard PNGs. For the 512 px maskable icon, center the full artwork at 78% scale on navy to keep it inside the safe circle. Inspect at 16, 32 and 60 px and in a circular mask. Check the game header, manifest and offline cache in the same release.
