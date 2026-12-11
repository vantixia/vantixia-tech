/*
  Vantixia Technologies: site behaviour. No dependencies, no external requests.
  Loaded with <script src="/js/site.js" defer></script> in <head>.
  Everything here is progressive: the page is complete and usable without it.
  Reveal on scroll, the reading progress bar, parallax and the Home sequence live in
  js/motion.js.
*/
(function () {
  "use strict";

  var doc = document;
  var root = doc.documentElement;
  var desktopNav = window.matchMedia("(min-width: 80rem)");

  /* ---------- Mobile navigation ---------- */
  function initNav() {
    var header = doc.querySelector("[data-header]");
    var toggle = doc.querySelector("[data-nav-toggle]");
    var nav = doc.querySelector("[data-nav]");
    if (!header || !toggle || !nav) return;

    // Everything except the header is inert while the menu is open, the skip link included.
    var outside = [doc.querySelector(".skip-link"), doc.getElementById("main"), doc.querySelector(".site-footer")].filter(Boolean);

    header.classList.add("is-enhanced");
    toggle.hidden = false;

    function setOpen(open, returnFocus) {
      // The panel starts below the header as rendered, which can be taller than
      // --header-h when text is enlarged or the brand wraps.
      if (open) root.style.setProperty("--nav-top", header.offsetHeight + "px");
      header.classList.toggle("is-open", open);
      root.classList.toggle("nav-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      outside.forEach(function (el) {
        if (open) el.setAttribute("inert", "");
        else el.removeAttribute("inert");
      });
      if (open) {
        var first = nav.querySelector("a, button");
        if (first) first.focus();
      } else if (returnFocus) {
        toggle.focus();
      }
    }

    function isOpen() {
      return toggle.getAttribute("aria-expanded") === "true";
    }

    toggle.addEventListener("click", function () {
      setOpen(!isOpen(), true);
    });

    doc.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && isOpen()) {
        event.preventDefault();
        setOpen(false, true);
      }
    });

    // Close when focus moves outside the header (for example Shift+Tab past the brand)
    header.addEventListener("focusout", function (event) {
      if (!isOpen()) return;
      var next = event.relatedTarget;
      if (next && !header.contains(next)) setOpen(false, false);
    });

    // Following an in-page or same-page link should close the menu
    nav.addEventListener("click", function (event) {
      if (event.target.closest("a") && isOpen()) setOpen(false, false);
    });

    // Leaving the mobile layout resets the menu
    var onChange = function (event) {
      if (event.matches && isOpen()) setOpen(false, false);
    };
    if (desktopNav.addEventListener) desktopNav.addEventListener("change", onChange);
    else if (desktopNav.addListener) desktopNav.addListener(onChange);
  }

  /* ---------- Active nav link (fallback if sync-partials did not set it) ---------- */
  function initActiveLink() {
    // The 404 page is served for any unknown URL, so its path says nothing about the section.
    if (doc.body && doc.body.getAttribute("data-page") === "not-found") return;
    var links = doc.querySelectorAll(".site-nav .nav-link");
    if (!links.length) return;
    for (var i = 0; i < links.length; i++) {
      if (links[i].hasAttribute("aria-current")) return;
    }
    var path = window.location.pathname.replace(/index\.html$/, "");
    if (path.charAt(path.length - 1) !== "/") path += "/";
    var best = null;
    var bestLen = 0;
    links.forEach(function (link) {
      var href = link.getAttribute("href") || "";
      if (href === "/" || href.charAt(0) !== "/") return;
      if (path.indexOf(href) === 0 && href.length > bestLen) {
        best = link;
        bestLen = href.length;
      }
    });
    if (best) best.setAttribute("aria-current", path === best.getAttribute("href") ? "page" : "true");
  }

  /* ---------- Scrollable table regions ---------- */
  // A table region needs a tab stop only while it actually scrolls; stacked on
  // phones it does not, and the extra stop is just noise.
  function initScrollRegions() {
    var regions = doc.querySelectorAll(".table-scroll[tabindex]");
    if (!regions.length) return;
    var update = function () {
      regions.forEach(function (el) {
        if (el.scrollWidth > el.clientWidth + 1) el.setAttribute("tabindex", "0");
        else if (el !== doc.activeElement) el.removeAttribute("tabindex");
      });
    };
    update();
    var timer = 0;
    window.addEventListener("resize", function () {
      window.clearTimeout(timer);
      timer = window.setTimeout(update, 150);
    });
  }

  /* ---------- Current year ---------- */
  function initYear() {
    var year = String(new Date().getFullYear());
    doc.querySelectorAll("[data-year]").forEach(function (el) {
      el.textContent = year;
    });
  }

  function init() {
    initNav();
    initActiveLink();
    initScrollRegions();
    initYear();
  }

  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", init);
  else init();
})();
