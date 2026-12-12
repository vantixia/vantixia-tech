// @ts-check
/*
  Pages with a service diagram (module, after motion.js and chapters.js).
  1. [data-build]: a sticky panel with one small line diagram per row (inline SVG from the data below). The row nearest
     mid-screen is active, or the row under the pointer or focus until the page next scrolls; its figure swaps in and its
     pulse runs once (under 4 s, no loop, so no pause control). With data-diagram="n" every row shares service n's one figure
     (service pages). Decorative: aria-hidden, the list carries the words.
  2. [data-orbit] (Home): gets .is-in on first view, which draws the rings and runs the pulses once (css/site.css).
  Not the lab diagram.js: 30 KB gzip alone (open questions 19, 24).
*/
import { addTask, state } from '../scroll.js';

const SVG_NS = 'http://www.w3.org/2000/svg';
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

/**
 * @typedef {{ layout: 'hub' | 'chain', core?: string, nodes: string[] }} ServiceDiagram
 * One diagram per service, in the order of the list.
 */
/** @type {ServiceDiagram[]} */
const SERVICES = [
  { layout: 'hub', core: 'Scope', nodes: ['Workshops', 'User flows', 'Prototype', 'Threat model', 'Backlog'] },
  { layout: 'hub', core: 'Web app', nodes: ['Frontend', 'API', 'Database', 'Auth', 'Pipeline'] },
  { layout: 'hub', core: 'Mobile app', nodes: ['iOS', 'Android', 'Backend API', 'Store release'] },
  { layout: 'hub', core: 'API', nodes: ['Gateway', 'Services', 'Queues', 'Data store', 'Access control'] },
  { layout: 'hub', core: 'LLM feature', nodes: ['Prompts', 'Guardrails', 'Tools', 'Your data', 'Output checks'] },
  { layout: 'chain', nodes: ['Commit', 'Build', 'Test', 'Deploy', 'Monitor'] },
  { layout: 'hub', core: 'Every merge', nodes: ['Unit', 'Integration', 'End-to-end', 'Regression'] },
  { layout: 'hub', core: 'Your code', nodes: ['Code review', 'Dependencies', 'Configuration', 'Pentest', 'Fix plan'] },
];

const W = 480;
const H = 384;
const CHAR = 7.4; // width of one mono label character at 12px, plus a little
const NODE_H = 32;

/**
 * @param {string} tag
 * @param {Record<string, string | number>} attrs
 * @param {string} [text]
 */
function el(tag, attrs, text) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, String(value));
  if (text !== undefined) node.textContent = text;
  return node;
}

/**
 * A pulse: a dot that starts at (x0, y0) and travels (dx, dy); the stylesheet moves it with --dx and --dy.
 * @param {number} x0 @param {number} y0 @param {number} dx @param {number} dy @param {number} i
 */
function pulse(x0, y0, dx, dy, i) {
  const dot = el('circle', { class: 'dg-pulse', cx: x0, cy: y0, r: 4 });
  dot.style.setProperty('--dx', `${dx.toFixed(1)}px`);
  dot.style.setProperty('--dy', `${dy.toFixed(1)}px`);
  dot.style.setProperty('--i', String(i));
  return dot;
}

/**
 * @param {number} cx @param {number} cy @param {string} label @param {string} cls
 */
function node(cx, cy, label, cls) {
  const w = Math.round(label.length * CHAR + 26);
  const g = el('g', { class: cls });
  g.append(
    el('rect', { class: 'dg-box', x: (cx - w / 2).toFixed(1), y: cy - NODE_H / 2, width: w, height: NODE_H }),
    el('text', { class: 'dg-label', x: cx, y: cy + 4, 'text-anchor': 'middle' }, label)
  );
  return g;
}

/** @param {ServiceDiagram} spec */
function drawDiagram(spec) {
  const svg = el('svg', { class: 'dg', viewBox: `0 0 ${W} ${H}`, focusable: 'false', 'aria-hidden': 'true' });
  const lines = el('g', {});
  const dots = el('g', {});
  const boxes = el('g', {});
  const cx = W / 2;
  const cy = H / 2;
  if (spec.layout === 'hub' && spec.core) {
    const n = spec.nodes.length;
    spec.nodes.forEach((label, i) => {
      const angle = -Math.PI / 2 + (i * 2 * Math.PI) / n;
      const x = cx + 178 * Math.cos(angle);
      const y = cy + 128 * Math.sin(angle);
      lines.append(el('line', { class: 'dg-line', x1: cx, y1: cy, x2: x.toFixed(1), y2: y.toFixed(1) }));
      dots.append(pulse(cx, cy, x - cx, y - cy, i));
      boxes.append(node(x, y, label, 'dg-node'));
    });
    boxes.append(node(cx, cy, spec.core, 'dg-core'));
  } else {
    // A vertical chain: one light per hop
    const gap = (H - 56) / (spec.nodes.length - 1);
    spec.nodes.forEach((label, i) => {
      const y = 28 + i * gap;
      if (i > 0) {
        lines.append(el('line', { class: 'dg-line', x1: cx, y1: 28 + (i - 1) * gap, x2: cx, y2: y }));
        dots.append(pulse(cx, 28 + (i - 1) * gap, 0, gap, i - 1));
      }
      boxes.append(node(cx, y, label, i === 0 ? 'dg-core' : 'dg-node'));
    });
  }
  svg.append(lines, dots, boxes);
  return svg;
}

/* ---------- What We Build ---------- */
function initBuild() {
  const root = /** @type {HTMLElement | null} */ (document.querySelector('[data-build]'));
  if (!root) return;
  const rows = /** @type {HTMLElement[]} */ ([...root.querySelectorAll('.build__item')]);
  if (!rows.length) return;

  const stage = document.createElement('div');
  stage.className = 'build__stage';
  stage.setAttribute('aria-hidden', 'true');
  const one = root.dataset.diagram;
  const figures = (one === undefined ? rows : rows.slice(0, 1)).map((_, i) => {
    const fig = document.createElement('div');
    fig.className = 'build__figure';
    const spec = SERVICES[one === undefined ? i : +one];
    if (spec) fig.append(drawDiagram(spec));
    stage.append(fig);
    return fig;
  });
  root.append(stage);
  root.classList.add('is-live');

  let current = -1;
  /** @param {number} i */
  function setActive(i) {
    if (i === current) return;
    current = i;
    rows.forEach((row, n) => row.classList.toggle('is-active', n === i));
    figures.forEach((fig, n) => fig.classList.toggle('is-on', n === (one === undefined ? i : 0)));
  }
  if (one === undefined) setActive(0);

  let heldAt = Number.NaN;
  rows.forEach((row, i) => {
    const hold = () => {
      heldAt = state.y;
      setActive(i);
    };
    row.addEventListener('pointerenter', hold);
    row.addEventListener('focusin', hold);
  });

  addTask({
    read(viewport) {
      const vh = viewport();
      const box = root.getBoundingClientRect();
      if (box.bottom < 0 || box.top > vh) return null;
      const line = vh * 0.5;
      let best = 0;
      let bestDistance = Infinity;
      rows.forEach((row, i) => {
        const r = row.getBoundingClientRect();
        const d = Math.abs((r.top + r.bottom) / 2 - line);
        if (d < bestDistance) {
          bestDistance = d;
          best = i;
        }
      });
      return { best, y: state.y };
    },
    /** @param {{ best: number, y: number }} next */
    write(next) {
      if (next.y === heldAt) return;
      heldAt = Number.NaN;
      setActive(next.best);
    },
  });
}

/* ---------- The Difference: the orbit draws and pulses once, on entry ---------- */
function initOrbit() {
  const orbit = document.querySelector('[data-orbit]');
  if (!orbit || reduced.matches || !('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver(
    (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      orbit.classList.add('is-in');
      observer.disconnect();
    },
    { threshold: 0.4 }
  );
  observer.observe(orbit);
}

initBuild();
initOrbit();
