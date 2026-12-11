// @ts-check
/*
  chapters.js: the page is a run of chapters, `section[data-chapter="ink" | "paper"]` (css/site.css, layer "chapter").

  - <html data-theme> is the ground of the chapter under the header's bottom edge, so the sticky header takes the
    chapter beneath it (css: html[data-theme="paper"] .site-header). Without script there is no data-theme and the
    header stays ink, which is the page default.
  - <html data-rail-theme> is the ground of the current chapter (the one under the middle of the screen), for the
    edge rail, which sits mid-screen.
  - The header gets [data-compact] once the first chapter is behind it. Compact is drawn with transform and opacity
    only, never a height change, so nothing below it moves and --header-h stays true.
  - The edge rail, `nav[data-rail]` with one `a[href="#chapter-id"]` per chapter, marks the current chapter with
    aria-current="true". A rail link scrolls to its chapter (smoothly unless reduced motion is set), updates the URL
    hash and moves focus to the chapter's heading, so keyboard and screen reader users land where they asked.
    While the mobile menu is open (html.nav-open, set by js/site.js) the rail is inert like the rest of the page.

  Reads layout on scroll and resize, at most once a frame; writes only attributes. Loaded as a module:
    <script type="module" src="/js/chapters.js"></script>
  <html data-chapters="ready"> once it has run (tests wait for it).
*/

const html = document.documentElement;
const header = /** @type {HTMLElement | null} */ (document.querySelector('[data-header]'));
const rail = /** @type {HTMLElement | null} */ (document.querySelector('[data-rail]'));
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

/** Top-level chapters only: a chapter nested in another chapter belongs to its parent. */
const chapters = /** @type {HTMLElement[]} */ (
  [...document.querySelectorAll('[data-chapter]')].filter((el) => !el.parentElement?.closest('[data-chapter]'))
);

/** @type {Map<HTMLElement, HTMLAnchorElement>} chapter to its rail link */
const railLinks = new Map();
if (rail) {
  for (const a of /** @type {NodeListOf<HTMLAnchorElement>} */ (rail.querySelectorAll('a[href^="#"]'))) {
    const target = document.getElementById(decodeURIComponent(a.hash.slice(1)));
    if (target && chapters.includes(target)) railLinks.set(target, a);
  }
}

/**
 * The chapter whose box spans a horizontal line at `y` (viewport px), or null.
 * @param {number} y
 * @returns {HTMLElement | null}
 */
function chapterAt(y) {
  for (const ch of chapters) {
    const r = ch.getBoundingClientRect();
    if (r.top <= y && r.bottom > y) return ch;
  }
  return null;
}

/** @param {HTMLElement | null} ch */
const groundOf = (ch) => (ch && ch.dataset.chapter === 'paper' ? 'paper' : 'ink');

/** @type {HTMLElement | null} */
let current = null;

function update() {
  const line = header ? header.getBoundingClientRect().bottom : 0;
  const underHeader = chapterAt(line + 1);
  const theme = groundOf(underHeader);
  if (html.dataset.theme !== theme) html.dataset.theme = theme;

  if (header && chapters.length) {
    const compact = chapters[0].getBoundingClientRect().bottom <= line;
    header.toggleAttribute('data-compact', compact);
  }

  const mid = chapterAt(innerHeight / 2) || current;
  if (mid !== current) {
    current = mid;
    for (const [ch, a] of railLinks) {
      if (ch === current) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    }
  }
  const railTheme = groundOf(current);
  if (html.dataset.railTheme !== railTheme) html.dataset.railTheme = railTheme;
}

let frame = 0;
const schedule = () => {
  if (!frame) frame = requestAnimationFrame(() => { frame = 0; update(); });
};

/**
 * The heading a rail link hands focus to: the chapter's first h1 to h3, made focusable by script only.
 * @param {HTMLElement} chapter
 * @returns {HTMLElement}
 */
function headingOf(chapter) {
  const h = /** @type {HTMLElement | null} */ (chapter.querySelector('h1, h2, h3'));
  const target = h || chapter;
  if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
  return target;
}

/** @param {MouseEvent} e */
function onRailClick(e) {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = /** @type {HTMLElement | null} */ (e.target instanceof Element ? e.target.closest('a[href^="#"]') : null);
  if (!a) return;
  const chapter = [...railLinks].find(([, link]) => link === a)?.[0];
  if (!chapter) return;
  e.preventDefault();
  chapter.scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth', block: 'start' });
  headingOf(chapter).focus({ preventScroll: true });
  if (location.hash !== `#${chapter.id}`) history.pushState(null, '', `#${chapter.id}`);
}

function syncRailInert() {
  if (rail) rail.inert = html.classList.contains('nav-open');
}

if (chapters.length) {
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
  rail?.addEventListener('click', onRailClick);
  new MutationObserver(syncRailInert).observe(html, { attributes: true, attributeFilter: ['class'] });
  syncRailInert();
  update();
}
html.dataset.chapters = 'ready';
