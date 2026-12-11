# Asset Licences

Every third-party file the public site ships, where it came from and under which licence. Nothing is loaded from a CDN; every file is served from this site (`script-src 'self'`, `font-src 'self'`). Add a row before adding a file.

## Scripts

| File(s) | Package and version | Licence | Notes |
|---|---|---|---|
| `js/vendor/lenis/lenis.mjs`, `lenis.css`, `lenis.d.mts` | `lenis@1.3.30` (pinned devDependency; `npm view lenis version license` gave 1.3.30, MIT on 2026-12-11) | MIT, Copyright (c) 2024 darkroom.engineering; text in `js/vendor/lenis/LICENSE.txt` | Copied from `dist/`. Changes: a one-line origin header and the removed `sourceMappingURL` comment (the map is not shipped). 9.9 KB gzip. Desktop fine-pointer smooth scroll only (rebuild Phase 2). |
| `js/vendor/ogl/**` | OGL 1.0.11 | The Unlicense; text in `js/vendor/ogl/LICENSE.txt` | Only the files `js/logo3d.js` uses, unmodified. |
| `js/vendor/emailjs-5.0.3.min.js` | `@emailjs/browser@5.0.3` | BSD-3-Clause; text in `js/vendor/LICENSE-emailjs.txt` | Contact form only. |

## Fonts

Full table and copyright notices: `fonts/LICENSES.md`; licence text: `fonts/OFL.txt` (SIL Open Font License 1.1, identical in each package). Latin woff2 files only, copied from pinned devDependencies (`npm view` gave 5.3.1, OFL-1.1 for each on 2026-12-11); IBM Plex Mono was taken earlier by `npm pack` of 5.3.2.

| Family | Package | Licence | Copyright |
|---|---|---|---|
| Chakra Petch 500, 600, 700 | `@fontsource/chakra-petch@5.3.1` | OFL-1.1 | Copyright 2018 The Chakra Petch Project Authors |
| IBM Plex Sans 400, 500, 600 | `@fontsource/ibm-plex-sans@5.3.1` | OFL-1.1 | Copyright 2019 IBM Corp. |
| IBM Plex Mono 400, 500 | `@fontsource/ibm-plex-mono@5.3.2` | OFL-1.1 | Copyright 2017 IBM Corp. |
| Orbitron 700 | `@fontsource/orbitron@5.3.1` | OFL-1.1 | Copyright 2018 The Orbitron Project Authors |

Removed 2026-12-11 (owner chose vantixia.in typography): Newsreader, Instrument Sans.

## Owner's Own Code (Design Lab)

Copied unmodified (file headers kept) from the owner's repo `F:\GIT FOLDERS\vantixia-design-lab\assets` on 2026-12-11. That folder is untracked in the lab's git (lab HEAD `f48733a`, 2026-11-13), so the origin is pinned by SHA-256 (first 16 hex digits) instead of a commit:

| Here | From the lab | SHA-256 |
|---|---|---|
| `js/moments/lib.js` | `assets/moments/lib.js` | `3996d0c693f64684` |
| `js/moments/moments.js` | `assets/moments/moments.js` | `00b103cab9c4906f` |
| `js/moments/<id>/moment.js`, `moment.css`, `meta.json` for `word-highlight`, `marquee-row`, `pinned-chapters`, `counter-rolls`, `line-carries-colour`, `lines-rise`, `closing-lift` | `assets/moments/<id>/` | per file, see `git log` of this commit |
| `js/diagrams/diagram.js` | `assets/diagrams/diagram.js` | `bee7d5e7e8c7ae38` |
| `js/diagrams/diagram.css` | `assets/diagrams/diagram.css` | `4d97783a2cc9a222` |
| `js/diagrams/presets.json` | `assets/diagrams/presets.json` | `3814d6548ffbe596` |

Notes for later phases: `diagram.js` is 30.3 KB gzip on its own, which is the whole "added JS under 30 KB gzip" budget; it must load only on pages that draw a diagram, and the budget question is in `docs/open-questions.md`. `diagram.js` looks for icons in `js/icons/` (none copied yet); presets that name icons need `data-icon-base` or relabelled nodes without icons. The lab marks `lines-rise` and `closing-lift` as retired from its own deck; they are copied because the rebuild design doc section 8 names them. Not copied: `effects/`, `scenes/`, `js/mark-stage.js` (WebGL or three.js), the demo pages.
