// S4 · The last page, in the owner's storybook style (AIL-304). Owner's pick A on AIL-295: the children already sit at
// the laptop (the walk is in step 1 now), the light lands on the screen, and the camera flies into the screen, where
// the real IBSU site takes over. One Kling scene like steps 1-3: sky with the far academy, the snowy garden wall, the
// desk with the laptop and the two stools, the seated pair (seen from behind, looking up at the screen), the snow
// bank in front, the step-3 gold frame on top. The site photo on the screen is the site itself (not drawn art); it sits
// inside the desk's layer, under the children, so their heads stay in front of it. Every picture is a Kling file; code
// only places and moves them, renders the story line and draws the screen's hit area.

import { h, art, range, lerp, clamp, bpath, EASE, mode, media } from './engine.js';
import { t, onLangChange } from './i18n.js';
import { navClear } from './frame-box.js';

const ROOT = 'media/f/sb4';
const FRAME = 'media/f/sb';
// Layer boxes [x, y, w, h] in % of the canvas, the laptop's display and the top of the children's heads (step4/work/s4.json)
const SETS = {
  d: {
    canvas: [2400, 1355],
    boxes: { sky: [0, 0, 100, 100], mid: [0, 32.812, 100, 59.57], desk: [37.285, 8.261, 60.923, 91.739], kids: [46.324, 22.656, 38.676, 65.75], front: [0, 60.026, 100, 39.974] },
    src: { sky: 'd/sky', mid: 'd/mid', desk: 'd/desk', kids: 'd/kids', front: 'd/front' },
    screen: [54.526, 10.73, 26.721, 27.815],
    glide: 3, rise: 1,
    frame: 'd/frame',
  },
  p: {
    canvas: [1350, 2391],
    boxes: { sky: [0, 0, 100, 100], mid: [0, 61.029, 100, 27.585], desk: [-0.795, 58.639, 88.465, 42.481], kids: [12.33, 65.305, 56.161, 30.446], front: [0, 87.253, 100, 12.747] },
    src: { sky: 'p/sky', mid: 'p/mid', desk: 'd/desk', kids: 'd/kids', front: 'p/front' },
    screen: [24.24, 59.783, 38.801, 12.88],
    glide: 2, rise: 1.2,
    frame: { src: 'p/frame', size: [1536, 2720], slice: [440, 380] },
  },
};
// Desktop: the desk, the laptop and the children stand a little smaller about the foot of the desk (its centre at the
// canvas bottom, so the desk keeps its ground), which brings the laptop's top down out from under the nav's language
// and skip pills (they covered the screen's upper right corner at 1440 x 900, AIL-304 owner pick)
const DESK_K = 0.9;
{
  const d = SETS.d, ax = d.boxes.desk[0] + d.boxes.desk[2] / 2, ay = 100;
  const shrink = ([x, y, w, hh]) => [ax + (x - ax) * DESK_K, ay + (y - ay) * DESK_K, w * DESK_K, hh * DESK_K];
  d.boxes.desk = shrink(d.boxes.desk);
  d.boxes.kids = shrink(d.boxes.kids);
  d.screen = shrink(d.screen);
}
const ORDER = ['sky', 'mid', 'desk', 'kids', 'front'];
const DEPTH = { sky: 0.08, mid: 0.3, desk: 0.62, kids: 0.62, front: 1.15 };
// In the push the nearer layers grow faster than the screen (the camera passes between the children's heads and
// over the snow bank): extra scale S^(e * FLY) about the screen centre, plus a drop (fraction of the canvas height)
const FLY = { kids: 1.3, front: 1.6 };
const DROP = { kids: 0.35, front: 0.3 };
const portrait = matchMedia('(max-aspect-ratio: 1/1)');
const MIN_SHOW = 0.8;
// portrait: the children fill at least this share of the screen height; the canvas x (fraction) put at the screen
// centre, between the children and the laptop
const KIDS_P = 0.4, P_CX = 0.42;
// site photos media/f/{d,p}/site-shot(-ka).webp (the home page in the story's language), in CSS px of the page
const SHOT = { d: [1440, 1700], p: [390, 1000] };
// where the snitch lands and the logo sits on the screen (fraction of the screen height): above the children's heads
const LOGO_Y = 0.24;

const smooth = (x) => x * x * (3 - 2 * x);
const pct = (v) => `${v.toFixed(3)}%`;
const txt = (el, key) => { el.dataset.i18n = key; el.textContent = t(key, 'en'); return el; };

// the beats, in q of this step (life 440: the push, the hold on the full screen and the hand-over to the site)
const BEAT = { glide: [0, 0.62], land: [0.3, 0.42], logo: [0.42, 0.46], shot: [0.47, 0.51], scroll: [0.51, 0.6, 0.69], push: [0.66, 0.86], bg: [0.84, 0.88], site: [0.92, 0.97] };

export function sceneLaptopStorybook(E, snitch, site, bg, shell) {
  const s = shell(E, { id: 'laptop', life: 440, dwell: 440, label: 'ch-3' });
  s.clip.classList.add('sb-clip');

  // the camera holds the painted canvas; the frame sits above it in its own box (it passes out of view in the push)
  const cam = h('div', 'cam');
  const canvas = h('div', 'sb sb4');
  const wraps = {}, imgs = {}, fly = {};
  ORDER.forEach((n) => {
    const w = h('div', `sb__layer sb4__layer--${n}`);
    const img = h('img', 'sb__img', { alt: '', decoding: 'async', draggable: 'false' });
    w.append(img);
    imgs[n] = img; wraps[n] = w;
    if (FLY[n]) { fly[n] = h('div', 'sb4-fly'); fly[n].append(w); canvas.append(fly[n]); } else canvas.append(w);
  });
  cam.append(canvas);
  const fwrap = h('div', 'sb4-fwrap', { 'aria-hidden': 'true' });
  const fcanvas = h('div', 'sb sb1-fbox');
  const frameImg = h('img', 'sb__frame', { alt: '', decoding: 'async', draggable: 'false' });
  fcanvas.append(frameImg);
  const pframe = h('div', 'sb-pframe');
  fwrap.append(fcanvas, pframe);
  s.clip.append(cam, fwrap);

  // The laptop screen: a real button over the Kling display, inside the desk's layer (it moves with the desk, the
  // children's heads stay in front of it). The snitch lands on it and becomes the plain logo, then a photo of the IBSU
  // home page (the site, not drawn art) scrolls on it and comes back to its top.
  const screen = h('button', 'screen hit sb4-screen', { type: 'button', 'data-i18n-attr': 'aria-label:story.laptop', 'aria-label': t('story.laptop', 'en') });
  screen.dataset.focusQ = '0.5';
  const view = h('span', 'screen__view');
  const shot = art('site-shot', 'screen__shot');
  onLangChange((l) => {
    shot.dataset.art = l === 'ka' ? 'site-shot-ka' : 'site-shot';
    if (shot.getAttribute('src')) shot.src = media(shot.dataset.art);
  });
  const slogo = art('media/f/x/logo-gold.webp', 'screen__logo');
  view.append(shot);
  screen.append(view, slogo);
  wraps.desk.append(screen);

  const line = h('div', 'line');
  const lt = txt(h('h2', 'line__text is-on'), 'story.chapters.3.line');
  lt.id = 'ch-3';
  line.append(lt);
  s.clip.append(line);

  let set = null, key = '', G = null, R = null;
  const setFor = () => (portrait.matches ? 'p' : 'd');
  const applySet = () => {
    const k = setFor();
    set = SETS[k];
    canvas.dataset.set = k;
    s.section.dataset.sbSet = k;
    ORDER.forEach((n) => {
      wraps[n].style.transform = ''; wraps[n].dataset.tr = '';
      const [x, y, w, hh] = set.boxes[n];
      Object.assign(imgs[n].style, { left: pct(x), top: pct(y), width: pct(w), height: pct(hh) });
    });
    const [x, y, w, hh] = set.screen;
    Object.assign(screen.style, { left: pct(x), top: pct(y), width: pct(w), height: pct(hh) });
    frameImg.hidden = k !== 'd';
    pframe.hidden = k !== 'p';
    if (s.loaded) loadArt();
    key = '';
  };
  const loadArt = () => {
    ORDER.forEach((n) => { const src = `${ROOT}/${set.src[n]}.webp`; if (imgs[n].getAttribute('src') !== src) imgs[n].src = src; });
    if (typeof set.frame === 'object') pframe.style.borderImageSource = `url(${FRAME}/${set.frame.src}.webp)`;
    else if (frameImg.getAttribute('src') !== `${FRAME}/${set.frame}.webp`) frameImg.src = `${FRAME}/${set.frame}.webp`;
  };
  s.onLoad = () => loadArt();
  portrait.addEventListener('change', () => { applySet(); E.measure(); });

  // the per-layer camera glide (as steps 1-3), settled by the time the push starts
  const glideOf = (n, p) => {
    const e = smooth(p), d = DEPTH[n];
    return { sc: 1 + e * 0.05 * d, x: (0.5 - e) * set.glide * d, y: -e * set.rise * d };
  };
  // a canvas point through the desk layer's glide (transform-origin 50% 58% of the canvas, translate in % of it)
  const thruDesk = (px, py, p) => {
    const g = glideOf('desk', p), ox = 0.5 * G.W, oy = 0.58 * G.H;
    return [ox + (px - ox) * g.sc + (g.x / 100) * G.W, oy + (py - oy) * g.sc + (g.y / 100) * G.H, g.sc];
  };
  // the screen on the stage at glide p: { x, y, w, h } in stage px, the layer scale
  const screenAt = (p) => {
    const [x, y, w, hh] = set.screen;
    const [ax, ay, sc] = thruDesk((x / 100) * G.W, (y / 100) * G.H, p);
    return { x: G.L + ax, y: G.T + ay, w: (w / 100) * G.W * sc, h: (hh / 100) * G.H * sc, sc, lw: (w / 100) * G.W, lh: (hh / 100) * G.H };
  };

  s.measure = ({ vw, vh }) => {
    if (!set || canvas.dataset.set !== setFor()) applySet();
    const ar = set.canvas[0] / set.canvas[1];
    let W = Math.max(vw, vh * ar), L, T;
    if (set === SETS.d) {
      W = Math.min(W, vw / MIN_SHOW);
      L = (vw - W) / 2; T = (vh - W / ar) / 2;
    } else {
      // Portrait: the tall canvas is cropped closer, so the children are at least KIDS_P of the screen height; it
      // keeps its bottom edge (their feet and the desk never leave the screen) and centres the children and the laptop
      const kh = (set.boxes.kids[3] / 100) * (W / ar);
      W *= Math.max(1, (KIDS_P * vh) / kh);
      L = clamp(vw / 2 - P_CX * W, vw - W, 0); T = vh - W / ar;
    }
    const H = W / ar;
    [canvas, fcanvas].forEach((c) => Object.assign(c.style, { width: `${W.toFixed(1)}px`, height: `${H.toFixed(1)}px`, left: `${L.toFixed(1)}px`, top: `${T.toFixed(1)}px` }));
    if (typeof set.frame === 'object') {
      const f = set.frame, k = vw / f.size[0];
      pframe.style.setProperty('--st', f.slice[0]);
      pframe.style.setProperty('--sl', f.slice[1]);
      pframe.style.setProperty('--bt', `${(f.slice[0] * k).toFixed(2)}px`);
      pframe.style.setProperty('--bl', `${(f.slice[1] * k).toFixed(2)}px`);
    }
    G = { W, H, L, T, vw, vh };
    // the screen once the glide has settled: the push grows it until it covers the view (S), about its centre
    const r = screenAt(1);
    const S = Math.max(vw / r.w, vh / r.h) * 1.04;
    R = { ...r, S, cx: r.x + r.w / 2, cy: r.y + r.h / 2 };
    cam.style.transformOrigin = `${R.cx.toFixed(1)}px ${R.cy.toFixed(1)}px`;
    // the children and the bank fly out about the screen centre (canvas px)
    const ox = R.cx - L, oy = R.cy - T;
    Object.values(fly).forEach((f) => { f.style.transformOrigin = `${ox.toFixed(1)}px ${oy.toFixed(1)}px`; });
    // The site photo, in screen units (the screen's own px, before the layer scale): at the end of the push the
    // screen is sc * S times bigger, so a photo vw / (sc * S) wide whose top sits vh / (sc * S) above the screen centre
    // fills the view exactly as the live site does. At rest it is scaled up (z0) about its top centre to fill the
    // screen width.
    const [, ch] = SHOT[mode() === 'phone' ? 'p' : 'd'];
    const k = r.sc * S, colW = vw / k;
    // at the end the photo is exactly the view's width; on tall screens (768 x 1024) it ends above the bottom and the
    // screen's navy (the colour of the photo's last band) carries on under it, so its text is never cropped
    R.endW = vw;
    R.col = { l: (r.lw - colW) / 2, t: (r.lh - vh / k) / 2 };
    R.z0 = r.lw / colW;
    R.scrollPct = (Math.max(0, Math.min(0.8 * vh, ch - vh)) / ch) * 100;
    Object.assign(shot.style, { left: `${(R.col.l / r.lw) * 100}%`, top: `${(R.col.t / r.lh) * 100}%`, width: `${(colW / r.lw) * 100}%` });
    // the story line: desktop, in the open sky above the far academy; phones keep the shared spot at the top
    if (set === SETS.d) {
      Object.assign(line.style, { left: `${Math.max(L + 0.085 * W, 28).toFixed(1)}px`, top: `${Math.max(T + 0.085 * H, navClear()).toFixed(1)}px` });
      line.style.setProperty('--lw', `${(0.42 * W).toFixed(1)}px`);
    } else { line.style.left = ''; line.style.top = ''; line.style.removeProperty('--lw'); }
    key = '';
  };

  const place = (p) => {
    ORDER.forEach((n) => {
      const g = glideOf(n, p);
      const tr = `translate3d(${g.x.toFixed(3)}%,${g.y.toFixed(3)}%,0) scale(${g.sc.toFixed(4)})`;
      if (wraps[n].dataset.tr !== tr) { wraps[n].dataset.tr = tr; wraps[n].style.transform = tr; }
    });
  };

  let opened = false, lastFly = '', lastFrame = '';
  s.update = ({ q, dp, vw, vh, still }) => {
    if (!set || !G || !R) return;
    const p = still ? 1 : range(q, ...BEAT.glide);
    const k = `${set === SETS.d}|${p.toFixed(4)}`;
    if (k !== key) { key = k; place(p); }
    const lo = still ? 1 : 1 - range(q, 0.62, 0.68);
    line.style.opacity = lo >= 1 ? '' : lo.toFixed(3);
    line.style.visibility = lo <= 0 ? 'hidden' : '';

    // push into the screen: the whole picture scales about the screen until the screen covers the view
    const e = still ? 0 : EASE.inOut(range(q, ...BEAT.push));
    const S = R.S ** e;
    const dx = (vw / 2 - R.cx) * e, dy = (vh / 2 - R.cy) * e;
    cam.style.transform = e > 0 ? `translate3d(${dx.toFixed(1)}px,${dy.toFixed(1)}px,0) scale(${S.toFixed(4)})` : '';
    cam.classList.toggle('is-pushing', e > 0 && e < 1);
    // the nearer layers grow faster and drop: the camera passes between the children's heads and over the bank
    const fk = `${e.toFixed(4)}|${G.H.toFixed(0)}`;
    if (fk !== lastFly) {
      lastFly = fk;
      Object.entries(fly).forEach(([n, f]) => {
        const drop = DROP[n] * G.H * smooth(clamp(e / 0.6));
        f.style.transform = e > 0 ? `translate3d(0,${drop.toFixed(1)}px,0) scale(${(R.S ** (e * FLY[n])).toFixed(4)})` : '';
        f.style.visibility = e >= 0.98 ? 'hidden' : '';
      });
    }
    // the gold frame passes out of view early in the push (the camera goes through the picture's frame)
    const fe = still ? 0 : EASE.in(range(e, 0, 0.5));
    const ftr = fe > 0 ? `scale(${(1 + 1.2 * fe).toFixed(4)})` : '';
    if (ftr !== lastFrame) { lastFrame = ftr; fwrap.style.transform = ftr; fwrap.style.visibility = fe >= 1 ? 'hidden' : ''; }

    // logo on the screen (the landed snitch), then the site photo scrolls down a little and back to the top
    const lg = still ? 0 : range(q, ...BEAT.logo) * (1 - range(q, BEAT.shot[0], BEAT.shot[1]));
    slogo.style.opacity = lg.toFixed(3);
    const so = still ? 1 : range(q, ...BEAT.shot);
    view.style.opacity = so.toFixed(3);
    const [s0, s1, s2] = BEAT.scroll;
    const sc = still ? 0 : EASE.inOut(range(q, s0, s1)) - EASE.inOut(range(q, s1, s2));
    // as the screen grows the photo keeps covering the part of the screen in view (no empty strips beside it) and
    // ends at its exact place in the view: its width on the stage is the screen's width while the screen is narrower
    // than the view, then the view width plus the screen centre's way still to go on both sides
    const scrW = R.w * S, off = Math.abs(R.cx - vw / 2) * (1 - e);
    const z = Math.min(scrW, Math.max(R.endW, vw + 2 * off)) / ((vw / (R.sc * R.S)) * R.sc * S), ty = -R.col.t * (1 - e);
    shot.style.transform = `translate3d(0,${ty.toFixed(2)}px,0) scale(${z.toFixed(4)}) translate3d(0,${(-sc * R.scrollPct).toFixed(3)}%,0)`;
    // the screen covers the view: the shared background stops and fades out, then the photo cross-fades to the site
    bg.end(still ? 0 : range(q, ...BEAT.bg));
    if (q > 0.3 && !still) site.load();
    const rev = still ? 0 : range(q, ...BEAT.site);
    // The photo only matches the live site's layout at the two widths it was taken at (1440 / 390); elsewhere its text
    // would show twice through the cross-fade. It softens (about 14 px on the stage) as the site comes in, so the
    // hand-over reads as the site coming into focus, never as double text.
    const blur = rev > 0 ? (14 * smooth(clamp(rev / 0.45))) / (R.sc * R.S) : 0;
    const bk = blur > 0 ? `blur(${blur.toFixed(3)}px)` : '';
    if (view.style.filter !== bk) view.style.filter = bk;
    site.reveal(rev);
    // the site opens the moment its cross-fade ends, so there is no state where it shows but does not take the scroll
    const end = !still && q >= BEAT.site[1];
    if (end !== opened) { opened = end; site.open(end); }

    // the snitch: comes in from the left to wait in the sky, then dives onto the upper screen (above the children's
    // heads, never over a face) and folds into the logo
    if (still || dp < 0 || q >= BEAT.logo[1] || q < 0.04) { snitch.want(s, null); return; }
    const cur = screenAt(p);
    const scrX = (cur.x + cur.w / 2) / vw, scrY = (cur.y + LOGO_Y * cur.h) / vh;
    const ph = set === SETS.p;
    const wait = ph ? [0.74, 0.44] : [0.27, 0.3]; // in the sky, clear of the line and the faces
    let x, y, sc2 = 1, fold = 0, fly2 = 1;
    if (q < BEAT.land[0]) {
      const k2 = range(q, 0.04, 0.12);
      x = lerp(-0.12, wait[0], EASE.out(k2)); y = lerp(0.08, wait[1], EASE.out(k2)) + Math.sin(q * 60) * 0.008;
      fly2 = k2 < 1 ? 1 : 0.4;
    } else {
      const k2 = EASE.inOut(range(q, ...BEAT.land));
      [x, y] = bpath([wait, [wait[0] + 0.04, wait[1] - 0.12], [scrX, scrY - 0.12], [scrX, scrY]], k2);
      sc2 = lerp(1, 0.9, k2);
      fold = range(q, BEAT.logo[0] - 0.02, BEAT.logo[1]);
    }
    snitch.want(s, { x, y, s: sc2, o: 1 - range(q, BEAT.logo[0], BEAT.logo[1]), fold, fly: fly2, size: cur.w * 0.46 });
  };
  s.cam = cam;
  s.screen = screen;
  s.beat = BEAT;
  applySet();
  return s;
}
