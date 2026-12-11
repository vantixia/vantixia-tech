# Final QA: 3D Hero Logo (Plan Section 10, Step 4, 2026-12-11)

Scope: the interactive 3D Vantixia mark in the Home hero (`js/logo3d.js`, `js/logo-mesh.js`, `js/vendor/ogl/`, loaded from `js/motion.js`), commits 53f1938, ea6f36e and 7ed207b. The owner's rest pose (4 degrees down, 9 degrees toward the headline) and the subtle scroll split were kept as decided and not changed.

All runs used a private preview server on port 5174 (`node scripts/serve.mjs 5174`), one browser at a time.

## Result

No defects found in the 3D logo itself. One harness defect was fixed (below). Every gate passes.

## Issues Found and Fixed

1. **The e2e suite could only run against port 8080.** `tests/e2e/helpers.ts` fixed the first party origin at `http://127.0.0.1:8080`, so running the suite against any other local server failed every "foreign requests" check, and `playwright.config.ts` always wrote `docs/qa/e2e/results.json`. Both now read optional environment variables: `E2E_ORIGIN` (origin and `baseURL`, default unchanged at 8080) and `E2E_JSON` (JSON report path). A first Firefox run made before this fix showed failures that came from the port alone. It was discarded and rerun.

## 1. Motion Evidence

Captures in `docs/qa/logo3d/final/`, from `scripts/qa-logo3d-final.mjs` (Chromium, SwiftShader WebGL, 1440 by 900). Contact sheets: `sheet-handover.png`, `sheet-tilt.png`, `sheet-spin.png`, `sheet-split.png`. Per frame layer opacities are in `frames.json`.

- **Handover** (`handover-0000.png` to `handover-2200.png`, every 100 ms from the start of the 2D line draw). Under SwiftShader a screenshot takes 200 to 500 ms, so real time cannot be sampled every 100 ms. A first attempt with a CDP screencast only produced frames up to 0.5 s stale. The final capture steps time instead: Playwright's fake clock drives rAF, `performance.now` and the idle callback, the document timeline is frozen through CDP, and every step moves each WAAPI animation and CSS transition on by exactly 100 ms. Sequence: the line draw runs from 0 to 0.8 s, the fills settle by 0.9 s, the canvas goes live at 0.9 s, and the crossfade runs from 1.0 to 1.3 s (canvas opacity 0.28, 0.74, 0.92, 0.98; trace 1.0, 0.42, 0.11, 0.02). The 3D mark holds from 1.4 s.
  - No empty box at any point after the draw starts.
  - The 2D trace and the canvas overlap only during the 300 ms crossfade, which is intended. The front faces sit exactly on the 2D outlines (checked at full size on `handover-1100.png`), so there is no double image.
  - No pops or jumps: the rest pose and the breathing grow in with the rise.
- **Tilt** (`tilt-in-*`, `tilt-out-*`): eases toward the cursor and back to rest without overshoot.
- **Drag spin** (`spin-0-drag` to `spin-7-settled`, 8 frames): mid drag, edge on after release, one soft overshoot, then settled at the front pose. No clipping at the canvas edges, even edge on.
- **Scroll split** (`split-out-*`, `split-back-*`): the red family lifts slightly as the hero leaves and rejoins on the way back. The later "out" frames are cropped by the top of the viewport and the sticky header, because the mark is scrolling away. That is the page, not the canvas.
- **Colours** (`rest.png`, pixel analysis): the blue family's 90th percentile is (2, 70, 194) against #0145c0 = (1, 69, 192). The red family's is (221, 13, 29) against #e60d1e = (230, 13, 30). The hues match within 1 degree (blue 218.7 degrees, red 355.4 degrees). Darker pixels are the model's own shading ramps. Only 28 saturated pixels fall outside the two hue families.
- Console errors: 0. CSP violations: 0.

## 2. Cross Browser (Playwright, `--workers=1`, `E2E_ORIGIN=http://127.0.0.1:5174`)

| Project | Passed | Failed | Skipped |
|---|---|---|---|
| chromium | 99 | 0 | 0 |
| firefox | 99 | 0 | 0 |
| webkit | 97 | 0 | 2 |

The two WebKit skips are the known harness limit: Playwright's WebKit skips links on Tab, following Safari's default. WebGL is available in headless Firefox and headless WebKit on this machine, so `logo3d: canvas takes over from the trace` ran and passed in all three browsers. It was not skipped. The 2D fallback is covered by the reduced motion test in every browser, and by the context loss check below.

## 3. Robustness (`scripts/qa-logo3d-robust.mjs`, Chromium)

| Check | Result |
|---|---|
| Context loss (`WEBGL_lose_context.loseContext()`) | Canvas removed, trace and fills back to opacity 1, 0 render frames in the 2 s after (61 per second before), 0 errors. Pointer and scroll afterwards are harmless. Screenshot: `robust-context-lost.png` |
| Resize mid rise (1440 to 1024 wide) | Refitted: backing store 493 by 377 equals the CSS size times the DPR, the canvas is 1.4 times the trace and centred on it. `robust-resize-1024.png` |
| Hidden tab | 0 render frames in 2 s while `document.hidden` is true, against 121 when visible, and back to 121 after. A headless tab switch (a second page brought to the front) does not change `document.hidden` in Playwright Chromium, so hidden was forced by overriding `document.hidden` and dispatching `visibilitychange`, the same event a real tab switch fires. |
| Hero off screen | 0 render frames in 2 s once scrolled past the hero, and 105 in 2 s after scrolling back. |
| Phone 390 by 844, touch (CDP touch events) | A horizontal swipe on the mark spins it (10% of pixels changed mid swipe, 10 pointer moves, no pointercancel) and the page does not scroll. A vertical swipe scrolls the page by 245 px, and the browser cancels the pointer (`touch-action: pan-y`), so the spin never captures it. Screenshots: `robust-phone-390.png`, `robust-phone-swipe-mid.png` (no clipping at 390). |

Render frames were counted by wrapping `requestAnimationFrame` and counting only the callback named `frame`, the render loop in `js/logo3d.js`.

## 4. Lighthouse 13.8.0, Home, Chrome Stable, Default Simulated Throttling

| Form | Perf | A11y | BP | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|
| desktop | 100 | 100 | 100 | 100 | 0.4 s | 0.0002 | 30 ms |
| mobile (median of 5) | 97 | 100 | 100 | 100 | 1.7 s | 0 | 162 ms |

Mobile performance over five runs: 86, 97, 97, 96 and 98. The single 86 was the first, cold run, with TBT at 495 ms. In that run the first WebGL context creation in `js/motion.js` took 304 ms of simulated time. Creating the first WebGL context costs about 220 to 250 ms on this machine under SwiftShader, and about 8 ms after that. Warm runs show the two 3D tasks at about 175 ms (context) and 130 ms (`logo3d.js` mount) of simulated time. Compared with before the 3D logo (U4 QA: mobile 99, TBT 120 ms), the mark adds about 40 to 50 ms of mobile TBT in warm runs. All targets are met: desktop 95 or more, mobile 90 or more, the other three categories at 100, and CLS below 0.02.

## 5. Gates

- `npm run sync:check`: 23 pages, 0 out of date.
- `npm run lint`: passed (23 pages, 60 public files). The two `TODO(rajnish)` notes on `/terms/` were already there.
- `npm run build`: built `_site/` from 22 allow-listed paths.
- En and em dashes in `_site` (Node scan): 0.
- Chromium e2e: 99 passed.
- Console errors: 0 and CSP violations: 0, in every capture and robustness run.
- CSP unchanged, no new packages. Lighthouse ran from the npx cache that the U4 QA had already used. It is not a project dependency.

## Files

- `scripts/qa-logo3d-final.mjs`: the motion captures and contact sheets.
- `scripts/qa-logo3d-robust.mjs`: context loss, resize, pause and phone checks.
- `docs/qa/logo3d/final/`: the evidence. Following `.gitignore`, the PNGs and `frames.json` are local only. Rerun the two scripts against a preview server to regenerate them.
- `tests/e2e/helpers.ts`, `playwright.config.ts`: `E2E_ORIGIN` and `E2E_JSON`.
