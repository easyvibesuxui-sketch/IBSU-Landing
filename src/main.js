import Lenis from 'lenis';

import '@fontsource-variable/source-serif-4/opsz.css';
import '@fontsource-variable/source-serif-4/opsz-italic.css';
import '@fontsource-variable/hanken-grotesk';
import '@fontsource/noto-sans-georgian/georgian-400.css';
import '@fontsource/noto-sans-georgian/georgian-600.css';
import '@fontsource/noto-serif-georgian/georgian-400.css';
import '@fontsource/noto-serif-georgian/georgian-600.css';
import './styles/f.css';

import { createEngine, clamp, lerp, mode, SAVE_DATA } from './engine.js';
import { buildScenes, SITE_URL } from './scenes.js';
import { initI18n, onLangChange, t } from './i18n.js';
import { placeNav } from './frame-box.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;
root.classList.add('js', reduced ? 'motion-reduced' : 'motion-ok');
history.scrollRestoration = 'auto'; // Back from a school page returns to the pennants

const picture = document.querySelector('[data-picture]');
const siteEl = document.querySelector('[data-site]');
const frame = siteEl.querySelector('iframe');
const replay = document.querySelector('[data-replay]');
const nav = document.querySelector('.nav');
const live = document.querySelector('[data-step-live]');

let avoidVer = 0; // bumped whenever text boxes may have moved (resize, language, fonts)
// ── The IBSU snitch (D's Kling sprite: the golden logo whose own gold stripes beat as wings), the one gold thing
// on screen. One fixed layer above every step; each step says where it wants it (stage fractions).
const snitch = (() => {
  const el = document.querySelector('[data-snitch]');
  const fly = el.querySelector('.snitch__fly');
  const logo = el.querySelector('.snitch__logo');
  const SPRITE = { frames: 40, cols: 6, rows: 7, aspect: 88 / 160, logo: [0.0511, 0.0232, 0.8978, 0.9565], globe: [0.4953, 0.2811] };
  const cx = SPRITE.logo[0] + SPRITE.globe[0] * SPRITE.logo[2], cy = SPRITE.logo[1] + SPRITE.globe[1] * SPRITE.logo[3];
  Object.assign(logo.style, { left: `${SPRITE.logo[0] * 100}%`, top: `${SPRITE.logo[1] * 100}%`, width: `${SPRITE.logo[2] * 100}%` });
  let wants = new Map(), loaded = false, last = null, dodge = { x: 0, y: 0 }, spin = 0, hide = 0, lastNow = 0;
  // F4 · it never covers text: each step's text (the line, memory captions, the label, pennant and tag patches)
  // is measured once the step stands, in stage coordinates (no layout reads per frame); the snitch fades out while
  // it crosses one of them and comes back on the far side
  const TEXT = '.line__text, .mbox__label, .study-q, .pen__name, .tag__body, .sb-q, .sb-name';
  // a pennant name's rest box: its pennant's static hit area plus the layout offsets inside it, so a swinging or
  // still arriving pennant is measured where it comes to rest
  const restRect = (el) => {
    const a = el.closest('.pen'), r = a.getBoundingClientRect();
    let x = 0, y = 0;
    for (let e = el; e && e !== a; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; }
    return { left: r.left + x, top: r.top + y, right: r.left + x + el.offsetWidth, bottom: r.top + y + el.offsetHeight, width: el.offsetWidth, height: el.offsetHeight };
  };
  const boxes = (sc) => {
    const pass = sc.dp >= 0.15 ? 2 : 1; // pass 1 as the scene arrives, pass 2 once every pop-up has settled
    if (sc.avoidVer === avoidVer && sc.avoidPass >= pass) return sc.avoid;
    if (sc.dp < -0.05) return sc.avoidVer === avoidVer ? sc.avoid : null;
    const st = sc.stage.getBoundingClientRect();
    sc.avoid = [...sc.section.querySelectorAll(TEXT)].flatMap((el) => {
      const r = el.classList.contains('pen__name') ? restRect(el) : el.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) return [];
      const cs = getComputedStyle(el), patch = el.matches('.tag__body'); // the cream patch only
      const [bl, bt, br, bb] = patch ? [cs.borderLeftWidth, cs.borderTopWidth, cs.borderRightWidth, cs.borderBottomWidth].map(parseFloat) : [0, 0, 0, 0];
      return [[r.left + bl - st.left, r.top + bt - st.top, r.right - br - st.left, r.bottom - bb - st.top]];
    });
    sc.avoidVer = avoidVer; sc.avoidPass = pass;
    return sc.avoid;
  };
  const load = () => {
    if (loaded) return; loaded = true;
    fly.style.backgroundImage = 'url(media/f/x/snitch-sprite.webp)';
    logo.src = 'media/f/x/logo-gold.webp';
  };
  el.addEventListener('pointerdown', () => { spin = performance.now(); });
  return {
    load,
    want(scene, target) { wants.set(scene.index, target ? { ...target, scene } : null); },
    render({ now, vw, vh, scenes, pointer }) {
      let pick = null;
      for (let i = scenes.length - 1; i >= 0; i--) {
        const w = wants.get(i);
        if (w && scenes[i].vis && w.o > 0.001) { pick = w; break; }
      }
      wants = new Map([...wants].filter(([i]) => scenes[i].vis));
      if (!pick) { el.style.opacity = '0'; el.style.visibility = 'hidden'; last = null; hide = 0; return; }
      load();
      const size = pick.size || (mode() === 'phone' ? 92 : 124);
      const off = 0; // stages are fixed in v2: nothing slides in under the snitch
      let x = pick.x * vw, y = pick.y * vh + off;
      // I8 · it darts away from a pointer that comes within 120 px, then springs back
      const dx = x - pointer.cx, dy = y - pointer.cy, d = Math.hypot(dx, dy);
      const push = pointer.on && d < 120 ? (120 - d) * 0.5 : 0;
      dodge.x = lerp(dodge.x, push ? (dx / d) * push : 0, 0.12);
      dodge.y = lerp(dodge.y, push ? (dy / d) * push : 0, 0.12);
      x += dodge.x; y += dodge.y;
      const vx = last ? x - last.x : 0;
      last = { x, y };
      const tilt = clamp(vx * 0.6, -14, 14) + (now - spin < 600 ? ((now - spin) / 600) * 360 : 0);
      const bob = Math.sin(now / 286) * 6 * (1 - (pick.fold || 0));
      // how much of its body (a little inside the sprite box) lies over text right now
      const sc = pick.s ?? 1, bw = size * sc * 0.4, bh = size * SPRITE.aspect * sc * 0.4;
      const bx = x - size * cx + size / 2, by = y + bob - size * SPRITE.aspect * cy + (size * SPRITE.aspect) / 2;
      let cover = 0;
      (boxes(pick.scene) || []).forEach(([l, t, r, b]) => {
        const ix = Math.min(bx + bw, r) - Math.max(bx - bw, l), iy = Math.min(by + bh, b + off) - Math.max(by - bh, t + off);
        if (ix > 0 && iy > 0) cover = Math.max(cover, (ix * iy) / (4 * bw * bh));
      });
      const dt = Math.min(64, lastNow ? now - lastNow : 16); lastNow = now;
      hide += (clamp(cover * 8) - hide) * (1 - 0.78 ** (dt / 16.7));
      el.style.width = `${size}px`; el.style.height = `${size * SPRITE.aspect}px`;
      el.style.marginLeft = `${-size * cx}px`; el.style.marginTop = `${-size * SPRITE.aspect * cy}px`;
      el.style.transform = `translate3d(${x.toFixed(1)}px,${(y + bob).toFixed(1)}px,0) rotate(${tilt.toFixed(1)}deg) scale(${sc.toFixed(3)})`;
      el.style.opacity = ((pick.o ?? 1) * (1 - hide)).toFixed(3);
      el.style.visibility = 'visible';
      // wing beat: 30 fps through the 40 cells; it glides (holds a frame) when it barely moves
      const flap = (pick.fly ?? 1) > 0.25 || Math.abs(vx) > 0.6;
      const k = flap ? Math.floor((now / 1000) * 30) % SPRITE.frames : 12;
      fly.style.backgroundPosition = `${((k % SPRITE.cols) / (SPRITE.cols - 1)) * 100}% ${(Math.floor(k / SPRITE.cols) / (SPRITE.rows - 1)) * 100}%`;
      fly.style.opacity = String(1 - (pick.fold || 0));
      logo.style.opacity = String(pick.fold || 0);
    },
  };
})();

// ── The background: one Kling paper landscape behind all four steps (spec v2 section 4.1, AIL-214).
// v4 drift (extras spec motion.md section 5): the page draws the six Kling paper layers of that landscape itself
// (sky, two clouds, back hills, middle hills, front ground) and moves each at its own speed: clouds drift slowly to
// the right, the three hill layers sway together, the front fastest (1 : 1.8 : 3). The drift has its own clock with
// the rule the loop had (WCAG 2.2.2 without a pause button): it runs 5 s on load and while the visitor scrolls, eases
// to a stop over 1 s from 2 s after the last scroll, and stops while the tab is hidden and once the IBSU site takes
// over. Reduced motion, Save-Data or 2g: the still only.
const bg = (() => {
  const el = document.querySelector('[data-bg]');
  const grain = el.querySelector('.bg__grain');
  const STILL = 'media/f/bg/bg-still.webp';
  const GRAIN = 'url(media/f/d/grain.webp)';
  // the existing Kling grain tile, over the background only (multiply, about 5 %), keeps the upscaled paper crisp
  grain.style.backgroundImage = GRAIN;
  // the still: the whole background for reduced motion / Save-Data, and the fallback under the layers while they load
  const img = document.createElement('img');
  img.className = 'bg__media';
  img.alt = ''; img.src = STILL; img.decoding = 'async';
  el.prepend(img);
  let held = false, endK = 0;
  // the laptop screen fills the view: the background stops and fades out (k 0 -> 1)
  const end = (k) => {
    if (k === endK) return;
    endK = k;
    el.style.opacity = k > 0 ? (1 - k).toFixed(3) : '';
    el.style.visibility = k >= 1 ? 'hidden' : '';
  };
  const hold = (on) => { held = on; };
  if (reduced || SAVE_DATA) return { tick() {}, measure() {}, end, hold, backdrop: null, clouds() {}, dropClouds() {} };

  // Layers: 1456 x 768 = the 1360 x 768 frame plus 48 px of extra art on each side (AIL-214 hand-off); the clouds
  // are cropped to their alpha box + 8 px, [x, y, w, h] in layer px. v: cloud drift in % of the frame width per s;
  // a: hill sway amplitude in % of the frame width; y: [px desktop, px phone, period s, phase] of the vertical sway.
  const PAD = 48, FW = 1360, FH = 768;
  const LAYERS = [
    { n: 'base' },
    { n: 'cloud-a', box: [305, 118, 215, 103], v: 0.31 },
    { n: 'cloud-b', box: [872, 286, 215, 98], v: 0.44 },
    { n: 'hills-back', a: 1.5, y: [2, 1.5, 11, 0] },
    { n: 'hills-mid', a: 2.75, y: [3, 2, 8, 1.3] },
    { n: 'ground', a: 4.5 },
  ];
  const sets = [];
  // one set of the six layers in a frame box, before the grain of `box`
  const build = (box, before) => {
    const frame = document.createElement('div');
    frame.className = 'bg__frame';
    const els = LAYERS.map((L) => {
      const im = document.createElement('img');
      im.className = 'bg__layer'; im.alt = ''; im.decoding = 'async'; im.draggable = false;
      im.src = `media/f/bg/layers/${L.n}.webp`;
      const [x, y, w, hh] = L.box || [0, 0, FW + 2 * PAD, FH];
      Object.assign(im.style, { left: `${((x - PAD) / FW) * 100}%`, top: `${(y / FH) * 100}%`, width: `${(w / FW) * 100}%`, height: `${(hh / FH) * 100}%` });
      frame.append(im);
      return { im, last: '' };
    });
    box.insertBefore(frame, before);
    const set = { el: box, frame, els, on: true };
    sets.push(set);
    return set;
  };
  build(el, grain);

  // geometry of the frame box (the box the video used): desktop cover, bottom-centred; phone and portrait 62svh
  // tall, bottom-centred, its top quarter masked into the sky fill (CSS)
  const tall = matchMedia('(max-aspect-ratio: 999/1000)');
  let G = null;
  const measure = (svh) => {
    const cw = el.clientWidth, ch = el.clientHeight;
    let W, H;
    if (tall.matches) { H = 0.62 * (svh || ch); W = (H * 16) / 9; } else { W = Math.max(cw, (ch * 16) / 9); H = (W * 9) / 16; }
    const left = (cw - W) / 2, top = ch - H;
    // sideways room per side: the frame's overflow plus the extra art; each amplitude stays 4 px inside it
    const room = Math.max(0, (W - cw) / 2) + (PAD / FW) * W;
    G = { cw, W, left, room, phone: mode() === 'phone' };
    root.style.setProperty('--bgh', `${ch}px`);
    sets.forEach((s) => {
      Object.assign(s.frame.style, { left: `${left.toFixed(1)}px`, top: `${top.toFixed(1)}px`, width: `${W.toFixed(1)}px`, height: `${H.toFixed(1)}px` });
      s.els.forEach((e) => { e.last = ''; });
    });
  };

  const RUN = 2000, EASE_OUT = 1000; // full speed until RUN after the last scroll, then slower over EASE_OUT
  let until = performance.now() + 5000 - EASE_OUT; // first 5 s on load
  let t = 0;
  const TAU = Math.PI * 2;
  const tick = (now, dt) => {
    if (!G) return;
    const left = until + EASE_OUT - now;
    const run = !held && endK < 1 && !document.hidden;
    const k = clamp(left / EASE_OUT);
    t += (run ? k * k * (3 - 2 * k) : 0) * (dt || 0) / 1000;
    const sway = Math.sin((TAU * t) / 30);
    LAYERS.forEach((L, i) => {
      let x = 0, y = 0;
      if (L.v) {
        // a cloud that leaves on the right comes back from the left (it waits off-screen by its width + 40 px)
        const cw = (L.box[2] / FW) * G.W, base = G.left + ((L.box[0] - PAD) / FW) * G.W;
        const span = G.cw + cw + 80;
        const u = ((((base + (L.v / 100) * G.W * t + cw + 40) % span) + span) % span) - cw - 40;
        x = u - base;
      } else if (L.a) {
        x = Math.min((L.a / 100) * G.W, G.room - 4) * sway;
        if (L.y) y = L.y[G.phone ? 1 : 0] * Math.sin((TAU * t) / L.y[2] + L.y[3]);
      }
      const tr = x || y ? `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)` : '';
      sets.forEach((s) => {
        if (!s.on) return;
        const e = s.els[i];
        if (tr !== e.last) { e.last = tr; e.im.style.transform = tr; }
      });
    });
  };
  addEventListener('scroll', () => { until = Math.max(until, performance.now() + RUN); }, { passive: true });
  // step 3 has no clouds (motion.md 2, AIL-256 F3): its sheet copy never shows them, and the fixed background hides
  // its two while step 3 is the landed step; both switches happen under a full-screen sheet, so nothing pops
  const showClouds = (set, on) => LAYERS.forEach((L, i) => { if (L.v) set.els[i].im.style.visibility = on ? '' : 'hidden'; });
  let cloudsOn = true;
  return {
    tick,
    measure,
    clouds(on) { if (on !== cloudsOn) { cloudsOn = on; showClouds(sets[0], on); } },
    dropClouds(set) { if (set) showClouds(set, false); },
    // a copy of the background for a rising sheet (engine.js): same layers, same offsets, same grain
    backdrop(stage) {
      const box = document.createElement('div');
      box.className = 'sheet-bg';
      const g = document.createElement('span');
      g.className = 'bg__grain'; g.style.backgroundImage = GRAIN;
      box.append(g);
      stage.prepend(box);
      const set = build(box, g);
      set.on = false;
      return set;
    },
    end,
    hold,
  };
})();

// ── The IBSU site: it loads in a frame near the end; once the laptop screen fills the view the photo on it
// cross-fades to the live site, which then becomes the page (as in D)
let lenis = null;
let siteK = -1;
const SITE_ORIGIN = new URL(SITE_URL).origin;
const site = {
  load() { if (!frame.src) frame.src = SITE_URL; },
  reveal(k) {
    if (k === siteK) return;
    siteK = k;
    siteEl.classList.toggle('is-shown', k > 0);
    siteEl.style.opacity = k > 0 && k < 1 ? k.toFixed(3) : '';
  },
  open(on) {
    root.classList.toggle('site-open', on);
    siteEl.setAttribute('aria-hidden', String(!on));
    frame.tabIndex = on ? 0 : -1;
    replay.hidden = !on;
    nav.dataset.phase = on ? 'site' : 'story';
    bg.hold(on);
    if (on) {
      lenis?.stop();
      try { frame.contentWindow?.postMessage('ibsu:reveal', SITE_ORIGIN); } catch {}
      frame.focus({ preventScroll: true });
    } else lenis?.start();
  },
};
frame.addEventListener('load', () => { if (root.classList.contains('site-open')) { try { frame.contentWindow?.postMessage('ibsu:reveal', SITE_ORIGIN); } catch {} } });

const E = createEngine({ reduced, sheet: !reduced && !SAVE_DATA, backdrop: bg.backdrop, beforeMeasure: (w, hh) => placeNav(nav, w, hh) });
const scenes = buildScenes(E, snitch, site, bg);
scenes.forEach((s) => picture.append(s.section));
initI18n();

if (!reduced) lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1, smoothWheel: true, syncTouch: false, autoRaf: false });
E.onFrame((f) => snitch.render(f));
E.onFrame(({ now, dt }) => bg.tick(now, dt));
// no clouds behind step 3: off once its sheet has landed, back once step 4's sheet has landed (or step 3's drops)
const study = scenes.find((s) => s.id === 'study'), afterStudy = scenes[study.index + 1];
bg.dropClouds(study.backdrop);
E.onFrame(() => bg.clouds(!(study.rise <= 0.05 && !(afterStudy && afterStudy.rise <= 0.05))));

// Screen readers hear "Step n of 4" when the story reaches a new step (no visible step counter: owner rule).
// Every step is light in v2, so the nav keeps one look (no tone switch).
let step = -1;
E.onFrame(({ scenes: list }) => {
  let k = 0;
  list.forEach((s, i) => { if (s.dp > -0.5) k = i; });
  if (k !== step) { step = k; live.textContent = t('story.stepOf').replace('{n}', k + 1).replace('{total}', list.length); }
});
onLangChange(() => { step = -1; avoidVer++; });
// the site reads the language once, as it loads: a switch after it has loaded reloads it in the new language
let frameLang = null;
onLangChange((l) => {
  if (frame.src && frameLang && frameLang !== l) { try { frame.contentWindow?.location.reload(); } catch {} }
  frameLang = l;
});
addEventListener('resize', () => { avoidVer++; bg.measure(E.vh); }); // after the engine's own resize listener

E.start({ lenis });
bg.measure(E.vh);
document.fonts?.ready.then(() => { E.measure(); avoidVer++; });
addEventListener('load', () => { E.measure(); bg.measure(E.vh); avoidVer++; setTimeout(() => snitch.load(), 600); });

// Reduced motion: the site is a normal block after the last scene; it loads as it comes near and is reachable
if (reduced) {
  siteEl.setAttribute('aria-hidden', 'false');
  frame.tabIndex = 0;
  frame.loading = 'lazy';
  new IntersectionObserver((es, io) => { if (es.some((e) => e.isIntersecting)) { site.load(); io.disconnect(); } }, { rootMargin: '100% 0px' }).observe(siteEl);
}

// Scroll helpers (Lenis when it runs, native otherwise)
const scrollToY = (y, smooth = false) => {
  if (lenis) lenis.scrollTo(y, smooth ? { duration: 1.8, easing: (x) => 1 - (1 - x) ** 3 } : { immediate: true, force: true });
  else window.scrollTo({ top: y, behavior: 'instant' });
};
const maxY = () => document.documentElement.scrollHeight - innerHeight;

// A control inside a sticky scene gets keyboard focus: bring the story to the point where that control is in view
document.addEventListener('focusin', (e) => {
  const el = e.target.closest?.('[data-focus-q]');
  if (!el || reduced) return;
  const s = scenes.find((sc) => sc.section.contains(el));
  if (!s) return;
  const want = +el.dataset.focusQ;
  if (s.dp < 0 || s.q < want - 0.12 || s.q > Math.min(1, want + 0.3) || (s.dwell === undefined && s.p > 0.5)) {
    scrollToY(E.yFor(s, want));
  }
});

// I6 · the laptop: on to the end of the story, where the site takes over
const laptop = scenes[3];
laptop.screen.addEventListener('click', () => {
  site.load();
  if (reduced) { siteEl.scrollIntoView({ behavior: 'instant' }); frame.focus({ preventScroll: true }); return; }
  scrollToY(maxY(), true);
});

// The story nav fades out during the push-in (laptop q 0.74 to 0.80): the site photo on the screen carries the site's
// own header, and its top reaches the nav band at about q 0.81 (desktop and phone), so there is one header at a time.
// Once gone it leaves the tab order and the AX tree; scrolling back brings it back.
const NAV_FADE = [0.7, 0.76]; // gone before the photo's own pill row reaches it (AIL-313 F6)
let navO = 1;
const setNav = (o) => {
  o = Math.round(o * 1000) / 1000;
  if (o === navO) return;
  navO = o;
  nav.style.opacity = o >= 1 ? '' : o.toFixed(3);
  nav.inert = o <= 0;
  nav.style.visibility = o <= 0 ? 'hidden' : '';
};
if (!reduced) E.onFrame(() => setNav(1 - clamp((laptop.q - NAV_FADE[0]) / (NAV_FADE[1] - NAV_FADE[0]))));
// reduced motion: the site is a block after the story; the story nav steps aside while the site reaches the nav band,
// so its own header is the only one
else new IntersectionObserver((es) => es.forEach((e) => setNav(e.isIntersecting ? 0 : 1)), { rootMargin: '0px 0px -88% 0px' }).observe(siteEl);

// Skip the story: straight to the end state (the site)
document.querySelectorAll('[data-skip]').forEach((a) => a.addEventListener('click', (e) => {
  e.preventDefault();
  site.load();
  if (reduced) { siteEl.scrollIntoView({ behavior: 'instant' }); frame.focus({ preventScroll: true }); return; }
  scrollToY(maxY());
}));

// Replay the intro: close the site and start again from the first page
replay.addEventListener('click', () => {
  site.open(false);
  site.reveal(0);
  scrollToY(0);
  E.measure(); // redraws every scene once, so the laptop scene drops its end state even while off screen
  setNav(1);
  document.querySelector('.nav__logo')?.focus({ preventScroll: true });
});

// Visual checks drive the story through this handle (_shots scripts): F.go('memories', 0.5)
window.F = {
  scenes: () => scenes.map((s) => ({ id: s.id, top: s.top, life: s.lifePx, dwell: s.dwellPx, q: s.q, p: s.p })),
  go(id, q) { const s = scenes.find((x) => x.id === id); scrollToY(E.yFor(s, q)); return E.yFor(s, q); },
  y: (y) => scrollToY(y),
};
