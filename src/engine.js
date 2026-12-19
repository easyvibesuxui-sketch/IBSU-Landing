// F engine: one long cut-paper picture.
// Every scene is a tall section with a sticky stage; the next section overlaps the last screen of the previous one,
// so its paper (with a Kling torn top edge) slides up over the still-pinned scene. Inside a stage every Kling layer
// sits on a depth plane P0 (sky) … P4 (near) and P5 (plates, fixed to the stage). Scroll moves the planes at
// different speeds, the pointer adds a little depth on desktop, and the mid/near planes stand up on a paper hinge
// as a scene arrives (the pop-up book). Only transform and opacity change per frame, in one rAF loop.
// Art is never drawn here: every picture is an <img> of a Kling layer.

import { ART } from './art-sizes.js';

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const range = (v, a, b) => clamp((v - a) / (b - a));
const bez = (x1, y1, x2, y2) => { // cubic-bezier easing (same curves as the motion tokens)
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const fx = (t) => ((ax * t + bx) * t + cx) * t;
  return (x) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 6; i++) { const d = fx(t) - x; const dx = (3 * ax * t + 2 * bx) * t + cx; if (Math.abs(d) < 1e-4 || !dx) break; t -= d / dx; }
    return ((ay * t + by) * t + cy) * t;
  };
};
export const EASE = {
  out: bez(0.22, 1, 0.36, 1),     // paper-out
  in: bez(0.64, 0, 0.78, 0),      // paper-in
  hinge: bez(0.34, 1.36, 0.64, 1), // pop-ups and doors: one small overshoot
  sway: bez(0.37, 0, 0.63, 1),
  inOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2),
};
// Cubic Bézier point (paths in stage fractions)
export const bpath = (P, t) => {
  const u = 1 - t;
  return [0, 1].map((k) => u * u * u * P[0][k] + 3 * u * u * t * P[1][k] + 3 * u * t * t * P[2][k] + t * t * t * P[3][k]);
};

// Depth planes: scroll speed s (1 = glued to the scene), pointer shift m (px), hinge angle (deg) and its start
// (screens before the scene pins). Aurelia's speeds (spec 4), Amalasuntha's pointer and hinge values (motion 3, 5).
export const PLANES = [
  { s: 0.12, m: 2, hinge: 0 },
  { s: 0.35, m: 5, hinge: 0 },
  { s: 0.6, m: 8, hinge: 58, at: -0.6 },
  { s: 1.0, m: 0, hinge: 70, at: -0.45 },
  { s: 1.3, m: 14, hinge: 80, at: -0.3 },
  { s: 1.0, m: 0, hinge: 0 },
];

export const phoneQuery = matchMedia('(max-width: 720px)');
export const mode = () => (phoneQuery.matches ? 'phone' : 'desktop');
export const media = (name) => `media/f/${mode() === 'phone' ? 'p' : 'd'}/${name}.webp`;

const h = (tag, cls, attrs = {}) => {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  return el;
};
export { h };

// A Kling image that loads with its scene (lazy). `name` is the file name in media/f/{d,p}/ or a full path.
export function art(name, cls = '') {
  const img = h('img', `art ${cls}`.trim(), { alt: '', decoding: 'async', draggable: 'false' });
  img.dataset.art = name;
  return img;
}
const srcOf = (name) => (name.includes('/') ? name : media(name));

// A layer: { name, plane, x, y, w | h, ax, ay, flip, cover, hgt, idle, cls, s, children, phone: {…} }
// x / y: anchor point in % of the stage; w / h: CSS lengths; ax / ay: anchor inside the layer (0..1).
// cover: full-bleed backdrop, `hgt` % of the stage tall, centred on y. Phone overrides any field via `phone`.
export function layer(def) {
  const el = h('div', `lyr lyr--p${def.plane ?? 3}${def.cls ? ` ${def.cls}` : ''}`);
  if (def.name) el.dataset.name = def.name;
  const inner = h('div', 'lyr__in');
  if (def.idle) {
    inner.classList.add(`idle-${def.idle}`);
    inner.style.setProperty('--d', `${def.dur ?? 4}s`);
    inner.style.setProperty('--ph', `${-(Math.random() * (def.dur ?? 4)).toFixed(2)}s`);
  }
  if (def.src !== null) {
    const img = art(def.src || def.name, def.flip ? 'is-flip' : '');
    if (def.imgCls) img.classList.add(...def.imgCls.split(' '));
    inner.append(img);
  }
  (def.children || []).forEach((c) => inner.append(c));
  el.append(inner);
  const L = {
    def, el, inner,
    plane: def.plane ?? 3,
    ex: 0, ey: 0, er: 0, es: 1, esx: 1, esy: 1, ery: 0, eo: 1, // per-frame extras set by the scene
    kx: def.kx, last: '', lastO: '',
  };
  return L;
}

function placeLayer(L) {
  const g = { ...L.def, ...(mode() === 'phone' ? L.def.phone || {} : {}) };
  const st = L.el.style;
  L.hidden = !!g.hide;
  st.display = g.hide ? 'none' : '';
  if (g.cover) {
    st.left = '50%'; st.top = `${g.y ?? 50}%`;
    const ratio = g.ratio || 1.77;
    st.width = `max(${g.minw || '118vw'}, ${((g.hgt || 150) * ratio).toFixed(1)}svh)`;
    st.height = ''; st.translate = '-50% -50%';
    return;
  }
  st.left = `${g.x ?? 50}%`; st.top = `${g.y ?? 100}%`;
  st.width = g.w || (g.h ? 'auto' : '');
  st.height = g.h || '';
  const byH = !!g.h && (!g.w || g.w === 'auto'), fill = !!g.h && !!g.w && g.w !== 'auto';
  L.el.classList.toggle('lyr--byh', byH);
  L.el.classList.toggle('lyr--fill', fill);
  const size = L.def.src !== null && ART[L.def.src || L.def.name];
  st.aspectRatio = size && !fill ? `${size[0]} / ${size[1]}` : '';
  st.translate = `${-(g.ax ?? 0.5) * 100}% ${-(g.ay ?? 1) * 100}%`;
  if (g.z !== undefined) st.zIndex = String(g.z);
  L.s = g.s ?? PLANES[L.plane].s;
}

export function createEngine({ reduced }) {
  const scenes = [];
  const pointer = { tx: 0, ty: 0, x: 0, y: 0, cx: -1e4, cy: -1e4, on: false };
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  let vw = innerWidth, vh = innerHeight, stageH = vh;
  let lenis = null;
  let t0 = performance.now();
  const subs = [];

  function add(scene) {
    scene.layers = scene.layers || [];
    scene.index = scenes.length;
    scenes.push(scene);
    return scene;
  }

  // Lazy loading: a scene's images load when it is within a screen and a half of the view (or when asked)
  function load(scene) {
    if (!scene || scene.loaded) return;
    scene.loaded = true;
    paint(scene.section);
    scene.onLoad?.();
  }
  // Images and 9-slice paper (border-image) of a scene get their sources
  function paint(rootEl) {
    // A layer hidden in this mode (display: none) keeps no source: its art may not exist in the other set
    const shown = (el) => { for (let e = el.closest('.lyr'); e; e = e.parentElement?.closest('.lyr')) if (e.style.display === 'none') return false; return true; };
    rootEl.querySelectorAll('img[data-art]').forEach((img) => { if (shown(img)) img.src = srcOf(img.dataset.art); });
    rootEl.querySelectorAll('[data-bi]').forEach((el) => { el.style.borderImageSource = `url(${srcOf(el.dataset.bi)})`; });
    const g = rootEl.querySelector('.grain');
    if (g) g.style.backgroundImage = `url(${srcOf('grain')})`;
  }
  function reloadArt() { // the phone / desktop set changed: swap every loaded image
    scenes.forEach((s) => { if (s.loaded) paint(s.section); });
  }

  function measure() {
    vw = innerWidth; vh = innerHeight;
    const first = scenes[0];
    stageH = first ? first.stage.offsetHeight || vh : vh;
    scenes.forEach((s, i) => {
      s.lifePx = (s.life / 100) * stageH;
      s.dwellPx = Math.max(1, ((s.dwell ?? s.life - 100) / 100) * stageH);
      if (reduced) { s.section.style.height = ''; s.section.style.marginTop = ''; }
      else {
        s.section.style.height = `${(s.lifePx + stageH).toFixed(0)}px`;
        s.section.style.marginTop = i ? `${-stageH}px` : '';
      }
      s.layers.forEach(placeLayer);
    });
    let y = 0;
    scenes.forEach((s) => { s.top = s.section.offsetTop; y = s.top; });
    scenes.forEach((s) => s.measure?.({ vw, vh: stageH, mode: mode() }));
    if (reduced && started) still();
    force = true;
  }
  let started = false;

  let force = true;
  const scrollY = () => window.scrollY;

  function frame(now) {
    const dt = Math.min(64, now - t0); t0 = now;
    const y = scrollY();
    // pointer parallax: lerped, frame-rate corrected
    const k = 1 - 0.92 ** (dt / 16.7);
    pointer.x += (pointer.tx - pointer.x) * k;
    pointer.y += (pointer.ty - pointer.y) * k;
    const R = (mode() === 'phone' ? 0.14 : 0.22) * stageH;
    const hingeK = mode() === 'phone' ? 0.8 : 1;

    for (const s of scenes) {
      const rel = y - s.top;
      s.p = rel / s.lifePx;
      s.q = clamp(rel / s.dwellPx);
      s.dp = rel / stageH; // screens since the stage pinned (negative while it slides in)
      const vis = s.dp > -1.05 && rel < s.lifePx + 2;
      if (s.dp > -2.5) load(s);
      if (s.dp > -1.5 && scenes[s.index + 1] && s.q > 0.2) load(scenes[s.index + 1]);
      if (vis !== s.vis) { s.vis = vis; s.section.classList.toggle('is-live', vis); }
      if (!vis && !force) continue;
      const ctx = { q: s.q, p: s.p, dp: s.dp, now, dt, vw, vh: stageH, mode: mode(), pointer, reduced };
      s.update?.(ctx);
      applyLayers(s, clamp(s.p, -0.6, 1), R, hingeK);
    }
    subs.forEach((fn) => fn({ y, now, dt, vw, vh: stageH, scenes, pointer }));
    force = false;
  }

  // Writes every layer's transform / opacity: plane speed, pointer depth, the paper hinge and the scene's extras
  function applyLayers(s, pp, R, hingeK, still = false) {
    for (const L of s.layers) {
      if (L.hidden) continue;
      const P = PLANES[L.plane];
      let ty = (1 - L.s) * R * (pp - 0.5) + L.ey;
      let tx = L.ex;
      if (!still && fine.matches && P.m) { tx -= pointer.x * P.m; ty -= pointer.y * P.m * 0.6; }
      let rx = 0;
      if (!still && P.hinge && !L.def.noHinge) {
        const e = s.intro !== undefined ? s.intro(L) : EASE.out(range(s.dp, P.at, P.at + 0.55));
        rx = P.hinge * hingeK * (1 - e);
      }
      let tr = `translate3d(${tx.toFixed(1)}px,${ty.toFixed(1)}px,0)`;
      if (rx > 0.05) tr += ` rotateX(${rx.toFixed(1)}deg)`;
      if (L.ery) tr += ` rotateY(${L.ery.toFixed(1)}deg)`;
      if (L.er) tr += ` rotate(${L.er.toFixed(2)}deg)`;
      if (L.es !== 1 || L.esx !== 1 || L.esy !== 1) tr += ` scale(${(L.es * L.esx).toFixed(4)},${(L.es * L.esy).toFixed(4)})`;
      if (tr !== L.last) { L.el.style.transform = tr; L.last = tr; }
      const o = L.eo >= 0.999 ? '' : L.eo.toFixed(3);
      if (o !== L.lastO) { L.el.style.opacity = o; L.lastO = o; L.el.style.visibility = L.eo <= 0.001 ? 'hidden' : ''; }
    }
  }

  // Reduced motion: every scene drawn once in its still state (and again after a resize)
  function still() {
    scenes.forEach((s) => {
      s.update?.({ q: 1, p: 0.5, dp: 0, now: 0, dt: 0, vw, vh: stageH, mode: mode(), pointer, reduced, still: true });
      applyLayers(s, 0.5, 0, 1, true);
    });
  }

  function loop(now) { lenis?.raf(now); frame(now); requestAnimationFrame(loop); }

  function start(opts = {}) {
    lenis = opts.lenis || null;
    measure();
    load(scenes[0]);
    if (reduced) {
      // Still scenes: every layer at its p = 0.5 position, the scene's end state
      still();
      started = true;
      const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) load(scenes.find((s) => s.section === e.target)); }), { rootMargin: '150% 0px' });
      scenes.forEach((s) => io.observe(s.section));
      return;
    }
    requestAnimationFrame(loop);
  }

  let lastW = innerWidth, lastMode = mode();
  addEventListener('resize', () => {
    const m = mode(), changed = m !== lastMode;
    lastMode = m;
    if (innerWidth !== lastW || Math.abs(innerHeight - vh) >= 1) { lastW = innerWidth; measure(); }
    if (changed) reloadArt(); // after measure, so layers hidden in the new mode are known
  });
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    pointer.tx = (e.clientX / vw) * 2 - 1;
    pointer.ty = (e.clientY / vh) * 2 - 1;
    pointer.cx = e.clientX; pointer.cy = e.clientY; pointer.on = true;
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { pointer.tx = 0; pointer.ty = 0; pointer.on = false; pointer.cx = pointer.cy = -1e4; });

  // Scroll so that scene `s` shows its dwell progress q
  const yFor = (s, q) => s.top + q * s.dwellPx;

  return {
    scenes, add, start, measure, load, pointer, yFor,
    onFrame: (fn) => subs.push(fn),
    get vw() { return vw; }, get vh() { return stageH; },
    scrollY,
  };
}
