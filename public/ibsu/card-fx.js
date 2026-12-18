/* IBSU — Card FX
   Adds, to every card across the site:
     1. Staggered ("asynchronous") entrance — cards in a grid cascade in,
        one after another, instead of all at once.
     2. A richer reveal — rise + scale-up + blur-clear (not just a fade).
     3. Gentle scroll parallax — cards drift at slightly different rates for depth.

   Design notes / why it doesn't fight the existing CSS:
     - Entrance is a keyframe ANIMATION, so it never touches the cards' own
       `transition` property (their hover background/colour/shadow stay intact).
     - Parallax is a custom property (--fx-par) used inside the resting transform,
       updated per-frame in a single rAF — instant, no transition lag.
     - data-reveal is stripped from these cards so the global reveal rule
       ([data-reveal].is-in { transform:none }) can't cancel the parallax.
     - Any card that already transitions its own transform (e.g. .degree's hover
       lift) opts out of parallax movement so the drift never smears.
*/
(function () {
  const reduce = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const SELECTOR = ".value, .school, .degree, .tri-card, .doctor, .manifesto-item";
  const cards = [...document.querySelectorAll(SELECTOR)];
  if (!cards.length) return;

  // ---- tag cards, compute per-grid stagger index + parallax depth ----
  const counts = new Map();
  cards.forEach((card) => {
    card.classList.add("fx-card");
    card.removeAttribute("data-reveal");          // hand entrance over to fx
    card.removeAttribute("data-reveal-delay");

    const parent = card.parentElement;
    const idx = counts.get(parent) || 0;
    counts.set(parent, idx + 1);

    // cascade: each subsequent card in a grid starts a touch later
    card.style.setProperty("--fx-delay", (idx * 0.085).toFixed(3) + "s");

    // depth 0 for cards that animate their own transform (avoid parallax lag),
    // otherwise a layered value so neighbours drift at different rates
    const tp = getComputedStyle(card).transitionProperty || "";
    const ownsTransform = /\btransform\b|\ball\b/.test(tp);
    card.dataset.fxDepth = ownsTransform ? "0" : (0.5 + (idx % 3) * 0.5).toFixed(2);
  });

  if (reduce) {
    cards.forEach((c) => c.classList.add("is-in"));
    return;
  }

  // ---- staggered entrance via IntersectionObserver ----
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -6% 0px" }
    );
    cards.forEach((c) => io.observe(c));
  } else {
    cards.forEach((c) => c.classList.add("is-in"));
  }

  // ---- scroll parallax ----
  // IMPORTANT: cards sit in gapless hairline grids (1px gaps showing the rule
  // colour). Moving cards INDIVIDUALLY splits those shared borders apart. So we
  // drift the whole GRID CONTAINER as one unit instead — depth is preserved and
  // the internal alignment never breaks. Each grid gets a slightly different
  // rate so the page still reads layered.
  cards.forEach((c) => c.style.setProperty("--fx-par", "0px")); // cards stay put

  const grids = [...new Set(cards.map((c) => c.parentElement))].map((el, i) => {
    el.style.willChange = "transform";
    return { el, depth: 0.55 + (i % 3) * 0.35 };
  });

  let raf = null;
  function tick() {
    raf = null;
    const vh = window.innerHeight;
    for (const g of grids) {
      const r = g.el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) continue;      // skip off-screen
      const rel = (r.top + r.height / 2 - vh / 2) / vh;        // ~ -0.6 .. 0.6
      const par = (rel * -14 * g.depth).toFixed(2);
      g.el.style.transform = "translate3d(0, " + par + "px, 0)";
    }
  }
  function schedule() { if (!raf) raf = requestAnimationFrame(tick); }

  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule, { passive: true });
  schedule();
})();
