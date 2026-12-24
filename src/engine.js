// F engine (v2, AIL-203): one quiet background, four steps of subjects in front of it.
// Every step is a tall section (its scroll length, unchanged from v1) with a fixed stage. The shared Kling
// background loop sits behind all stages and never changes; only the subjects change. Between two steps (the one
// screen of scroll where v1 had its torn join) the old step fades out and rises 24 px (ease-in), then the new one
// fades in from 24 px below (ease-out), scrubbed by the scroll. v4 (AIL-232): instead of that cross-fade the new step
// rises from below as a paper sheet with the Kling torn edge and covers the old one (Save-Data keeps the cross-fade).
// Only transform and opacity change per frame, in one rAF loop. Art is never drawn here: every picture is an <img> of
// a Kling layer.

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
  train: bez(0.3, 0.03, 0.38, 1),  // the owner's toy train: short pick-up, long braking tail (step 3 v4)
  inOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2),
};
// Cubic Bézier point (paths in stage fractions)
export const bpath = (P, t) => {
  const u = 1 - t;
  return [0, 1].map((k) => u * u * u * P[0][k] + 3 * u * u * t * P[1][k] + 3 * u * t * t * P[2][k] + t * t * t * P[3][k]);
};

// Step cross-fade (spec v2 section 9): out over the first half of the hand-over screen, in over the second half.
// Only Save-Data / 2g still use it; everyone else gets the paper sheet (v4, below).
const FADE_RISE = 24; // px

// Save-Data and 2g: no clips, no extras (bird, pop-in, sheet, drift), the page looks as it did before v4
const net = navigator.connection;
export const SAVE_DATA = !!net?.saveData || /2g$/.test(net?.effectiveType || '');

// v4 paper sheet (extras spec motion.md section 4): the incoming step rises from below like a sheet of paper with the
// Kling torn edge (sheet-edge, AIL-231) along its top and covers the old step, scrubbed by the scroll over the
// hand-over screen. File px of the edge art (layers.json): body = first fully solid row, shadowTop = the shadow
// file's extra rows above the edge.
const EDGE = { d: { w: 2560, body: 56, shadowTop: 24 }, p: { w: 1280, body: 28, shadowTop: 15 } };
const SHADOW_LIFT = 3; // px: the shadow sits 3 px higher than the edge (motion.md 4.2)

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

// A layer: { name, x, y, w | h, ax, ay, flip, idle, cls, children, phone: {…} }
// x / y: anchor point in % of the stage; w / h: CSS lengths; ax / ay: anchor inside the layer (0..1).
// Phone overrides any field via `phone`.
export function layer(def) {
  const el = h('div', `lyr${def.cls ? ` ${def.cls}` : ''}`);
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
  if (def.z !== undefined) el.style.zIndex = String(def.z);
  return {
    def, el, inner,
    ex: 0, ey: 0, er: 0, es: 1, eo: 1, // per-frame extras set by the scene
    last: '', lastO: '',
  };
}

function placeLayer(L) {
  const g = { ...L.def, ...(mode() === 'phone' ? L.def.phone || {} : {}) };
  const st = L.el.style;
  L.hidden = !!g.hide;
  st.display = g.hide ? 'none' : '';
  const pos = (v, d) => (typeof v === 'string' ? v : `${v ?? d}%`); // numbers are % of the stage, strings CSS lengths
  st.left = pos(g.x, 50); st.top = pos(g.y, 100);
  st.width = g.w || (g.h ? 'auto' : '');
  st.height = g.h || '';
  const byH = !!g.h && (!g.w || g.w === 'auto'), fill = !!g.h && !!g.w && g.w !== 'auto';
  L.el.classList.toggle('lyr--byh', byH);
  L.el.classList.toggle('lyr--fill', fill);
  const size = L.def.src !== null && ART[L.def.src || L.def.name];
  st.aspectRatio = size && !fill ? `${size[0]} / ${size[1]}` : '';
  st.translate = `${-(g.ax ?? 0.5) * 100}% ${-(g.ay ?? 1) * 100}%`;
}

// sheet: use the paper-sheet hand-over; backdrop(stage) puts a copy of the background into an incoming step's stage
// and returns { el, on } (main.js drifts every copy that is on exactly like the fixed background)
export function createEngine({ reduced, sheet = false, backdrop = null, beforeMeasure = null }) {
  const scenes = [];
  const pointer = { cx: -1e4, cy: -1e4, on: false };
  let vw = innerWidth, vh = innerHeight, stageH = vh;
  let lenis = null;
  let t0 = performance.now();
  const subs = [];
  let sheetFrom = vh; // px the sheet travels: from fully below the screen (edge and shadow included) to 0

  function add(scene) {
    scene.layers = scene.layers || [];
    scene.index = scenes.length;
    scenes.push(scene);
    if (sheet && scene.index) {
      // the torn edge and its shadow ride on top of the sheet, outside the stage box (the fibres stick out above it)
      const edge = h('div', 'sheet-edge', { 'aria-hidden': 'true' });
      edge.append(art('sheet-edge-shadow', 'sheet-edge__shadow'), art('sheet-edge', 'sheet-edge__paper'));
      scene.stage.after(edge);
      scene.edge = edge;
      scene.backdrop = backdrop?.(scene.stage) || null;
    }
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
      // Scroll lengths as in v1: each section overlaps the last screen of the one before (the hand-over screen)
      if (reduced) { s.section.style.height = ''; s.section.style.marginTop = ''; }
      else {
        s.section.style.height = `${(s.lifePx + stageH).toFixed(0)}px`;
        s.section.style.marginTop = i ? `${-stageH}px` : '';
      }
      s.layers.forEach(placeLayer);
    });
    scenes.forEach((s) => { s.top = s.section.offsetTop; });
    if (sheet) {
      // edge strip: 100vw (min 1440 px) on desktop, 200vw on phones, centred; the box is cut just below the solid
      // body line, so only the fibres, the line and the shadow above them show
      const E = EDGE[mode() === 'phone' ? 'p' : 'd'];
      const w = mode() === 'phone' ? 2 * vw : Math.max(vw, 1440), k = w / E.w;
      const body = E.body * k, above = E.shadowTop * k + SHADOW_LIFT;
      sheetFrom = stageH + body + above;
      scenes.forEach((s) => {
        if (!s.edge) return;
        s.edgeLift = body + above;
        // whole px for the box: a clip edge on a fractional row blends the paper and its shadow into a dark line
        Object.assign(s.edge.style, { width: `${w.toFixed(1)}px`, height: `${Math.round(above + body + 2)}px` });
        s.edge.lastChild.style.top = `${above.toFixed(2)}px`;
        s.lastE = null;
      });
    }
    beforeMeasure?.(vw, stageH); // the nav takes its place in the frame before the scenes place their lines below it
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
    for (const s of scenes) {
      const rel = y - s.top;
      s.p = rel / s.lifePx;
      s.q = clamp(rel / s.dwellPx);
      s.dp = rel / stageH; // screens since the step took the stage (negative during the hand-over before it)
    }
    for (const s of scenes) {
      const next = scenes[s.index + 1];
      let on;
      if (sheet) {
        // the sheet: linear in the scroll over the hand-over screen (Lenis gives it the video's inertia); the old
        // step neither moves nor fades, it is only covered, and hidden once the sheet has landed
        const enter = s.index ? range(s.dp, -1, 0) : 1;
        s.op = enter > 0 && !(next && next.dp >= 0) ? 1 : 0;
        s.rise = (1 - enter) * sheetFrom;
        on = s.dp > -0.5 && !(next && next.dp > -0.5);
      } else {
        // in: second half of the hand-over screen; out: first half of the next hand-over screen
        const kin = s.index ? EASE.out(range(s.dp, -0.5, 0)) : 1;
        const kout = next ? EASE.in(range(next.dp, -1, -0.5)) : 0;
        s.op = kin * (1 - kout);
        s.rise = (1 - kin) * FADE_RISE - kout * FADE_RISE;
        on = s.op > 0.5;
      }
      const vis = s.op > 0.001;
      if (s.dp > -2.5) load(s);
      if (s.dp > -1.5 && next && s.q > 0.2) load(next);
      if (vis !== s.vis) {
        s.vis = vis;
        s.section.classList.toggle('is-live', vis);
      }
      if (on !== s.on) { s.on = on; s.section.classList.toggle('is-on', on); }
      // the stage's fade is written even on the frame it goes out of view, so it never stays half visible
      const o = s.op >= 0.999 ? '' : s.op.toFixed(3);
      const tr = Math.abs(s.rise) > 0.05 && vis ? `translate3d(0,${s.rise.toFixed(1)}px,0)` : '';
      if (o !== s.lastO) { s.stage.style.opacity = o; s.lastO = o; }
      if (tr !== s.lastT) { s.stage.style.transform = tr; s.lastT = tr; }
      if (s.edge) {
        // the edge and the background copy exist only while the sheet is on its way up; at the landing the copy
        // lies exactly on the fixed background, so removing it changes nothing on screen
        const rising = vis && s.rise > 0.05;
        const et = rising ? `translate3d(-50%,${Math.round(s.rise - s.edgeLift)}px,0)` : 'none';
        if (et !== s.lastE) { s.lastE = et; s.edge.style.transform = rising ? et : ''; s.edge.style.visibility = rising ? 'visible' : ''; }
        if (s.backdrop && rising !== s.backdrop.on) { s.backdrop.on = rising; s.backdrop.el.style.visibility = rising ? 'visible' : ''; }
      }
      if (!vis && !force) continue;
      const ctx = { q: s.q, p: s.p, dp: s.dp, now, dt, vw, vh: stageH, mode: mode(), pointer, reduced };
      s.update?.(ctx);
      applyLayers(s);
    }
    subs.forEach((fn) => fn({ y, now, dt, vw, vh: stageH, scenes, pointer }));
    force = false;
  }

  // Writes every layer's transform / opacity from the scene's per-frame extras
  function applyLayers(s) {
    for (const L of s.layers) {
      if (L.hidden) continue;
      let tr = `translate3d(${L.ex.toFixed(1)}px,${L.ey.toFixed(1)}px,0)`;
      if (L.er) tr += ` rotate(${L.er.toFixed(2)}deg)`;
      if (L.es !== 1) tr += ` scale(${L.es.toFixed(4)})`;
      if (tr !== L.last) { L.el.style.transform = tr; L.last = tr; }
      const o = L.eo >= 0.999 ? '' : L.eo.toFixed(3);
      if (o !== L.lastO) { L.el.style.opacity = o; L.lastO = o; L.el.style.visibility = L.eo <= 0.001 ? 'hidden' : ''; }
    }
  }

  // Reduced motion: every scene drawn once in its still state (and again after a resize)
  function still() {
    scenes.forEach((s) => {
      s.update?.({ q: 1, p: 0.5, dp: 0, now: 0, dt: 0, vw, vh: stageH, mode: mode(), pointer, reduced, still: true });
      applyLayers(s);
    });
  }

  function loop(now) { lenis?.raf(now); frame(now); requestAnimationFrame(loop); }

  function start(opts = {}) {
    lenis = opts.lenis || null;
    measure();
    load(scenes[0]);
    if (reduced) {
      // Still scenes: every layer in the scene's end state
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
  // The pointer is only used by the snitch (it darts away from it); nothing else follows the pointer in v2
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    pointer.cx = e.clientX; pointer.cy = e.clientY; pointer.on = true;
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { pointer.on = false; pointer.cx = pointer.cy = -1e4; });

  // Scroll so that scene `s` shows its dwell progress q
  const yFor = (s, q) => s.top + q * s.dwellPx;

  return {
    scenes, add, start, measure, load, pointer, yFor,
    onFrame: (fn) => subs.push(fn),
    get vw() { return vw; }, get vh() { return stageH; },
    scrollY,
  };
}
