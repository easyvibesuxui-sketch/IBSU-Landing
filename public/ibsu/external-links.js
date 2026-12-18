/* ==========================================================================
   external-links.js  —  SITE-WIDE RULE (single source of truth)
   --------------------------------------------------------------------------
   Every link that leaves the site (or is forced to open in a new tab) gets ONE
   consistent treatment: a diagonal ↗ arrow. Internal links keep their own
   arrows/glyphs untouched. This is the canonical way to tell "this stays on
   the site" (→ / open glyph) apart from "this goes elsewhere" (↗).

   HOW A LINK COUNTS AS EXTERNAL
     • target="_blank"                        → external, OR
     • absolute http(s) URL to a different host → external.
     Anchors (#…), mailto:, tel:, and same-host relative links are internal.

   OPT OUT: add  data-no-ext  to an <a> to skip it.

   Loaded once from every chrome injector (menu-core.js for the main site,
   media-chrome.js and clubs-chrome.js for the standalone concept sites), so
   the rule applies everywhere automatically. Re-run window.IBSU_markExternal()
   after injecting new markup or toggling language.
   ========================================================================== */
(function () {
  if (window.__extLinksInit) return;
  window.__extLinksInit = true;

  // Canonical external marker — a 45° diagonal ↗ arrow. Internal links use a
  // plain horizontal → arrow, so the two are always distinguishable. Drawn in
  // a 0 0 16 16 box.
  var VIEWBOX = "0 0 16 16";
  var PATHS = '<path d="M5 11 11 5"/><path d="M6 5h5v5"/>';

  // One stylesheet, injected once — keeps the rule self-contained.
  if (!document.getElementById("ext-links-style")) {
    var st = document.createElement("style");
    st.id = "ext-links-style";
    st.textContent =
      ".ext-arrow{display:inline-block;flex:none;width:.72em;height:.72em;" +
      "margin-left:.34em;vertical-align:-.06em;stroke:currentColor;fill:none;" +
      "stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;opacity:.7;" +
      "transition:opacity .18s,transform .18s;}" +
      "a:hover>.ext-arrow{opacity:1;transform:translate(1px,-1px);}";
    document.head.appendChild(st);
  }

  function isExternal(a) {
    if (a.hasAttribute("data-no-ext")) return false;
    var href = a.getAttribute("href");
    if (!href) return false;
    var h = href.trim();
    if (!h || h.charAt(0) === "#") return false;
    if (/^(mailto:|tel:|javascript:)/i.test(h)) return false;
    if (a.target === "_blank") return true;
    if (/^https?:\/\//i.test(h)) {
      try { return new URL(h, location.href).host !== location.host; }
      catch (e) { return true; }
    }
    return false;
  }

  // First child node that is an element or non-whitespace text.
  function firstSignificant(node) {
    for (var i = 0; i < node.childNodes.length; i++) {
      var n = node.childNodes[i];
      if (n.nodeType === 1) return n;
      if (n.nodeType === 3 && n.nodeValue.trim() !== "") return n;
    }
    return null;
  }

  // Last child node that is an element or non-whitespace text.
  function lastSignificant(node) {
    for (var i = node.childNodes.length - 1; i >= 0; i--) {
      var n = node.childNodes[i];
      if (n.nodeType === 1) return n;
      if (n.nodeType === 3 && n.nodeValue.trim() !== "") return n;
    }
    return null;
  }

  function makeArrow() {
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", VIEWBOX);
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("class", "ext-arrow");
    svg.innerHTML = PATHS;
    return svg;
  }

  // Turn an existing trailing arrow-svg into the canonical diagonal arrow,
  // preserving the component's own sizing (we only swap viewBox + paths).
  function convert(svg) {
    svg.setAttribute("viewBox", VIEWBOX);
    svg.innerHTML = PATHS;
    svg.classList.add("ext-arrow-swapped");
  }

  function mark(a) {
    if (a.getAttribute("data-ext") === "1") return;
    a.setAttribute("data-ext", "1");
    a.classList.add("is-external");

    // Strip any literal "open in new tab" label text left in the link.
    for (var i = a.childNodes.length - 1; i >= 0; i--) {
      var n = a.childNodes[i];
      if (n.nodeType === 3 && /open in new tab/i.test(n.nodeValue)) {
        n.nodeValue = n.nodeValue.replace(/open in new tab/gi, "").trim();
      }
    }

    // Icon-only links (social brand marks, glyph buttons): the icon IS the
    // content — never overwrite or supplement it.
    if (a.textContent.trim() === "") return;

    var last = lastSignificant(a);
    if (last && last.nodeType === 1) {
      // The link ends in an element. Is that element (or its own tail) an svg
      // acting as the trailing "go" arrow? If so, convert it in place.
      if (last.tagName.toLowerCase() === "svg") { convert(last); return; }
      var inner = lastSignificant(last);
      if (inner && inner.nodeType === 1 && inner.tagName.toLowerCase() === "svg") {
        convert(inner); return;
      }
    }
    // A leading decorative icon + label (download / catalog buttons): dropping
    // in the ↗ as well would leave TWO icons on one button. The external marker
    // is canonical, so the lone leading icon gives way to it.
    var first = firstSignificant(a);
    if (first && first.nodeType === 1 && first.tagName.toLowerCase() === "svg"
        && a.querySelectorAll("svg").length === 1 && a.textContent.trim() !== "") {
      first.parentNode.removeChild(first);
    }
    // Otherwise (text-ending link) simply append the arrow.
    a.appendChild(makeArrow());
  }

  function run(root) {
    var scope = root || document;
    var links = scope.querySelectorAll("a[href]");
    for (var i = 0; i < links.length; i++) {
      if (isExternal(links[i])) mark(links[i]);
    }
  }

  window.IBSU_markExternal = run;

  function boot() { run(); }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
  // Re-scan shortly after load to catch chrome/menu/feeds injected async,
  // and after any language toggle (which can re-render link text).
  setTimeout(function () { run(); }, 400);
  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-lang-toggle],[data-lang]");
    if (t) setTimeout(function () { run(); }, 80);
  }, true);
})();
