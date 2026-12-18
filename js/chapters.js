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

  Runs as one task on the page's scroll loop (js/scroll.js): it reads layout at most once a frame, then writes only
  attributes. Loaded as a module:
    <script type="module" src="/js/chapters.js"></script>
  <html data-chapters="ready"> once it has run (tests wait for it).
*/

import { addTask } from './scroll.js';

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

/** @typedef {{ theme: string, compact: boolean | null, mid: HTMLElement | null }} ChapterState */

/** Reads only: which chapter is under the header, whether the first is behind it, which is mid-screen. */
function read() {
  const line = header ? header.getBoundingClientRect().bottom : 0;
  const theme = groundOf(chapterAt(line + 1));
  const compact = header && chapters.length ? chapters[0].getBoundingClientRect().bottom <= line : null;
  const mid = chapterAt(innerHeight / 2) || current;
  return /** @type {ChapterState} */ ({ theme, compact, mid });
}

/** Writes only: attributes, never a layout read. @param {ChapterState} s */
function write(s) {
  if (html.dataset.theme !== s.theme) html.dataset.theme = s.theme;
  if (header && s.compact !== null) header.toggleAttribute('data-compact', s.compact);
  if (s.mid !== current) {
    current = s.mid;
    for (const [ch, a] of railLinks) {
      if (ch === current) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    }
  }
  const railTheme = groundOf(current);
  if (html.dataset.railTheme !== railTheme) html.dataset.railTheme = railTheme;
}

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
  // the first state now, so the header never shows the wrong ground; then on the page's one scroll loop
  write(read());
  addTask({ read, write });
  rail?.addEventListener('click', onRailClick);
  new MutationObserver(syncRailInert).observe(html, { attributes: true, attributeFilter: ['class'] });
  syncRailInert();
}
html.dataset.chapters = 'ready';
