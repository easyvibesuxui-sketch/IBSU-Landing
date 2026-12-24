// S1 · The first page, in the owner's storybook style (AIL-304, continues AIL-295). Owner's pick A: the two children
// read the book on a bench in the snowy park, a little light rises out of the pages (the IBSU snitch), they get up and
// walk after it along the path toward the far academy and the memories. One Kling scene that the scroll moves like a
// camera, as in step 3: sky with the far academy, the bench and the tree, the reading children, the light from the
// pages (Kling's glow on black, shown with a screen blend), the snow bank in front, the step-3 gold frame on top. The
// walk is one Kling walk cycle per child (frames of a Kling walk video) swapped along the path, one step per step
// length walked. Every picture is a Kling file; code only places, moves
// and swaps them, renders the two story lines and the scroll hint, and draws the book's hit area.

import { h, art, range, lerp, clamp, bpath, EASE, mode, SAVE_DATA } from './engine.js';
import { t } from './i18n.js';
import { navClear } from './frame-box.js';

const ROOT = 'media/f/sb1';
const FRAME = 'media/f/sb';
// Layer boxes [x, y, w, h] in % of the canvas (work/s1.json of the step-1 build, AIL-304)
const SETS = {
  d: {
    canvas: [2400, 1355],
    boxes: { sky: [0, 0, 100, 100], mid: [0.294, 1.172, 72.928, 91.506], kids: [18.897, 25.391, 36.529, 64.641], light: [28.789, 20.298, 20.313, 39.953], front: [0, 63.867, 100, 36.133] },
    src: { sky: 'd/sky', mid: 'd/mid', kids: 'd/kids', light: 'd/light', front: 'd/front' },
    // the book in the children's laps (hit area), % of the canvas
    book: [28.6, 57.6, 18.8, 10.4],
    // where each child sits (feet, canvas fractions) and the path each walks after the light; the walkers grow
    // smaller as the path climbs toward the far academy (scale by the height of the feet)
    stand: 0.62, // standing height, fraction of the canvas height (the heads match the seated pair's)
    path: {
      girl: [[0.437, 0.905], [0.6, 0.9], [0.79, 0.76], [1.07, 0.665]],
      boy: [[0.3, 0.905], [0.5, 0.91], [0.72, 0.79], [1.03, 0.685]],
    },
    far: [0.905, 0.665, 0.44], // feet y at the start, feet y far away, scale there
    glide: 5, rise: 1.4,
    frame: 'd/frame',
  },
  p: {
    canvas: [1350, 2391],
    boxes: { sky: [0, 0, 100, 100], mid: [0, 0, 100, 79.522], kids: [23.335, 43.03, 60.159, 33.948], light: [39.626, 40.355, 33.453, 20.982], front: [0, 82.169, 100, 17.831] },
    src: { sky: 'p/sky', mid: 'p/mid', kids: 'd/kids', light: 'd/light', front: 'p/front' },
    book: [39.2, 65.2, 30.6, 9.2],
    stand: 0.33,
    path: {
      girl: [[0.642, 0.772], [0.78, 0.765], [0.9, 0.665], [1.1, 0.585]],
      boy: [[0.414, 0.772], [0.62, 0.78], [0.82, 0.69], [1.06, 0.605]],
    },
    far: [0.772, 0.585, 0.5],
    glide: 3, rise: 1.8,
    frame: { src: 'p/frame', size: [1536, 2720], slice: [440, 380] },
  },
};
const ORDER = ['sky', 'mid', 'kids', 'light', 'walk', 'front'];
const DEPTH = { sky: 0.08, mid: 0.36, kids: 0.62, light: 0.62, walk: 0.62, front: 1.15 };
// walk poses (style/walk3/walk.json): pose 0 = standing, 1..N = one walk cycle (two steps) from the Kling walk video,
// one fixed box per child (the video's ground line and body sway are kept). hk = box height over the standing
// figure's, step = one step's length in box heights (feet spread in the video), used to step at the pace walked
const WALK = { boy: { aspect: 0.5255, hk: 1.0298, step: 0.2347 }, girl: { aspect: 0.635, hk: 1.0327, step: 0.2633 } };
const POSES = 12;
const portrait = matchMedia('(max-aspect-ratio: 1/1)');
const MIN_SHOW = 0.8;

// the story beats, in q of this step (2 screens of scroll)
const BEAT = { glow: [0.18, 0.36], rise: [0.38, 0.5], line: 0.45, fade: [0.48, 0.56], stand: 0.56, girl: [0.58, 0.95], boy: [0.6, 0.98] };
const SWAP_MS = 220, SWAP_IN = 120 / 220; // stand-up swap: walkers in under the seated pair, then the seated pair out

// The storybook robin flies once across the sky behind the frame, 1200 ms after load (as the paper bird did)
const NO_EXTRAS = matchMedia('(prefers-reduced-motion: reduce)').matches || SAVE_DATA;
const BIRD = {
  d: { P: [[1.06, 0.36], [0.74, 0.26], [0.37, 0.27], [-0.07, 0.36]], ms: 1900, rise: 3, anchor: [0.3292, 0.445] },
  p: { P: [[1.14, 0.3], [0.72, 0.22], [0.3, 0.22], [-0.14, 0.28]], ms: 1500, rise: 2, anchor: [0.3292, 0.445] },
};
const FLAP = 1000 / 12, BOUND = 300;
const birdPose = (ms) => {
  const c = ms % (4 * FLAP + BOUND);
  return c < 4 * FLAP ? (Math.floor(c / FLAP) % 2 ? 'down' : 'up') : 'fold';
};

const smooth = (x) => x * x * (3 - 2 * x);
const pct = (v) => `${v.toFixed(3)}%`;
const txt = (el, key) => { el.dataset.i18n = key; el.textContent = t(key, 'en'); return el; };

export function sceneReadStorybook(E, snitch, shell) {
  const s = shell(E, { id: 'read', life: 300, label: 'ch-0' });
  s.clip.classList.add('sb-clip');

  // the painted layers, one canvas; the frame sits in a second box of the same size above the bird
  const canvas = h('div', 'sb sb1');
  const wraps = {}, imgs = {};
  ORDER.forEach((n) => {
    const w = h('div', `sb__layer sb1__layer--${n}`);
    if (n !== 'walk') {
      const img = h('img', 'sb__img', { alt: '', decoding: 'async', draggable: 'false' });
      w.append(img);
      imgs[n] = img;
    }
    canvas.append(w);
    wraps[n] = w;
  });
  // the walkers: the standing pose and one walk cycle each, one image shown at a time
  const walkers = ['boy', 'girl'].map((who) => {
    const el = h('div', `sb1-walker sb1-walker--${who}`, { 'data-pose': '0' });
    const poses = Array.from({ length: POSES + 1 }, (_, i) => {
      const im = h('img', `sb1-walker__pose${i ? '' : ' is-on'}`, { alt: '', decoding: 'async', draggable: 'false' });
      im.dataset.src = `${ROOT}/w/${who}-${i}.webp`;
      el.append(im);
      return im;
    });
    wraps.walk.append(el);
    return { who, el, poses, lastPose: '0', last: '' };
  });
  const birdBox = h('div', 'sb1-birds', { 'aria-hidden': 'true' });
  const fcanvas = h('div', 'sb sb1-fbox', { 'aria-hidden': 'true' });
  const frameImg = h('img', 'sb__frame', { alt: '', decoding: 'async', draggable: 'false' });
  fcanvas.append(frameImg);
  const pframe = h('div', 'sb-pframe', { 'aria-hidden': 'true' });
  s.clip.append(canvas, birdBox, fcanvas, pframe);

  const bird = NO_EXTRAS ? null : s.add({
    name: 's1-bird-up', x: 0, y: 0, w: '96px', ax: BIRD.d.anchor[0], ay: BIRD.d.anchor[1], cls: 'bird', imgCls: 'bird__pose bird__pose--up',
    children: ['down', 'fold'].map((p) => art(`s1-bird-${p}`, `bird__pose bird__pose--${p}`)),
    phone: { w: '60px' },
  }, birdBox);
  if (bird) bird.eo = 0;

  // the book: a button over the open book in the children's laps (moves with them). Hover / focus brightens the light
  // from the pages; a click lets the light (the snitch) out of the book.
  const btn = h('button', 'sb1-book hit', { type: 'button', 'data-i18n-attr': 'aria-label:story.book', 'aria-label': t('story.book', 'en') });
  btn.dataset.focusQ = '0.2';
  wraps.kids.append(btn);

  // the two story lines (chapter 01 -> 02 in place) and the scroll hint, as before
  const line = h('div', 'line');
  [0, 1].forEach((c, k) => {
    const el = txt(h('h2', `line__text${k ? '' : ' is-on'}`), `story.chapters.${c}.line`);
    if (!k) el.id = 'ch-0';
    line.append(el);
  });
  const hint = txt(h('p', 'hint'), 'story.scroll');
  s.clip.append(line, hint);

  let lit = false;
  const light = (on) => { lit = on; };
  btn.addEventListener('pointerenter', () => light(true));
  btn.addEventListener('pointerleave', () => light(false));
  btn.addEventListener('focus', () => light(true));
  btn.addEventListener('blur', () => light(false));
  s.flight = null; // time the visitor let the light out (a click on the book), or null
  btn.addEventListener('click', () => { if (s.flight === null) s.flight = performance.now(); });

  let set = null, key = '', G = null;
  const setFor = () => (portrait.matches ? 'p' : 'd');
  const applySet = () => {
    const k = setFor();
    set = SETS[k];
    canvas.dataset.set = k;
    s.section.dataset.sbSet = k;
    ORDER.forEach((n) => {
      wraps[n].style.transform = '';
      if (!imgs[n]) return;
      const [x, y, w, hh] = set.boxes[n];
      Object.assign(imgs[n].style, { left: pct(x), top: pct(y), width: pct(w), height: pct(hh) });
    });
    const [bx, by, bw, bh] = set.book;
    Object.assign(btn.style, { left: pct(bx), top: pct(by), width: pct(bw), height: pct(bh) });
    walkers.forEach((w) => {
      const hh = set.stand * WALK[w.who].hk * 100;
      Object.assign(w.el.style, { height: pct(hh), width: `${(hh * WALK[w.who].aspect * set.canvas[1]) / set.canvas[0]}%` });
      w.last = '';
    });
    frameImg.hidden = k !== 'd';
    pframe.hidden = k !== 'p';
    if (s.loaded) loadArt();
    key = '';
  };
  const loadArt = () => {
    ORDER.forEach((n) => { if (!imgs[n]) return; const src = `${ROOT}/${set.src[n]}.webp`; if (imgs[n].getAttribute('src') !== src) imgs[n].src = src; });
    walkers.forEach((w) => w.poses.forEach((im) => { if (!im.getAttribute('src')) im.src = im.dataset.src; }));
    if (typeof set.frame === 'object') pframe.style.borderImageSource = `url(${FRAME}/${set.frame.src}.webp)`;
    else if (frameImg.getAttribute('src') !== `${FRAME}/${set.frame}.webp`) frameImg.src = `${FRAME}/${set.frame}.webp`;
  };
  s.onLoad = () => loadArt();

  // the bird's path as an arc-length table in stage px (constant speed)
  let birdState = bird ? 'wait' : 'done', birdAt = 0, birdT0 = 0, lut = null;
  if (bird) {
    const arm = () => { birdAt = performance.now() + 1200; };
    if (document.readyState === 'complete') arm(); else addEventListener('load', arm, { once: true });
    E.onFrame(({ now }) => {
      if (birdState !== 'wait' || !birdAt || now < birdAt) return;
      if (s.dp >= 0.3) { birdState = 'done'; return; }
      if (s.op >= 0.99 && !document.hidden && s.flight === null && s.q < 0.3) { birdState = 'fly'; birdT0 = now; }
    });
  }
  const birdSet = () => BIRD[mode() === 'phone' ? 'p' : 'd'];
  const birdLut = (vw, vh) => {
    const P = birdSet().P, N = 160, pts = [], cum = [0];
    for (let i = 0; i <= N; i++) {
      const [x, y] = bpath(P, i / N);
      pts.push([x * vw, y * vh]);
      if (i) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    }
    return { pts, cum, L: cum[N] };
  };
  const flyBird = (now) => {
    const B = birdSet(), ms = now - birdT0;
    if (birdState !== 'fly' || !lut || ms >= B.ms) {
      if (birdState === 'fly' && ms >= B.ms) birdState = 'done';
      bird.eo = 0;
      return;
    }
    const d = (ms / B.ms) * lut.L, { pts, cum } = lut;
    let i = 1;
    while (i < cum.length - 1 && cum[i] < d) i++;
    const f = (d - cum[i - 1]) / (cum[i] - cum[i - 1] || 1);
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    const pose = birdPose(ms);
    if (bird.el.dataset.pose !== pose) bird.el.dataset.pose = pose;
    bird.ex = lerp(x0, x1, f);
    bird.ey = lerp(y0, y1, f) - (pose === 'down' ? B.rise : 0);
    bird.er = clamp((-Math.atan2(y1 - y0, x0 - x1) * 180) / Math.PI, -8, 8);
    bird.eo = 1;
  };

  s.measure = ({ vw, vh }) => {
    if (!set || canvas.dataset.set !== setFor()) applySet();
    const ar = set.canvas[0] / set.canvas[1];
    let W = Math.max(vw, vh * ar);
    if (set === SETS.d) W = Math.min(W, vw / MIN_SHOW);
    const H = W / ar, L = (vw - W) / 2, T = (vh - H) / 2;
    [canvas, fcanvas].forEach((c) => Object.assign(c.style, { width: `${W.toFixed(1)}px`, height: `${H.toFixed(1)}px`, left: `${L.toFixed(1)}px`, top: `${T.toFixed(1)}px` }));
    if (typeof set.frame === 'object') {
      const f = set.frame, k = vw / f.size[0];
      pframe.style.setProperty('--st', f.slice[0]);
      pframe.style.setProperty('--sl', f.slice[1]);
      pframe.style.setProperty('--bt', `${(f.slice[0] * k).toFixed(2)}px`);
      pframe.style.setProperty('--bl', `${(f.slice[1] * k).toFixed(2)}px`);
    }
    G = { W, H, L, T, vw, vh };
    // the story line: desktop, in the open sky between the tree and the academy (on the tree trunk it would not
    // read); phones keep the shared spot at the top. The hint sits just above the frame's bottom band.
    if (set === SETS.d) {
      Object.assign(line.style, { left: `${(L + 0.535 * W).toFixed(1)}px`, top: `${Math.max(T + 0.105 * H, navClear()).toFixed(1)}px` });
      line.style.setProperty('--lw', `${(0.29 * W).toFixed(1)}px`);
      hint.style.bottom = `${(vh - (T + 0.905 * H)).toFixed(1)}px`;
    } else {
      line.style.left = ''; line.style.top = ''; line.style.removeProperty('--lw');
      hint.style.bottom = `${(0.55 * set.frame.slice[0] * (vw / set.frame.size[0]) + 6).toFixed(1)}px`;
    }
    if (bird) {
      lut = birdLut(vw, vh);
      const [ax, ay] = birdSet().anchor;
      bird.el.style.transformOrigin = `${ax * 100}% ${ay * 100}%`;
    }
    walkers.forEach((w) => { w.last = ''; });
    key = '';
  };
  portrait.addEventListener('change', () => { applySet(); E.measure(); });

  // the camera: glides right with the walk, pushes in a little; nearer layers move further (as step 3)
  const place = (p) => {
    const e = smooth(p);
    ORDER.forEach((n) => {
      const d = DEPTH[n];
      const sc = 1 + e * 0.1 * d;
      const x = (0.25 - e) * set.glide * d, y = -e * set.rise * d;
      const tr = `translate3d(${x.toFixed(3)}%,${y.toFixed(3)}%,0) scale(${sc.toFixed(4)})`;
      if (wraps[n].dataset.tr !== tr) { wraps[n].dataset.tr = tr; wraps[n].style.transform = tr; }
    });
  };

  // a walker at path progress u (0 = standing at the bench): feet point, scale and pose
  const scaleAt = (y) => { const [y0, y1, s1] = set.far; return lerp(1, s1, smooth(clamp((y0 - y) / (y0 - y1)))); };
  // steps walked at path progress u: path length over the child's step length at its scale there (the steps get
  // shorter as the child gets smaller), so the feet keep pace with the ground; one table per set and child
  const stepTab = {};
  const stepsAt = (who, u) => {
    const k = (set === SETS.d ? 'd' : 'p') + who;
    let tab = stepTab[k];
    if (!tab) {
      tab = stepTab[k] = new Float32Array(65);
      const ar = set.canvas[0] / set.canvas[1], W = WALK[who];
      let [px, py] = bpath(set.path[who], 0);
      for (let i = 1; i <= 64; i++) {
        const [x, y] = bpath(set.path[who], i / 64);
        tab[i] = tab[i - 1] + Math.hypot((x - px) * ar, y - py) / (W.step * set.stand * W.hk * scaleAt((y + py) / 2));
        px = x; py = y;
      }
    }
    const f = clamp(u) * 64, i = Math.min(63, Math.floor(f));
    return lerp(tab[i], tab[i + 1], f - i);
  };
  const walkAt = (who, u) => {
    const [x, y] = bpath(set.path[who], u);
    const pose = u <= 0 ? 0 : 1 + (Math.floor(stepsAt(who, u) * (POSES / 2)) % POSES);
    return { x, y, sc: scaleAt(y), pose };
  };
  const putWalker = (w, st, on) => {
    const el = w.el;
    const bh = set.stand * WALK[w.who].hk * G.H, pw = bh * WALK[w.who].aspect;
    const tx = st.x * G.W - pw / 2, ty = st.y * G.H - bh; // the up and down of each step is in the Kling frames
    const tr = `translate3d(${tx.toFixed(1)}px,${ty.toFixed(1)}px,0) scale(${st.sc.toFixed(4)})`;
    const o = on >= 0.999 ? '' : on.toFixed(3);
    if (tr !== w.last) { w.last = tr; el.style.transform = tr; }
    if (o !== w.lastO) { w.lastO = o; el.style.opacity = o; el.style.visibility = on <= 0.001 ? 'hidden' : 'visible'; }
    const ps = String(st.pose);
    if (ps !== w.lastPose) {
      w.poses[+w.lastPose].classList.remove('is-on');
      w.poses[st.pose].classList.add('is-on');
      w.lastPose = ps; el.dataset.pose = ps;
    }
  };
  // canvas fraction -> stage fraction (at rest; the camera moves the layers a few % at most)
  const toStage = (fx, fy) => [(G.L + fx * G.W) / G.vw, (G.T + fy * G.H) / G.vh];

  let standK = 0, hintO = -1, lightO = -1;
  s.update = ({ q, dp, dt, now, still }) => {
    if (!set || !G) return;
    const p = still ? 0.3 : range(dp, 0, 3);
    const k = `${set === SETS.d}|${p.toFixed(4)}`;
    if (k !== key) { key = k; place(p); }
    if (bird) { if (still) bird.eo = 0; else flyBird(now); }

    // the lines swap in place (300 ms cross-fade); reduced motion shows both
    line.children[0].classList.toggle('is-on', still ? true : q < BEAT.line);
    line.children[1].classList.toggle('is-on', still ? true : q >= BEAT.line);
    line.classList.toggle('is-stacked', !!still);
    const ho = still ? 1 : 1 - clamp(window.scrollY / 80);
    if (ho !== hintO) { hintO = ho; hint.style.opacity = ho >= 1 ? '' : ho.toFixed(3); hint.style.visibility = ho <= 0 ? 'hidden' : ''; }

    // the light from the pages: a soft glow while they read, brighter as the light gathers, gone once it has left
    // the book (it is the snitch now); hover / focus on the book brightens it
    if (q < 0.04) s.flight = null;
    const out = s.flight !== null ? clamp((now - s.flight) / 1400) : 0;
    let lo = still ? 1 : lerp(0.72, 1, range(q, ...BEAT.glow)) * (1 - range(q, ...BEAT.fade));
    if (lit && q < BEAT.fade[0]) lo = 1;
    lo *= 1 - out * 0.4;
    if (Math.abs(lo - lightO) > 0.001) { lightO = lo; wraps.light.style.opacity = lo >= 0.999 ? '' : lo.toFixed(3); }

    // they stand up: a quick timed swap that is never a cross-fade (the standing pair in under the still opaque
    // seated pair, then the seated pair out); scrolling back runs it in reverse
    standK = still ? 0 : clamp(standK + ((q >= BEAT.stand ? 1 : -1) * (dt || 16)) / SWAP_MS);
    const walkIn = smooth(clamp(standK / SWAP_IN)), seatOut = smooth(clamp((standK - SWAP_IN) / (1 - SWAP_IN)));
    const so = 1 - seatOut;
    if (so !== s.lastSeat) { s.lastSeat = so; wraps.kids.style.opacity = so >= 0.999 ? '' : so.toFixed(3); wraps.kids.style.visibility = so <= 0.001 ? 'hidden' : ''; btn.hidden = so <= 0.001; }
    const ug = still ? 0 : range(q, ...BEAT.girl), ub = still ? 0 : range(q, ...BEAT.boy);
    const sg = walkAt('girl', ug), sb = walkAt('boy', ub);
    putWalker(walkers[1], sg, walkIn);
    putWalker(walkers[0], sb, walkIn);
    // Where the screen crops the picture close (desktop up to about 1440 wide) the walkers' heads climb into the
    // line's spot: the line fades out just before a walker reaches it and stays out for the rest of the walk; it
    // comes back when they are on the bench again (scrolling back)
    let away = false;
    if (!still && set === SETS.d && standK > 0) {
      away = s.lineAway;
      if (!away) {
        // a wide margin: the 0.3 s fade has ended before a walker's box touches the line
        const lr = line.children[1].getBoundingClientRect(), m = 0.09 * E.vh;
        away = walkers.some((w) => {
          const r = w.el.getBoundingClientRect();
          return r.right > lr.left - m && r.left < lr.right + m && r.top < lr.bottom + m && r.bottom > lr.top - m;
        });
      }
    }
    if (away !== s.lineAway) { s.lineAway = away; line.classList.toggle('is-away', away); }

    // the snitch: rises out of the book, waits over it, then flies ahead of the girl along the path and away
    if (still || dp >= 2) { snitch.want(s, null); return; }
    const [bx, by, bw] = set.book;
    const book = toStage((bx + bw * 0.45) / 100, (by + 1) / 100);
    const hover = [book[0] + 0.03, book[1] - (set === SETS.d ? 0.43 : 0.3)]; // over the children's heads
    const rk = Math.max(range(q, ...BEAT.rise), out);
    if (rk <= 0) { snitch.want(s, null); return; }
    let x, y, sc = lerp(0.35, 1, range(rk, 0, 0.3));
    if (ug <= 0) {
      [x, y] = bpath([book, [book[0], book[1] - 0.12], [hover[0] - 0.02, hover[1] + 0.04], hover], EASE.inOut(rk));
      y += Math.sin(now / 700) * 0.006 * rk;
    } else {
      // ahead of the girl at the height of her face, never over a face (it leaves the frame just before her)
      const [hx, hy] = toStage(sg.x + (set === SETS.d ? 0.17 : 0.26) * sg.sc, sg.y - set.stand * sg.sc * 0.86);
      const k2 = smooth(range(ug, 0, 0.18));
      x = lerp(hover[0], hx, k2); y = lerp(hover[1], hy, k2) + Math.sin(now / 700) * 0.006;
      sc = lerp(1, Math.max(0.7, sg.sc), k2);
    }
    snitch.want(s, { x, y, s: sc, o: range(rk, 0, 0.12), fly: 1 });
  };
  applySet();
  return s;
}
