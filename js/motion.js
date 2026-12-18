// @ts-check
/*
  Vantixia Technologies: the motion layer. No dependencies beyond this site's own modules, no external requests.
  Loaded on every page as a module, after site.js:
    <script src="/js/site.js" defer></script>
    <script type="module" src="/js/motion.js"></script>

  What it does (each part is skipped when its markup is absent):
  - Moments: a page with `[data-moment="<id>"]` loads js/moments/moments.js, which mounts each moment from
    js/moments/<id>/ (one or two a page). Every moment shows its finished state without script, under reduced
    motion and when its module fails; the loader and its modules load only on pages that have a moment.
  - Strokes on scroll: `data-reveal="rule"` and `"rows"` draw a list's hairlines as it enters (rows stagger
    by --i), and `data-reveal="draw"` holds the Home hero mark's load draw while it sits below the fold
    (phones). Nothing that carries words is hidden: no fade-in, no wipe, no rise (Rebuild Phase 2).
  - Reading progress bar ([data-progress], in the header partial): CSS scroll() timeline where supported,
    otherwise --progress is written here. Under reduced motion --progress is still written, so the bar stays
    as a static indicator.
  - Parallax on the diagonal strokes ([data-parallax], never on text): CSS view timelines where supported,
    otherwise --parallax (transform only) is written here.
  - Process timeline ([data-timeline]): CSS view timelines where supported, otherwise .is-drawing, --draw
    (0 to 1) and .is-reached on each stage are set here, so the line's tip follows the middle of the viewport.
  - Built, Then Broken ([data-sequence]): on wide, tall-enough screens the section is pinned with
    position: sticky and data-step follows the scroll.
  - Home hero 3D mark ([data-logo3d]): js/logo3d.js, imported when idle, takes over from the 2D
    draw (see initLogo3d for the conditions and fallbacks).

  Every scroll task runs on the page's one loop (js/scroll.js, which also starts Lenis on desktops): all
  tasks read their boxes first, then all write, so a frame never interleaves layout reads with style writes.

  Under prefers-reduced-motion: reduce none of it runs (the bar and the sequence's listener aside) and the CSS
  shows every element in its final state. The page is complete without this file.
  <html data-motion="ready"> once it has run (tests wait for it).
*/
import { addTask } from './scroll.js';

const doc = document;
const root = doc.documentElement;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
// Pinned only where all five steps fit under the header (about 1280 by 800 and up)
const pinQuery = matchMedia('(min-width: 60rem) and (min-height: 50rem)');
const hasScrollTimeline = CSS.supports('animation-timeline: scroll()');
const hasViewTimeline = CSS.supports('animation-timeline: view()');
// Resolved at run time, so the type checker does not pull these untyped files into the program
const MOMENTS_URL = new URL('./moments/moments.js', import.meta.url).href;
const LOGO_DELAY = 3000;
const LOGO3D_URL = new URL('./logo3d.js', import.meta.url).href;

/** @param {number} value @param {number} min @param {number} max */
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

/* ---------- Moments ---------- */
function initMoments() {
  if (!doc.querySelector('[data-moment]')) return;
  import(MOMENTS_URL).catch((error) => {
    // Nothing was hidden yet (.mo-js is set by the loader itself): the page stands as written
    console.warn('moments unavailable:', error);
  });
}

/* ---------- Strokes on scroll: list hairlines and the held hero draw ---------- */
// The observer's first report on each element doubles as the fold check, so nothing is measured
// synchronously: an element already on screen is left alone, one below the fold is held until it enters.
function initStrokes() {
  const items = /** @type {HTMLElement[]} */ ([...doc.querySelectorAll('[data-reveal="rule"], [data-reveal="rows"], [data-reveal="draw"]')]);
  if (!items.length) return;

  /** @type {WeakSet<Element>} */
  const seen = new WeakSet();
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const el = entry.target;
        const first = !seen.has(el);
        seen.add(el);
        if (entry.isIntersecting) {
          if (!first) {
            el.classList.add('is-revealed');
            el.classList.remove('is-pending');
          }
          observer.unobserve(el);
        } else if (
          first &&
          // A held draw shows nothing (its first frame is empty), so it may wait even when it peeks above the
          // fold; a list only when it is wholly below it
          (el.getAttribute('data-reveal') === 'draw' ||
            (entry.rootBounds && entry.boundingClientRect.top >= entry.rootBounds.bottom / 0.92))
        ) {
          el.classList.add('is-pending');
        } else if (first) {
          observer.unobserve(el); // already on screen or above it: leave it drawn
        }
      }
    },
    // rootBounds.bottom is 92% of the viewport height because of this bottom margin
    { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
  );

  for (const el of items) {
    if (el.getAttribute('data-reveal') === 'rows') {
      // Row index for the hairline stagger (a custom property, which the CSP allows)
      [...el.children].forEach((row, i) => /** @type {HTMLElement} */ (row).style.setProperty('--i', String(i)));
    }
    observer.observe(el);
  }

  // Switching to reduced motion mid-visit draws everything at once
  reduceMotion.addEventListener('change', (event) => {
    if (!event.matches) return;
    observer.disconnect();
    doc.querySelectorAll('.is-pending').forEach((el) => el.classList.remove('is-pending'));
  });
}

/* ---------- Reading progress (fallback, and the static bar under reduced motion) ---------- */
function initProgress() {
  const bar = /** @type {HTMLElement | null} */ (doc.querySelector('[data-progress]'));
  if (!bar) return;
  addTask({
    read(viewport) {
      // The CSS scroll() timeline drives the bar unless motion is reduced
      if (hasScrollTimeline && !reduceMotion.matches) return null;
      const max = root.scrollHeight - viewport();
      return max > 0 ? clamp(scrollY / max, 0, 1) : 0;
    },
    /** @param {number} p */
    write(p) {
      bar.style.setProperty('--progress', p.toFixed(4));
    },
  });
}

/* ---------- Parallax on the diagonal strokes (fallback) ---------- */
// --parallax runs from 1 (element entering at the bottom) to -1 (leaving at the top), the range the CSS view
// timelines cover. A hero only moves as it exits (0 to 1); a stroke runs from 1 (top at the bottom of the
// viewport) to 0 (top at mid-viewport).
function initParallax() {
  if (hasScrollTimeline && hasViewTimeline) return;
  const els = /** @type {HTMLElement[]} */ ([...doc.querySelectorAll('[data-parallax]')]);
  if (!els.length) return;
  addTask({
    read(getViewport) {
      const viewport = getViewport();
      return els.map((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.bottom < -viewport || rect.top > viewport * 2) return null;
        const kind = el.getAttribute('data-parallax');
        if (kind === 'hero') {
          const box = (el.closest('.hero, .page-hero') || el).getBoundingClientRect();
          return clamp(-box.top / Math.max(box.height, 1), 0, 1);
        }
        if (kind === 'stroke') return clamp((rect.top - viewport / 2) / (viewport / 2), 0, 1);
        const p = (viewport - rect.top) / (viewport + rect.height);
        return 1 - 2 * clamp(p, 0, 1);
      });
    },
    /** @param {(number | null)[]} values */
    write(values) {
      els.forEach((el, i) => {
        const value = values[i];
        if (value !== null) el.style.setProperty('--parallax', value.toFixed(4));
      });
    },
  });
}

/* ---------- Process timeline (fallback) ---------- */
// The line's tip and the node fills follow the middle of the viewport, as the CSS view timelines do.
function initTimeline() {
  if (hasScrollTimeline && hasViewTimeline) return;
  const lines = /** @type {HTMLElement[]} */ ([...doc.querySelectorAll('[data-timeline]')]);
  if (!lines.length) return;
  // Matches the node's offset from the top of its stage (about 2rem)
  const nodeOffset = 32;
  for (const line of lines) line.classList.add('is-drawing');
  addTask({
    read(getViewport) {
      const middle = getViewport() / 2;
      return lines.map((line) => {
        const rect = line.getBoundingClientRect();
        const steps = /** @type {HTMLElement[]} */ ([...line.querySelectorAll('.timeline__step')]);
        const reached = steps.map((step) => step.getBoundingClientRect().top + nodeOffset <= middle);
        // The line starts lineTop below the list's top (.timeline::after top: 0.6rem), so its tip sits at
        // the middle of the viewport
        const lineTop = parseFloat(getComputedStyle(line, '::after').top) || 0;
        const length = Math.max(rect.height - lineTop, 1);
        const draw = clamp((middle - rect.top - lineTop) / length, 0, 1);
        return { line, steps, reached, draw };
      });
    },
    /** @param {{ line: HTMLElement, steps: HTMLElement[], reached: boolean[], draw: number }[]} states */
    write(states) {
      for (const state of states) {
        state.line.style.setProperty('--draw', state.draw.toFixed(4));
        state.steps.forEach((step, i) => step.classList.toggle('is-reached', state.reached[i]));
      }
    },
  });
  // Switching to reduced motion mid-visit shows the complete line (the CSS does the rest); switching back
  // resumes drawing on the next scroll.
  reduceMotion.addEventListener('change', (event) => {
    for (const line of lines) line.classList.toggle('is-drawing', !event.matches);
  });
}

/* ---------- Built, Then Broken: pinned sequence ---------- */
// Read by the 3D mark's task below, in the same frame
const sequenceState = { step: 0, p: 0, top: 0, bottom: 0, vh: 0 };
function initSequence() {
  const section = /** @type {HTMLElement | null} */ (doc.querySelector('[data-sequence]'));
  if (!section) return;
  const steps = [...section.querySelectorAll('[data-step]')];
  const stage = /** @type {HTMLElement | null} */ (section.querySelector('.sequence__stage'));
  if (!steps.length || !stage) return;
  const count = steps.length;
  let current = 0;
  let pinned = false;

  /** @param {number} n */
  function setStep(n) {
    if (n === current) return;
    current = n;
    section?.setAttribute('data-step', String(n));
    for (const step of steps) {
      if (Number(step.getAttribute('data-step')) === n) step.setAttribute('aria-current', 'step');
      else step.removeAttribute('aria-current');
    }
  }

  // p runs from 0 (stage just stuck under the header) to 1 (about to unstick); each step owns an equal share
  function read(/** @type {() => number} */ viewport) {
    sequenceState.step = 0;
    if (!pinned || !section || !stage) return null;
    const rect = section.getBoundingClientRect();
    const travel = section.offsetHeight - stage.offsetHeight;
    const top = parseFloat(getComputedStyle(stage).top) || 0;
    const p = travel > 0 ? clamp((top - rect.top) / travel, 0, 1) : 0;
    const n = Math.min(count, Math.floor(p * count) + 1);
    Object.assign(sequenceState, { step: n, p, top: rect.top, bottom: rect.bottom, vh: viewport() });
    return n;
  }

  function setPinned() {
    const want = pinQuery.matches && !reduceMotion.matches;
    if (want === pinned || !section) return;
    pinned = want;
    section.classList.toggle('is-pinned', want);
    if (want) {
      if (!current) setStep(1);
    } else {
      current = 0;
      section.removeAttribute('data-step');
      for (const step of steps) step.removeAttribute('aria-current');
    }
  }

  setPinned();
  pinQuery.addEventListener('change', setPinned);
  reduceMotion.addEventListener('change', setPinned);
  addTask({ read, write: setStep });
}

/* ---------- Home hero: interactive 3D mark ---------- */
// js/logo3d.js is imported only when the page has loaded and gone idle (3 s after load), motion is
// allowed, the device is not low on memory or saving data, and a WebGL context can be made (made here, so no
// WebGL means no download). Until then, and whenever any of that fails, the 2D trace is the mark. The scroll
// task below is its only observer: it reports whether the hero is on screen, the pinned sequence, the split as the hero
// leaves (0 to 1, like the hero parallax) and the trace's box for tilt.
function initLogo3d() {
  const mark = /** @type {HTMLElement | null} */ (doc.querySelector('[data-logo3d]'));
  if (!mark || !window.WebGLRenderingContext || !window.ResizeObserver) return;
  const nav = /** @type {Navigator & { deviceMemory?: number, connection?: { saveData?: boolean } }} */ (navigator);
  if (nav.deviceMemory && nav.deviceMemory < 4) return;
  if (nav.connection && nav.connection.saveData) return;
  const hero = mark.closest('.hero') || mark;
  const trace = mark.querySelector('.v-trace--hero') || mark;
  /** @type {{ update: (state: object) => void, destroy: () => void } | null} */
  let api = null;
  /** @type {{ hero: boolean, split: number, box: DOMRect, seq: typeof sequenceState } | null} */
  let state = null;
  let idle = false;
  let started = false;

  function start() {
    if (started || !idle || !state || reduceMotion.matches) return;
    started = true;
    const canvas = doc.createElement('canvas');
    canvas.className = 'hero__canvas';
    const attributes = { alpha: true, premultipliedAlpha: true, antialias: true, depth: true, powerPreference: /** @type {const} */ ('low-power') };
    /** @type {RenderingContext | null} */
    let gl = null;
    try {
      gl = canvas.getContext('webgl2', attributes) || canvas.getContext('webgl', attributes);
    } catch {
      gl = null;
    }
    if (!gl) return;
    import(LOGO3D_URL)
      .then((module) => {
        if (reduceMotion.matches) return;
        api = module.mount({ mark, canvas });
        if (api && state) api.update(state);
      })
      .catch((error) => {
        // The 2D trace stays; say why in the console for whoever is debugging
        console.warn('3D mark unavailable:', error);
      });
  }

  addTask({
    read(viewport) {
      const box = hero.getBoundingClientRect();
      const inHero = box.bottom > 0 && box.top < viewport();
      return {
        hero: inHero,
        seq: sequenceState,
        split: clamp(-box.top / Math.max(box.height, 1), 0, 1),
        box: trace.getBoundingClientRect(),
      };
    },
    /** @param {NonNullable<typeof state>} next */
    write(next) {
      state = next;
      if (api) api.update(next);
      else start();
    },
  });

  // The logo starts a few seconds after load, then at the next idle moment, so its start-up (the module,
  // the context, the shaders) never competes with the first paint, the fonts or a first scroll
  const goIdle = () => {
    const done = () => {
      idle = true;
      start();
    };
    setTimeout(() => {
      if ('requestIdleCallback' in window) requestIdleCallback(done, { timeout: 2500 });
      else done();
    }, LOGO_DELAY);
  };
  if (doc.readyState === 'complete') goIdle();
  else addEventListener('load', goIdle, { once: true });

  reduceMotion.addEventListener('change', (event) => {
    if (event.matches && api) {
      api.destroy();
      api = null;
    }
  });
}

if (reduceMotion.matches) {
  // Moments still mount (each shows its finished state); the sequence still listens, so it pins if reduced
  // motion is switched off later; the progress bar is written as a static indicator.
  initMoments();
  initProgress();
  initSequence();
} else {
  initMoments();
  initStrokes();
  initProgress();
  initParallax();
  initTimeline();
  initSequence();
  initLogo3d();
}
root.dataset.motion = 'ready';
