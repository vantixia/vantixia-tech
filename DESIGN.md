---
name: Vantixia Technologies
description: Software built by engineers and broken by security researchers before it ships; a scroll-told studio site in ink and paper chapters.
colors:
  ink: "#07090d"
  ink-raised: "#10141c"
  ink-raised-2: "#171c26"
  paper: "#e8ebf0"
  paper-raised: "#f5f7fa"
  paper-sunk: "#dde1e8"
  paper-ink: "#0d1220"
  mark-blue: "#0145c0"
  mark-blue-deep: "#02178a"
  mark-blue-light: "#0569d1"
  mark-red: "#e60d1e"
  mark-red-deep: "#9a0415"
  ink-text-strong: "#f4f6fa"
  ink-text: "#dfe4ec"
  ink-muted: "#9aa3b2"
  ink-faint: "#8a93a3"
  ink-blue-text: "#8fb0f5"
  ink-blue-text-hover: "#b9cdfa"
  ink-red-text: "#ff8f95"
  ink-blue-ui: "#5f86e6"
  ink-red-ui: "#ff6670"
  ink-line-input: "#7d8494"
  paper-text: "#1f2636"
  paper-muted: "#4a5366"
  paper-faint: "#566074"
  paper-red-text: "#b00d1c"
  paper-red-ui: "#c40f1d"
  paper-line-input: "#6b7486"
  white: "#ffffff"
typography:
  display:
    fontFamily: "Chakra Petch, Chakra Petch Fallback, sans-serif"
    fontSize: "clamp(2.2rem, 5.5vw, 4.2rem)"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "0.01em"
  hero:
    fontFamily: "Chakra Petch, Chakra Petch Fallback, sans-serif"
    fontSize: "clamp(1.9rem, 3.5vw, 3rem)"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "0.01em"
  headline:
    fontFamily: "Chakra Petch, Chakra Petch Fallback, sans-serif"
    fontSize: "clamp(1.7rem, 3.4vw, 2.6rem)"
    fontWeight: 600
    lineHeight: 1.15
  title:
    fontFamily: "Chakra Petch, Chakra Petch Fallback, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.15
  body:
    fontFamily: "IBM Plex Sans, IBM Plex Sans Fallback, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.7
  figure:
    fontFamily: "Chakra Petch, Chakra Petch Fallback, sans-serif"
    fontSize: "clamp(3.4rem, 1.6rem + 7vw, 7rem)"
    fontWeight: 700
    lineHeight: 1
  closing:
    fontFamily: "Chakra Petch, Chakra Petch Fallback, sans-serif"
    fontSize: "clamp(2.5rem, 0.6rem + 7.4vw, 7rem)"
    fontWeight: 700
    lineHeight: 1
  quote-big:
    fontFamily: "Chakra Petch, Chakra Petch Fallback, sans-serif"
    fontSize: "clamp(1.9rem, 0.8rem + 3.7vw, 3.9rem)"
    fontWeight: 600
    lineHeight: 1.1
  service-title:
    fontFamily: "Chakra Petch, Chakra Petch Fallback, sans-serif"
    fontSize: "clamp(1.3rem, 1rem + 1vw, 1.8rem)"
    fontWeight: 600
    lineHeight: 1.15
  data-id:
    fontFamily: "IBM Plex Mono, monospace"
    fontSize: "clamp(1.1rem, 0.85rem + 1vw, 1.6rem)"
    fontWeight: 400
    letterSpacing: "0.02em"
  card-small:
    fontFamily: "Chakra Petch, Chakra Petch Fallback, sans-serif"
    fontSize: "1.1rem"
    fontWeight: 600
    lineHeight: 1.3
  label:
    fontFamily: "IBM Plex Mono, monospace"
    fontSize: "0.74rem"
    fontWeight: 400
    letterSpacing: "0.22em"
  button:
    fontFamily: "Chakra Petch, Chakra Petch Caps Fallback, sans-serif"
    fontSize: "0.92rem"
    fontWeight: 600
    letterSpacing: "0.08em"
  wordmark:
    fontFamily: "Orbitron, Orbitron Fallback, sans-serif"
    fontWeight: 700
    letterSpacing: "0.15em"
rounded:
  ink: "0px"
  paper: "6px"
spacing:
  space-1: "0.25rem"
  space-2: "0.5rem"
  space-3: "0.75rem"
  space-4: "1rem"
  space-5: "1.5rem"
  space-6: "2rem"
  space-7: "3rem"
  space-8: "clamp(3rem, 2rem + 4vw, 5rem)"
  space-9: "clamp(4rem, 2.9rem + 3.4vw, 6.25rem)"
  chapter-pad: "clamp(4.5rem, 3rem + 6vw, 9rem)"
  gutter: "clamp(1.25rem, 0.6rem + 3vw, 3.5rem)"
components:
  button-primary-ink:
    backgroundColor: "{colors.ink-text}"
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.ink}"
  button-primary-paper:
    backgroundColor: "{colors.mark-blue}"
    textColor: "{colors.white}"
    typography: "{typography.button}"
    rounded: "{rounded.paper}"
---

# Design System: Vantixia Technologies

Source of truth: `css/site.css` (layers `tokens` and `chapter`). Detailed tables and component notes: `docs/design-system.md`. Rebuild contract: `docs/superpowers/specs/2026-12-11-xql-rebuild-design.md`. Typography follows vantixia.in by owner decision: `docs/reference/vantixia-in-typography.md`.

## Overview

**Creative North Star: "Blueprint and Breach"**

The page is a story told in two grounds. Paper chapters are where software is built: cool drafting paper, blueprint-blue line work, fine construction lines. Ink chapters are where it is broken: true near-black, and the only place the mark's red appears, for attack moments. Scroll is the storyteller; each chapter arrives with at most one moment, and the 3D V mark is the one object people remember.

Rejected on purpose: warm cream grounds, acid accents, card soup, glass objects, glow and shader backgrounds, invented proof of any kind.

**Key Characteristics:**
- Two grounds, alternating by meaning, never decoration.
- Colour comes from the V mark only: its blue for links, actions and line work; its red for attack, on ink.
- Pure mark colours are for strokes and fills; text uses tinted tokens that reach 4.5:1 on every surface.
- Sharp corners on ink, 6px soft corners on paper buttons and cards.

## Colors

Every component reads the semantic chapter tokens (`--ground`, `--raised`, `--raised-2`, `--text-strong`, `--text`, `--muted`, `--faint`, `--line`, `--line-strong`, `--line-input`, `--blue-text`, `--blue-text-hover`, `--red-text`, `--blue-ui`, `--red-ui`, `--ok`, `--err`, `--btn-bg`, `--btn-text`, `--marker`, `--radius`). `[data-chapter="ink"]` and `[data-chapter="paper"]` set them; the header takes the set of the chapter beneath it through `html[data-theme]`.

- **Ink ground** `#07090d`: cool near-black. Text `#dfe4ec` (15.60:1), headings `#f4f6fa` (18.42:1), muted `#9aa3b2` (7.83:1), links `#8fb0f5` (9.20:1), attack text `#ff8f95` (9.12:1).
- **Paper ground** `#e8ebf0`: cool drafting paper. Text `#1f2636` (12.65:1), headings `#0d1220` (15.63:1), muted `#4a5366` (6.46:1), links in pure mark blue `#0145c0` (6.72:1).
- **Mark blue** `#0145c0` and **mark red** `#e60d1e`: the V's pure stroke colours. Mark red is 4.21:1 on ink, so it is never text; red text uses `--red-text`.
- The blue to red gradient (`--v-gradient`) is the mark's own direction: progress bar, key rules, the 404 code. Nowhere else.

## Typography

The text styling follows vantixia.in (owner decision, 2026-12-11; spec in `docs/reference/vantixia-in-typography.md`).

- **Chakra Petch** (500, 600, 700): every heading, buttons, nav, stat numerals, the founder pull quote. Hero h1 and inner-page h1 are set in capitals by CSS; the source text stays Title Case.
- **IBM Plex Sans** (400, 500, 600): running text at 1rem, leading 1.7.
- **IBM Plex Mono** (400, 500): eyebrows (`//: 01 CAPABILITIES` with a short gradient rule), labels, breadcrumbs, chips, CVE IDs, footer headings.
- **Orbitron** 700: the wordmark only, tracked 0.15em.
- Two-tone hero: the second sentence on its own line in `--blue-text`. Gradient text only on the 404 code. No glitch effects.
- Every family, size, weight, tracking and leading is a custom property (`--font-*`, `--fw-*`, `--lh-*`, `--ls-*`, role tokens such as `--h1-size`, `--btn-size`, `--eyebrow-size`). Metric-matched Arial fallbacks per weight (and a caps-tuned one for uppercase roles) keep CLS at 0.
- **Fallback faces** (local Arial with `size-adjust` and ascent/descent overrides, declared in `css/site.css` layer tokens; never a different design, only the stand-in while a web font loads): **Chakra Petch Fallback** (one per weight 500, 600, 700, tuned on mixed-case text), **Chakra Petch Caps Fallback** (500, 600, 700, tuned on capitals for the uppercase roles), **IBM Plex Sans Fallback** (400, 500, 600) and **Orbitron Fallback** (700). Each sits second in its family's stack, straight after the web font.

## Layout

- `.wrap`: max 1320px with fluid gutters. `.grid`: one column below 60rem, twelve above; children span with `--span`.
- `.chapter`: full-bleed band with `--chapter-pad` top and bottom; `--h: 1` or `2` makes it one or two screens tall (the rebuild's rule at 1440x900).
- Section heights, not card grids, carry the rhythm.

## Elevation & Depth

Flat. Depth is tonal: `--raised` and `--raised-2` per ground, and hairlines (`--line`). No shadows, no glows.

## Shapes

`--radius` is 0 on ink and 6px on paper; it applies to buttons, fields, cards and focus rings.

## Do's and Don'ts

- Do read semantic tokens in components; do not read `--ink` or `--paper` there (the lab moments redefine `--ink` as their text colour inside `[data-moment]`).
- Do keep red for attack moments on ink chapters.
- Do keep every type value in a custom property (`--font-*`, `--fw-*`, `--lh-*`, `--ls-*`, role tokens such as `--h1-size`).
- Don't use the pure mark colours for text, gradient text outside the 404 code, or a third ground colour.
