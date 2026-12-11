# Asset Licences

Every third-party file the public site ships, where it came from and under which licence. Nothing is loaded from a CDN; every file is served from this site (`script-src 'self'`, `font-src 'self'`). Add a row before adding a file.

## Scripts

| File(s) | Package and version | Licence | Notes |
|---|---|---|---|
| `js/vendor/lenis/lenis.mjs`, `lenis.css`, `lenis.d.mts` | `lenis@1.3.30` (pinned devDependency; `npm view lenis version license` gave 1.3.30, MIT on 2026-12-11) | MIT, Copyright (c) 2024 darkroom.engineering; text in `js/vendor/lenis/LICENSE.txt` | Copied from `dist/`. Changes: a one-line origin header and the removed `sourceMappingURL` comment (the map is not shipped). 9.9 KB gzip. Desktop fine-pointer smooth scroll only (rebuild Phase 2). |
| `js/vendor/ogl/**` | OGL 1.0.11 | The Unlicense; text in `js/vendor/ogl/LICENSE.txt` | Only the files `js/logo3d.js` uses, unmodified. |
| `js/vendor/emailjs-5.0.3.min.js` | `@emailjs/browser@5.0.3` | BSD-3-Clause; text in `js/vendor/LICENSE-emailjs.txt` | Contact form only. |

## Fonts

See `fonts/LICENSES.md`. All families are SIL Open Font License 1.1 (`fonts/OFL.txt`), taken from the official Fontsource npm packages, latin subset only.
