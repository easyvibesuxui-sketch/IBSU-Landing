import Lenis from 'lenis';

import '@fontsource-variable/source-serif-4/opsz.css';
import '@fontsource-variable/source-serif-4/opsz-italic.css';
import '@fontsource-variable/hanken-grotesk';
import '@fontsource/noto-sans-georgian/georgian-400.css';
import '@fontsource/noto-sans-georgian/georgian-600.css';
import '@fontsource/noto-serif-georgian/georgian-400.css';
import '@fontsource/noto-serif-georgian/georgian-600.css';
import './styles/f.css';

import { createEngine, clamp, lerp, mode } from './engine.js';
import { buildScenes, SITE_URL } from './scenes.js';
import { initI18n, onLangChange, t } from './i18n.js';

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
  const TEXT = '.line__text, .mbox__label, .study-q, .pen__body, .tag__body';
  const boxes = (sc) => {
    const pass = sc.dp >= 0.15 ? 2 : 1; // pass 1 as the scene arrives, pass 2 once every pop-up has settled
    if (sc.avoidVer === avoidVer && sc.avoidPass >= pass) return sc.avoid;
    if (sc.dp < -0.05) return sc.avoidVer === avoidVer ? sc.avoid : null;
    const st = sc.stage.getBoundingClientRect();
    sc.avoid = [...sc.section.querySelectorAll(TEXT)].flatMap((el) => {
      const r = el.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) return [];
      const cs = getComputedStyle(el), patch = el.matches('.pen__body, .tag__body'); // the cream patch only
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

// ── The background: one Kling paper landscape loop behind all four steps (spec v2 section 4.1, AIL-214).
// WCAG 2.2.2 without a pause button: it plays 5 s on load and then rests on its frame; it plays again while the
// visitor scrolls and eases to a stop about 3 s after the scroll ends (slower over the last second, then pause).
// Paused while the tab is hidden and once the IBSU site takes over. Reduced motion, Save-Data or 2g: the still only.
const bg = (() => {
  const el = document.querySelector('[data-bg]');
  // the same test as the memory clips (NO_CLIPS): Save-Data and 2g get the still only (AIL-224 F2)
  const saveData = !!navigator.connection?.saveData || /2g$/.test(navigator.connection?.effectiveType || '');
  const STILL = 'media/f/bg/bg-still.webp';
  // the existing Kling grain tile, over the background only (multiply, about 5 %), keeps the upscaled paper crisp
  el.querySelector('.bg__grain').style.backgroundImage = 'url(media/f/d/grain.webp)';
  let video = null;
  if (reduced || saveData) {
    const img = document.createElement('img');
    img.className = 'bg__media';
    img.alt = ''; img.src = STILL; img.decoding = 'async';
    el.prepend(img);
  } else {
    video = document.createElement('video');
    video.className = 'bg__media';
    Object.assign(video, { muted: true, loop: true, playsInline: true, preload: 'auto', poster: STILL, disablePictureInPicture: true });
    video.setAttribute('muted', ''); video.setAttribute('playsinline', ''); video.setAttribute('aria-hidden', 'true');
    [['media/f/bg/bg-loop.webm', 'video/webm'], ['media/f/bg/bg-loop.mp4', 'video/mp4']].forEach(([src, type]) => {
      const so = document.createElement('source'); so.src = src; so.type = type; video.append(so);
    });
    el.prepend(video);
  }
  const RUN = 2000, EASE_OUT = 1000; // full speed until RUN after the last scroll, then slower over EASE_OUT
  let until = performance.now() + 5000 - EASE_OUT; // first 5 s on load
  let held = false, endK = 0, rate = 1, playing = false;
  const tick = (now) => {
    if (!video) return;
    const left = until + EASE_OUT - now;
    const want = !held && endK < 1 && !document.hidden && left > 0;
    if (want) {
      const r = left >= EASE_OUT ? 1 : Math.max(0.2, Math.round((left / EASE_OUT) * 20) / 20);
      if (r !== rate) { rate = r; video.playbackRate = r; }
      if (!playing) { playing = true; video.play().catch(() => { playing = false; }); }
    } else if (playing) { playing = false; video.pause(); }
  };
  addEventListener('scroll', () => { until = Math.max(until, performance.now() + RUN); }, { passive: true });
  document.addEventListener('visibilitychange', () => tick(performance.now()));
  return {
    tick,
    // the laptop screen fills the view: the loop stops and fades out (k 0 -> 1)
    end(k) {
      if (k === endK) return;
      endK = k;
      el.style.opacity = k > 0 ? (1 - k).toFixed(3) : '';
      el.style.visibility = k >= 1 ? 'hidden' : '';
    },
    hold(on) { held = on; },
  };
})();

// ── The IBSU site: it loads in a frame near the end; once the laptop screen fills the view the photo on it
// cross-fades to the live site, which then becomes the page (as in D)
let lenis = null;
let siteK = -1;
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
      try { frame.contentWindow?.postMessage('ibsu:reveal', new URL(SITE_URL).origin); } catch {}
      frame.focus({ preventScroll: true });
    } else lenis?.start();
  },
};
frame.addEventListener('load', () => { if (root.classList.contains('site-open')) { try { frame.contentWindow?.postMessage('ibsu:reveal', new URL(SITE_URL).origin); } catch {} } });

const E = createEngine({ reduced });
const scenes = buildScenes(E, snitch, site, bg);
scenes.forEach((s) => picture.append(s.section));
initI18n();

if (!reduced) lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1, smoothWheel: true, syncTouch: false, autoRaf: false });
E.onFrame((f) => snitch.render(f));
E.onFrame(({ now }) => bg.tick(now));

// Screen readers hear "Step n of 4" when the story reaches a new step (no visible step counter: owner rule).
// Every step is light in v2, so the nav keeps one look (no tone switch).
let step = -1;
E.onFrame(({ scenes: list }) => {
  let k = 0;
  list.forEach((s, i) => { if (s.dp > -0.5) k = i; });
  if (k !== step) { step = k; live.textContent = t('story.stepOf').replace('{n}', k + 1).replace('{total}', list.length); }
});
onLangChange(() => { step = -1; avoidVer++; });
addEventListener('resize', () => { avoidVer++; });

E.start({ lenis });
document.fonts?.ready.then(() => { E.measure(); avoidVer++; });
addEventListener('load', () => { E.measure(); avoidVer++; setTimeout(() => snitch.load(), 600); });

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
const NAV_FADE = [0.74, 0.8];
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
