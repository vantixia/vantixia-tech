# Typography: Follow vantixia.in (Owner Decision, 2026-12-11)

The owner asked for the text styling of tech.vantixia.in to follow vantixia.in. This overrides the type rules in the rebuild design doc section 4 and decision 3, the build prompt's "no ALL-CAPS eyebrow labels" and "no new font downloads", and the "Instrument Sans display" plan. Every other rule still stands.

Source: `F:\GIT FOLDERS\cyberxield\css\cyber.css` (read-only, single stylesheet).

## Fonts

Self-hosted (vantixia.in uses Google Fonts; we allow no CDN).

- Verified on npm: `@fontsource/chakra-petch`, `@fontsource/ibm-plex-sans`, `@fontsource/orbitron`, each 5.3.1, licence OFL-1.1. Pinned devDependencies; only the latin woff2 files are copied into `/fonts/`; OFL texts in `fonts/LICENSES.md` and `docs/asset-licences.md`.
- `@font-face` with `font-display: swap`, plus metric-matched fallbacks, to keep CLS at 0. Preload only the hero h1 weight.

| Role | Family | Weights | Used for |
|---|---|---|---|
| Display | Chakra Petch | 500, 600, 700 | h1 to h5, buttons, nav links, stat numerals, founder pull quote (600) |
| Body | IBM Plex Sans | 400, 500, 600 | Running text |
| Mono | IBM Plex Mono | 400, 500 | Eyebrows, labels, footer headings, footer bottom bar, chips, breadcrumbs, CVE IDs |
| Wordmark | Orbitron | 700 | `.brand__word` only, letter-spacing 0.15em (0.12em under 400px) |

Newsreader and Instrument Sans leave the type system; their files and `@font-face` rules go once nothing uses them.

## Scale

| Element | Value |
|---|---|
| Body | Plex Sans 1rem, line-height 1.7, antialiased; p margin 0 0 1em; `text-wrap: pretty` on p |
| h1 to h5 base | line-height 1.15, `text-wrap: balance`, margin 0 0 0.6em |
| h1 | clamp(2.2rem, 5.5vw, 4.2rem), 700, letter-spacing 0.01em |
| Hero h1 | clamp(1.9rem, 3.5vw, 3rem), 700, line-height 1.1, letter-spacing 0.01em, uppercase |
| Page-head h1 (inner pages) | h1 size, 700, uppercase |
| h2 | clamp(1.7rem, 3.4vw, 2.6rem), 600 |
| h3 | 1.25rem, 600 |
| Card h3 | clamp(1.4rem, 3vw, 2.05rem), 600, line-height 1.18 |
| h4 | 1.05rem, 600 |
| Lead / sub | 1.08rem, 400, line-height 1.7, muted, max-width 54ch |
| Page-head sub | 1.05rem, max-width 68ch |
| Eyebrow | Plex Mono 0.74rem, letter-spacing 0.22em, uppercase, muted; marker "//:" in `<b>` at 500, then a 1px gradient rule (max 220px). Under 640px: display block, 0.16em, rule hidden. Pattern "//: 01 CAPABILITIES". Marker mark red on ink, mark blue on paper |
| Buttons | Chakra Petch 0.92rem, 600, 0.08em, uppercase |
| Nav links | Chakra Petch 0.88rem, 500, 0.12em, uppercase; 1.05rem in the mobile drawer |
| Nav button | 0.78rem, 600, 0.08em, uppercase |
| Footer headings | Plex Mono 0.72rem, 0.24em, uppercase, muted |
| Footer links and tagline | Plex Sans 0.92rem, muted |
| Footer bottom bar | Plex Mono 0.72rem, 0.1em |
| Breadcrumb | Plex Mono 0.74rem, 0.14em; separator in the chapter accent |
| Stat numerals | Chakra Petch clamp(1.6rem, 2.6vw, 2.2rem), 700, line-height 1 |
| Stat labels | Plex Sans 0.82rem, line-height 1.5 |
| CVE kicker | Plex Mono 0.78rem, 0.14em, uppercase |
| CVE card title | Chakra Petch 1.45rem, 600 |
| Chips | Plex Mono 0.75rem, 0.04em, uppercase |
| Article prose | Plex Sans 1.02rem, line-height 1.7, max-width about 76ch; prose headings margin 1.8em 0 0.6em |
| Legal h2 | clamp(1.25rem, 2.3vw, 1.6rem), 600, with a mono numeral |
| 404 code | Chakra Petch clamp(5rem, 18vw, 11rem), 700, line-height 1 |
| Big decorative section numerals | Chakra Petch clamp(80px, 9vw, 130px), 700, very low opacity, hidden under 640px |

## Treatments

- Two-tone hero h1: line 1 plain, line 2 in the accent (`--blue-text`, not vantixia.in cyan).
- The `.glitch` RGB-split animation is not ported (breaks our motion rules).
- Gradient text only on the 404 code (our blue-to-red gradient).
- Nav hover: 1px gradient underline that scales in. Footer links: small marker and a 4px nudge on hover.
- Selection: mark red background, white text.

## Kept From Our Own System

- Colour palette: ink and paper grounds, mark blue and red, our text tints. vantixia.in roles (heading, body, muted, link) map onto our tokens; their cyan and blue-grey hex values are not imported.
- Every text token reaches 4.5:1 or better on both ink and paper, re-measured after the font change.
- Heading source text stays Title Case. Uppercase comes from CSS only: hero h1, page-head h1, nav, buttons, eyebrows, footer headings.
- No em dashes. British spelling.

## Checks

Lighthouse CLS 0 and LCP under 2.5s; no overflow from uppercase headings at 320 and 390 (long uppercase h1 lines wrap cleanly); screenshots at 1440 and 390.
