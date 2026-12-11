/*
  Vantixia Technologies: motion. No dependencies, no external requests.
  Loaded on every page with <script src="/js/motion.js" defer></script> after site.js.

  What it does (each part is skipped when its markup is absent):
  - Reveal on scroll for [data-reveal] (one IntersectionObserver for the page).
    "wipe" and "step" run on CSS view timelines where the browser supports them,
    so they are only observed here as a fallback; "rows" always runs here.
  - Reading progress bar ([data-progress], in the header partial): CSS scroll()
    timeline where supported, otherwise --progress is written here. Under reduced
    motion --progress is still written, so the bar stays as a static indicator.
  - Parallax on the diagonal strokes ([data-parallax]): CSS view timelines where
    supported, otherwise --parallax (transform only) is written here. "hero" (Home
    hero, inner page heroes) moves only as the hero scrolls away; "stroke" (a
    .section--v divider) slides into place as its section rises to mid-viewport.
  - Process timeline ([data-timeline]): CSS view timelines where supported,
    otherwise .is-drawing, --draw (0 to 1) and .is-reached on each stage are set
    here, so the line's tip follows the middle of the viewport.
  - Built, Then Broken ([data-sequence]): on wide, tall-enough screens the section
    is pinned with position: sticky and data-step follows the native scroll.
  - Home hero mark ([data-reveal="draw"]): on phones it sits below the fold, so its
    load draw is held (.is-pending) until it enters, by the reveal observer above.
  - Home hero 3D mark ([data-logo3d]): js/logo3d.js, imported when idle and in view,
    takes over from the 2D draw (see initLogo3d for the conditions and fallbacks).

  Each scroll task has a read phase and a write phase: every task reads its boxes
  first, then every task writes, so a frame never interleaves layout reads with
  style writes.

  Under prefers-reduced-motion: reduce none of it runs (bar aside) and the CSS shows
  every element in its final state. The page is complete without this file.
*/
(function () {
  "use strict";

  var doc = document;
  var root = doc.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  // Pinned only where all five steps fit under the header (about 1280 by 800 and up)
  var pinQuery = window.matchMedia("(min-width: 60rem) and (min-height: 50rem)");
  var supportsCss = window.CSS && typeof window.CSS.supports === "function";
  var hasScrollTimeline = supportsCss && CSS.supports("animation-timeline: scroll()");
  var hasViewTimeline = supportsCss && CSS.supports("animation-timeline: view()");

  function onChange(query, fn) {
    if (query.addEventListener) query.addEventListener("change", fn);
    else if (query.addListener) query.addListener(fn);
  }

  /* ---------- One rAF-throttled scroll and resize loop ---------- */
  // Each task is { read: function (viewport) { return state; }, write: function (state) {} }.
  // All reads run before any write. read gets a viewport-height getter (measured at
  // most once per frame, only if a task asks) and may return null to skip its write.
  var tasks = [];
  var ticking = false;

  function runTasks() {
    ticking = false;
    var height = 0;
    var viewport = function () {
      return height || (height = window.innerHeight || root.clientHeight);
    };
    var states = [];
    var i;
    for (i = 0; i < tasks.length; i++) states.push(tasks[i].read(viewport));
    for (i = 0; i < tasks.length; i++) {
      if (states[i] !== null && states[i] !== undefined) tasks[i].write(states[i]);
    }
  }

  function requestTick() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(runTasks);
  }

  function addTask(task) {
    tasks.push(task);
    if (tasks.length === 1) {
      window.addEventListener("scroll", requestTick, { passive: true });
      window.addEventListener("resize", requestTick, { passive: true });
      // First measurement once the page has laid itself out, not during start-up
      if (doc.readyState === "complete") requestTick();
      else window.addEventListener("load", requestTick, { once: true });
    }
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  /* ---------- Reveal on scroll ---------- */
  function initReveal() {
    var all = doc.querySelectorAll("[data-reveal]");
    if (!all.length || !("IntersectionObserver" in window)) return;

    var items = [];
    all.forEach(function (el) {
      var kind = el.getAttribute("data-reveal");
      // CSS view timelines already handle these two. "rows" stays here on purpose:
      // a scroll-driven row would stay composited (soft text) after it has risen in.
      if (hasViewTimeline && (kind === "wipe" || kind === "step")) return;
      items.push(el);
    });
    if (!items.length) return;

    // The observer's first report on each element doubles as the fold check, so
    // nothing is measured synchronously: an element already on screen is left alone,
    // one below the fold is hidden until it enters. Nothing visible ever blinks out.
    var seen = typeof WeakSet === "function" ? new WeakSet() : null;
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          var el = entry.target;
          var first = seen && !seen.has(el);
          if (seen) seen.add(el);
          if (entry.isIntersecting) {
            if (!first) {
              el.classList.add("is-revealed");
              el.classList.remove("is-pending");
            }
            observer.unobserve(el);
          } else if (
            first &&
            // A held draw shows nothing (its first frame is empty), so it may wait
            // even when it peeks above the fold; anything else only when fully below
            (el.getAttribute("data-reveal") === "draw" ||
              (entry.rootBounds && entry.boundingClientRect.top >= entry.rootBounds.bottom / 0.92))
          ) {
            el.classList.add("is-pending");
          } else if (first) {
            observer.unobserve(el); // already on screen or above it: leave it shown
          }
        });
      },
      // rootBounds.bottom is 92% of the viewport height because of this bottom margin
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    if (!seen) return;

    items.forEach(function (el) {
      if (el.getAttribute("data-reveal") === "rows") {
        // Row index for the fallback stagger (CSS custom property, not an inline style rule)
        Array.prototype.forEach.call(el.children, function (row, i) {
          row.style.setProperty("--i", String(i));
        });
      }
      observer.observe(el);
    });

    // Switching to reduced motion mid-visit shows everything at once.
    onChange(reduceMotion, function (event) {
      if (!event.matches) return;
      observer.disconnect();
      doc.querySelectorAll(".is-pending").forEach(function (el) {
        el.classList.remove("is-pending");
      });
    });
  }

  /* ---------- Reading progress (fallback, and the static bar under reduced motion) ---------- */
  function initProgress() {
    var bar = doc.querySelector("[data-progress]");
    if (!bar) return;
    addTask({
      read: function (viewport) {
        // The CSS scroll() timeline drives the bar unless motion is reduced
        if (hasScrollTimeline && !reduceMotion.matches) return null;
        var max = root.scrollHeight - viewport();
        return max > 0 ? clamp(window.scrollY / max, 0, 1) : 0;
      },
      write: function (p) {
        bar.style.setProperty("--progress", p.toFixed(4));
      }
    });
  }

  /* ---------- Parallax on the diagonal strokes (fallback) ---------- */
  // --parallax runs from 1 (element entering at the bottom) to -1 (leaving at the top),
  // the same range the CSS view timelines cover. A hero only moves as it exits (0 to 1);
  // a stroke runs from 1 (top at the bottom of the viewport) to 0 (top at mid-viewport).
  function initParallax() {
    if (hasScrollTimeline && hasViewTimeline) return;
    var els = doc.querySelectorAll("[data-parallax]");
    if (!els.length) return;
    addTask({
      read: function (getViewport) {
        var viewport = getViewport();
        var values = [];
        els.forEach(function (el) {
          var rect = el.getBoundingClientRect();
          if (rect.bottom < -viewport || rect.top > viewport * 2) {
            values.push(null);
            return;
          }
          var value;
          var kind = el.getAttribute("data-parallax");
          if (kind === "hero") {
            var hero = el.closest(".hero, .page-hero") || el;
            var box = hero.getBoundingClientRect();
            value = clamp(-box.top / Math.max(box.height, 1), 0, 1);
          } else if (kind === "stroke") {
            value = clamp((rect.top - viewport / 2) / (viewport / 2), 0, 1);
          } else {
            var p = (viewport - rect.top) / (viewport + rect.height);
            value = 1 - 2 * clamp(p, 0, 1);
          }
          values.push(value);
        });
        return values;
      },
      write: function (values) {
        els.forEach(function (el, i) {
          if (values[i] !== null) el.style.setProperty("--parallax", values[i].toFixed(4));
        });
      }
    });
  }

  /* ---------- Process timeline (fallback) ---------- */
  // The line's tip and the node fills follow the middle of the viewport, as the CSS
  // view timelines do. All boxes are read before anything is written.
  function initTimeline() {
    if (hasScrollTimeline && hasViewTimeline) return;
    var lines = doc.querySelectorAll("[data-timeline]");
    if (!lines.length) return;
    // Matches the node's offset from the top of its stage (about 2rem)
    var nodeOffset = 32;
    lines.forEach(function (line) {
      line.classList.add("is-drawing");
    });
    addTask({
      read: function (getViewport) {
        var middle = getViewport() / 2;
        var states = [];
        lines.forEach(function (line) {
          var rect = line.getBoundingClientRect();
          var steps = line.querySelectorAll(".timeline__step");
          var reached = [];
          steps.forEach(function (step) {
            reached.push(step.getBoundingClientRect().top + nodeOffset <= middle);
          });
          // The line starts lineTop below the list's top (.timeline::after top:
          // 0.6rem), so its tip sits at the middle of the viewport
          var lineTop = parseFloat(window.getComputedStyle(line, "::after").top) || 0;
          var length = Math.max(rect.height - lineTop, 1);
          var draw = clamp((middle - rect.top - lineTop) / length, 0, 1);
          states.push({ line: line, steps: steps, reached: reached, draw: draw });
        });
        return states;
      },
      write: function (states) {
        states.forEach(function (state) {
          state.line.style.setProperty("--draw", state.draw.toFixed(4));
          state.steps.forEach(function (step, i) {
            step.classList.toggle("is-reached", state.reached[i]);
          });
        });
      }
    });
    // Switching to reduced motion mid-visit shows the complete line (the CSS does
    // the rest); switching back resumes drawing on the next scroll.
    onChange(reduceMotion, function (event) {
      lines.forEach(function (line) {
        line.classList.toggle("is-drawing", !event.matches);
      });
    });
  }

  /* ---------- Built, Then Broken: pinned sequence ---------- */
  function initSequence() {
    var section = doc.querySelector("[data-sequence]");
    if (!section) return;
    var steps = section.querySelectorAll("[data-step]");
    var stage = section.querySelector(".sequence__stage");
    if (!steps.length || !stage) return;
    var count = steps.length;
    var current = 0;
    var pinned = false;
    var started = false;

    function setStep(n) {
      if (n === current) return;
      current = n;
      section.setAttribute("data-step", String(n));
      steps.forEach(function (step) {
        if (Number(step.getAttribute("data-step")) === n) step.setAttribute("aria-current", "step");
        else step.removeAttribute("aria-current");
      });
    }

    // p runs from 0 (stage just stuck under the header) to 1 (about to unstick);
    // each of the five steps owns one fifth of that travel (35svh)
    function read() {
      if (!pinned) return null;
      var rect = section.getBoundingClientRect();
      var travel = section.offsetHeight - stage.offsetHeight;
      var top = parseFloat(window.getComputedStyle(stage).top) || 0;
      var p = travel > 0 ? clamp((top - rect.top) / travel, 0, 1) : 0;
      return Math.min(count, Math.floor(p * count) + 1);
    }

    function setPinned() {
      var want = pinQuery.matches && !reduceMotion.matches;
      if (want === pinned) return;
      pinned = want;
      section.classList.toggle("is-pinned", want);
      if (want) {
        if (!current) setStep(1);
        if (started) requestTick();
      } else {
        current = 0;
        section.removeAttribute("data-step");
        steps.forEach(function (step) {
          step.removeAttribute("aria-current");
        });
      }
    }

    setPinned();
    started = true;
    onChange(pinQuery, setPinned);
    onChange(reduceMotion, setPinned);
    addTask({ read: read, write: setStep });
  }

  /* ---------- Home hero: interactive 3D mark ---------- */
  // js/logo3d.js is imported only when the page has loaded and gone idle, the hero is on
  // screen, motion is allowed, the device is not low on memory or saving data, and a
  // WebGL context can be made (made here, so no WebGL means no download). Until then,
  // and whenever any of that fails, the 2D trace is the mark. The scroll task below is
  // its only observer: it reports visibility (rendering pauses off screen), the split
  // as the hero leaves (0 to 1, like the hero parallax) and the trace's box for tilt.
  function initLogo3d() {
    var mark = doc.querySelector("[data-logo3d]");
    if (!mark || !window.WebGLRenderingContext || !window.ResizeObserver) return;
    var nav = window.navigator;
    if (nav.deviceMemory && nav.deviceMemory < 4) return;
    if (nav.connection && nav.connection.saveData) return;
    var hero = mark.closest(".hero") || mark;
    var trace = mark.querySelector(".v-trace--hero") || mark;
    var api = null;
    var state = null;
    var idle = false;
    var started = false;

    function start() {
      if (started || !idle || !state || !state.visible || reduceMotion.matches) return;
      started = true;
      var canvas = doc.createElement("canvas");
      canvas.className = "hero__canvas";
      var attributes = { alpha: true, premultipliedAlpha: true, antialias: true, depth: true, powerPreference: "low-power" };
      var gl = null;
      try {
        gl = canvas.getContext("webgl2", attributes) || canvas.getContext("webgl", attributes);
      } catch (error) {
        gl = null;
      }
      if (!gl) return;
      import("/js/logo3d.js")
        .then(function (module) {
          if (reduceMotion.matches) return;
          api = module.mount({ mark: mark, canvas: canvas });
          api.update(state);
        })
        .catch(function (error) {
          // The 2D trace stays; say why in the console for whoever is debugging
          if (window.console) window.console.warn("3D mark unavailable:", error);
        });
    }

    addTask({
      read: function (viewport) {
        var box = hero.getBoundingClientRect();
        var height = viewport();
        return {
          visible: box.bottom > 0 && box.top < height,
          split: clamp(-box.top / Math.max(box.height, 1), 0, 1),
          box: trace.getBoundingClientRect()
        };
      },
      write: function (next) {
        state = next;
        if (api) api.update(next);
        else start();
      }
    });

    function goIdle() {
      var done = function () {
        idle = true;
        start();
      };
      if ("requestIdleCallback" in window) window.requestIdleCallback(done, { timeout: 2500 });
      else window.setTimeout(done, 800);
    }
    if (doc.readyState === "complete") goIdle();
    else window.addEventListener("load", goIdle, { once: true });

    onChange(reduceMotion, function (event) {
      if (event.matches && api) {
        api.destroy();
        api = null;
      }
    });
  }

  function init() {
    if (reduceMotion.matches) {
      // The sequence still listens, so it pins if reduced motion is switched off later;
      // the progress bar is written as a static indicator.
      initProgress();
      initSequence();
      return;
    }
    initReveal();
    initProgress();
    initParallax();
    initTimeline();
    initSequence();
    initLogo3d();
  }

  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", init);
  else init();
})();
