// @ts-check
/*
  scroll.js: the page's one scroll loop, and smooth wheel scrolling on desktops.

  - Lenis (js/vendor/lenis, MIT) smooths the mouse wheel only where there is a mouse: `(hover: hover) and
    (pointer: fine)` and no prefers-reduced-motion. Touch screens, pens and reduced motion keep native scroll.
    Lenis scrolls the window itself (no wrapper, no transformed content), so the page keeps native scrolling
    for everything else: the keyboard, the scrollbar, anchor links, focus moves and find-in-page all move the
    real scroll position, and Lenis follows them. A key press, a same-page link or an opening mobile menu
    stops a wheel glide first, so the glide never pulls the page back from where the visitor sent it.
  - One requestAnimationFrame loop for the page. Each frame it advances Lenis first, then runs the scroll
    tasks, the scroll listeners and the one-off frame callbacks, so everything reads the scroll position of
    this frame. It runs only while something is due: a scroll or resize event, a queued callback, a glide.
      addTask({ read, write })  every task reads its boxes first, then every task writes (no layout thrash)
      onScroll(fn)              fn(state) once a frame while the page scrolls; state = { y, limit, progress,
                                velocity, smooth }, progress 0 at the top and 1 at the foot
      frame(fn) / cancelFrame   requestAnimationFrame through this loop (js/moments/lib.js scrub uses it)
  - Lenis is fetched when the page goes idle and started by the first wheel event, so it costs nothing during page
    load (its classes on <html> restyle the page). That first wheel scrolls natively; the ones after it glide.
  - <html data-scroll="smooth" | "native"> once the choice is made (tests wait for it); Lenis also sets its
    own classes on <html> (.lenis once started, .lenis-smooth while gliding), styled in css/site.css (layer base).

  Loaded as a module, by js/motion.js and js/chapters.js (one shared instance).
*/

/** @typedef {{ read: (viewport: () => number) => unknown, write: (state: any) => void }} Task */
/** @typedef {{ y: number, limit: number, progress: number, velocity: number, smooth: boolean }} ScrollState */
/** @typedef {import('./vendor/lenis/lenis.mjs').default} LenisInstance */

const html = document.documentElement;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = matchMedia('(hover: hover) and (pointer: fine)');

/** @type {LenisInstance | null} */
let lenis = null;
/** @type {Promise<typeof import('./vendor/lenis/lenis.mjs').default> | null} */
let loading = null;

/** @type {Task[]} */
const tasks = [];
/** @type {Set<(state: ScrollState) => void>} */
const listeners = new Set();
/** @type {Set<FrameRequestCallback>} */
const queue = new Set();

/** @type {ScrollState} */
export const state = { y: 0, limit: 0, progress: 0, velocity: 0, smooth: false };

let raf = 0;
let dirty = true;
// No scroll-task pass before the page has loaded: a layout read while it is still settling forces a full layout
// (on a phone under Lighthouse's throttling, a 330 ms long task). The first pass runs on load; frame() callbacks
// (a moment's own scrub) are not held.
let loaded = document.readyState === 'complete';

function request() {
  if (!raf) raf = requestAnimationFrame(loop);
}

function markDirty() {
  dirty = true;
  if (loaded) request();
}

if (!loaded) {
  addEventListener('load', () => {
    loaded = true;
    request();
  }, { once: true });
}

/** @param {number} time */
function loop(time) {
  raf = 0;
  // Reading scrollY or the page's height brings layout up to date (a forced layout if anything changed), so they are
  // read only when needed: after Lenis has moved the page, and for scroll listeners. Tasks measure for themselves.
  if (lenis) {
    lenis.raf(time);
    if (scrollY !== state.y) dirty = true;
  }

  if (dirty && loaded) {
    dirty = false;
    let height = 0;
    const viewport = () => height || (height = innerHeight || html.clientHeight);
    if (listeners.size || lenis) {
      const y = scrollY;
      state.velocity = lenis ? lenis.velocity : y - state.y;
      state.y = y;
    }
    if (listeners.size) {
      state.limit = Math.max(0, html.scrollHeight - viewport());
      state.progress = state.limit > 0 ? Math.min(1, Math.max(0, state.y / state.limit)) : 0;
    }
    const states = tasks.map((task) => task.read(viewport));
    tasks.forEach((task, i) => {
      if (states[i] !== null && states[i] !== undefined) task.write(states[i]);
    });
    for (const fn of listeners) fn(state);
  }

  if (queue.size) {
    const due = [...queue];
    queue.clear();
    for (const fn of due) fn(time);
  }

  if (lenis && lenis.isScrolling === 'smooth') request();
}

/**
 * A scroll task: `read` measures (it may return null or undefined to skip its write), `write` changes styles.
 * @param {Task} task
 */
export function addTask(task) {
  tasks.push(task);
  markDirty();
}

/**
 * @param {(state: ScrollState) => void} fn
 * @returns {() => void} unsubscribe
 */
export function onScroll(fn) {
  listeners.add(fn);
  markDirty();
  return () => listeners.delete(fn);
}

/**
 * requestAnimationFrame through the page's one loop: fn runs next frame, after Lenis has moved the page.
 * @param {FrameRequestCallback} fn
 * @returns {FrameRequestCallback} the handle for cancelFrame
 */
export function frame(fn) {
  queue.add(fn);
  request();
  return fn;
}

/** @param {FrameRequestCallback} fn */
export function cancelFrame(fn) {
  queue.delete(fn);
}

/* ---------- Lenis: desktop wheel only ---------- */

const wanted = () => finePointer.matches && !reducedMotion.matches;

/** Stop a wheel glide where it is, before something native scrolls the page. */
function halt() {
  if (lenis && lenis.isScrolling === 'smooth') lenis.reset();
}

/** @param {MouseEvent} e */
function onClick(e) {
  const a = e.target instanceof Element ? e.target.closest('a[href*="#"]') : null;
  if (a instanceof HTMLAnchorElement && a.pathname === location.pathname && a.host === location.host) halt();
}

function syncMenu() {
  if (!lenis) return;
  if (html.classList.contains('nav-open')) lenis.stop();
  else lenis.start();
}

/** Fetch Lenis once, when the page is idle (never on a device that does not want it). */
function load() {
  if (!loading) loading = import('./vendor/lenis/lenis.mjs').then((m) => m.default);
  return loading;
}

/**
 * The first wheel on the page starts Lenis, so nothing about it runs during page load (its <html> classes restyle
 * the page). That first wheel scrolls natively; Lenis smooths the ones after it.
 */
async function start() {
  if (lenis || !wanted()) return;
  try {
    const Lenis = await load();
    if (lenis || !wanted()) return;
    lenis = new Lenis({
      autoRaf: false,
      anchors: false,
      smoothWheel: true,
      syncTouch: false,
      allowNestedScroll: true,
      stopInertiaOnNavigate: true,
    });
    // a glide drives the loop; each wheel event requests the frame that starts it
    addEventListener('wheel', request, { passive: true });
    state.smooth = true;
    syncMenu();
    request();
  } catch (error) {
    // native scroll stays; say why for whoever is debugging
    console.warn('smooth scroll unavailable:', error);
    html.dataset.scroll = 'native';
  }
}

function arm() {
  html.dataset.scroll = 'smooth';
  addEventListener('wheel', start, { passive: true, once: true });
  const idle = () => load().catch(() => {});
  if ('requestIdleCallback' in window) requestIdleCallback(idle, { timeout: 4000 });
  else setTimeout(idle, 1500);
}

function stop() {
  removeEventListener('wheel', start);
  if (lenis) {
    lenis.destroy();
    lenis = null;
    removeEventListener('wheel', request);
  }
  state.smooth = false;
  html.dataset.scroll = 'native';
}

function choose() {
  if (wanted()) {
    if (!lenis) arm();
  } else stop();
}

addEventListener('scroll', markDirty, { passive: true });
addEventListener('resize', markDirty, { passive: true });
addEventListener('keydown', halt, { capture: true });
addEventListener('click', onClick, { capture: true });
reducedMotion.addEventListener('change', choose);
finePointer.addEventListener('change', choose);
new MutationObserver(syncMenu).observe(html, { attributes: true, attributeFilter: ['class'] });

if (wanted()) arm();
else html.dataset.scroll = 'native';
