// S3 · What will I study? in the owner's storybook style (AIL-295): the approved 2.5D Kling layers (sky with the
// far town, the academy buildings, the five pennants on the rope, the two children, the lamp and shrubs in front, the
// gold frame) as one scene that the scroll moves like a camera: it glides from left to right, pushes in a little and
// sinks a little; nearer layers move further. Phones (portrait screens) get the tall Kling set and the frame as a
// 9-slice border. Every picture is a Kling file; code only places and moves them, renders the school names and the
// label, and draws the hit areas (the pennants are the school links).

import { h, range, lerp } from './engine.js';
import { t, plain, onLangChange } from './i18n.js';

const ROOT = 'media/f/sb';
const IBSU = 'https://easyvibesuxui-sketch.github.io/IBSU-Landing/d/ibsu/';
// left to right on the rope: Business, Computer Science & Architecture, Law & State Governance, Medicine, Education
const SCHOOLS = [
  ['boy', 0, 'School-Business.html'], ['boy', 1, 'School-Computing.html'], ['boy', 2, 'School-Law.html'],
  ['girl', 0, 'School-Medicine.html'], ['girl', 1, 'School-Education.html'],
];

// Layer boxes [x, y, w, h] in % of the canvas (layers.json / layers-phone.json of the approved test)
const SETS = {
  d: {
    canvas: [2400, 1355],
    boxes: { sky: [0, 0, 100, 100], town: [0, 5.461, 100, 88.339], pennants: [10.083, 2.657, 83.458, 38.819], children: [27.292, 39.336, 48.625, 57.86], front: [0, 0, 100, 100] },
    src: { sky: 'd/sky', town: 'd/town', pennants: 'd/pennants', children: 'd/children', front: 'd/front' },
    // the Kling frame is wider than the scene's margin, so the layers inside it sit a little smaller
    base: { sky: 1, town: 0.93, pennants: 0.93, children: 0.93, front: 0.93 },
    glide: 6, rise: 1.6,
    frameTop: 8.04, // % of the canvas: the inner edge of the frame's top band
  },
  p: {
    canvas: [1350, 2391],
    boxes: { sky: [0, 0, 100, 100], town: [0, 23.923, 100, 48.181], pennants: [10.5, 26.5, 82, 12.158], children: [13, 64.965, 66, 25.035], front: [0, 53.91, 100, 46.09] },
    src: { sky: 'p/sky', town: 'p/town', pennants: 'd/pennants', children: 'd/children', front: 'p/front' },
    // the pennants hang a little lower than in the layer test (y 26.5 %, was 20 %), so the names above the rope stay
    // clear of the nav
    base: { sky: 1, town: 1, pennants: 1, children: 1, front: 1 },
    glide: 4, rise: 2.2,
    frame: { src: 'p/frame', size: [1536, 2720], slice: [440, 380] },
  },
};
const ORDER = ['sky', 'town', 'pennants', 'children', 'front'];
const DEPTH = { sky: 0.08, town: 0.32, pennants: 0.5, children: 0.62, front: 1.15 };
// Pennants in the pennant file, as fractions of it: [left, rope (top of the band), right, tip] (alpha boxes)
const PEN = [[0.1348, 0.2586, 0.2192, 0.7833], [0.2541, 0.346, 0.342, 0.8783], [0.3809, 0.3973, 0.4678, 0.9601],
  [0.5896, 0.3764, 0.676, 0.943], [0.7668, 0.2719, 0.8487, 0.7985]];
const portrait = matchMedia('(max-aspect-ratio: 1/1)'); // the tall set
const LAMP_X = 0.848; // desktop: the lamp post's left edge, as a fraction of the canvas width (in the d/front art)
const MIN_SHOW = 0.8; // landscape: at least 80 % of the canvas width stays on screen (all five pennants)

const smooth = (x) => x * x * (3 - 2 * x);
const pct = (v) => `${v.toFixed(3)}%`;

export function sceneStudyStorybook(E, snitch, shell) {
  const s = shell(E, { id: 'study', life: 200, label: 'study-q' });
  s.clip.classList.add('sb-clip');

  const canvas = h('div', 'sb');
  const wraps = {}, imgs = {};
  ORDER.forEach((n) => {
    const w = h('div', `sb__layer sb__layer--${n}`);
    const img = h('img', 'sb__img', { alt: '', decoding: 'async', draggable: 'false' });
    w.append(img);
    canvas.append(w);
    wraps[n] = w; imgs[n] = img;
  });
  const frameImg = h('img', 'sb__frame', { alt: '', decoding: 'async', draggable: 'false' });
  canvas.append(frameImg);
  const pframe = h('div', 'sb-pframe', { 'aria-hidden': 'true' });
  s.clip.append(canvas, pframe);

  // the label: an h2 that names the step, between the pennants (it moves with the rope)
  const label = h('h2', 'sb-q', { id: 'study-q', 'data-i18n': 'story.thoughts.question' });
  label.textContent = t('story.thoughts.question', 'en');
  // the school links: each pennant is a hit area with its live name next to it
  const links = SCHOOLS.map(([who, i, page], idx) => {
    const key = `story.thoughts.${who}.${i}`;
    const a = h('a', 'sb-pen', { href: `${IBSU}${page}`, 'data-i18n-name': key, 'aria-label': plain(t(key, 'en')) });
    const name = h('span', 'sb-name', { 'data-i18n': key });
    name.textContent = t(key, 'en');
    a.append(name);
    a.dataset.idx = String(idx);
    a.dataset.focusQ = '0.5';
    return { a, name };
  });
  wraps.pennants.append(label, ...links.map((l) => l.a));
  s.links = links.map((l) => l.a);

  let set = null, key = '', geo = null;
  const setFor = () => (portrait.matches ? 'p' : 'd');

  const applySet = () => {
    const k = setFor();
    set = SETS[k];
    canvas.dataset.set = k;
    s.section.dataset.sbSet = k;
    ORDER.forEach((n) => {
      const [x, y, w, hh] = set.boxes[n];
      Object.assign(imgs[n].style, { left: pct(x), top: pct(y), width: pct(w), height: pct(hh) });
      wraps[n].style.transform = '';
    });
    // the pennant hit areas: band top to tip, in % of the canvas
    const [bx, by, bw, bh] = set.boxes.pennants;
    links.forEach(({ a }, i) => {
      const [l, top, r, tip] = PEN[i];
      Object.assign(a.style, { left: pct(bx + l * bw), top: pct(by + top * bh), width: pct((r - l) * bw), height: pct((tip - top) * bh) });
      // phones: names of pennants 1, 3, 5 above the rope, 2 and 4 under their tips (twice the room each)
      a.classList.toggle('sb-pen--below', k === 'p' && i % 2 === 1);
    });
    if (k === 'd') {
      // between pennants 3 and 4, just under the rope
      const l = bx + PEN[2][2] * bw, r = bx + PEN[3][0] * bw;
      Object.assign(label.style, { left: pct((l + r) / 2), top: pct(by + (Math.max(PEN[2][1], PEN[3][1]) + 0.07) * bh), width: pct((r - l) * 0.96) });
    } else {
      // the open sky between the two towers, under the pennants and the names below them
      Object.assign(label.style, { left: '50%', top: '44.5%', width: '44%' });
    }
    frameImg.hidden = k !== 'd';
    pframe.hidden = k !== 'p';
    if (s.loaded) loadArt();
    key = '';
  };
  const loadArt = () => {
    ORDER.forEach((n) => { const src = `${ROOT}/${set.src[n]}.webp`; if (imgs[n].getAttribute('src') !== src) imgs[n].src = src; });
    // set directly, not through a custom property: a url() in a variable resolves against the stylesheet
    if (set.frame) pframe.style.borderImageSource = `url(${ROOT}/${set.frame.src}.webp)`;
    else if (frameImg.getAttribute('src') !== `${ROOT}/d/frame.webp`) frameImg.src = `${ROOT}/d/frame.webp`;
  };
  s.onLoad = () => loadArt();

  // Text guard: a name that does not fit its room steps down by 0.5 px, to 10.5 px at the least
  const fit = () => {
    if (!geo) return;
    links.forEach(({ a, name }) => {
      name.style.fontSize = '';
      const room = a.classList.contains('sb-pen--side') ? 140 : a.classList.contains('sb-pen--below') ? geo.belowRoom(a) : geo.aboveRoom(a);
      let size = parseFloat(getComputedStyle(name).fontSize);
      while (name.offsetHeight > room && size > 10.5) { size -= 0.5; name.style.fontSize = `${size}px`; }
    });
    label.style.fontSize = '';
    let size = parseFloat(getComputedStyle(label).fontSize);
    const tooWide = () => label.scrollWidth > label.clientWidth + 0.5;
    while (tooWide() && size > 16) { size -= 0.5; label.style.fontSize = `${size}px`; }
  };
  onLangChange(() => requestAnimationFrame(() => { fit(); clearNav(); }));

  s.measure = ({ vw, vh }) => {
    if (!set || canvas.dataset.set !== setFor()) applySet();
    const ar = set.canvas[0] / set.canvas[1];
    let W = Math.max(vw, vh * ar);
    if (set === SETS.d) W = Math.min(W, vw / MIN_SHOW);
    const H = W / ar;
    Object.assign(canvas.style, { width: `${W.toFixed(1)}px`, height: `${H.toFixed(1)}px`, left: `${((vw - W) / 2).toFixed(1)}px`, top: `${((vh - H) / 2).toFixed(1)}px` });
    canvas.style.setProperty('--sw', `${W.toFixed(1)}px`);
    if (set.frame) {
      const f = set.frame, k = vw / f.size[0];
      pframe.style.setProperty('--st', f.slice[0]);
      pframe.style.setProperty('--sl', f.slice[1]);
      pframe.style.setProperty('--bt', `${(f.slice[0] * k).toFixed(2)}px`);
      pframe.style.setProperty('--bl', `${(f.slice[1] * k).toFixed(2)}px`);
    }
    // the room for the names, at rest (the camera moves them a little; the margins cover that)
    const top = (vh - H) / 2;
    geo = {
      // desktop: from the rope up to the frame's inner edge (minus 6 px); phones: from the rope up to the label-free
      // sky under the frame's top band (the 9-slice band is set.frame.slice[0] * vw / size[0] tall, its paint ends
      // at about 40 % of it)
      aboveRoom: (a) => {
        const ropeY = top + (parseFloat(a.style.top) / 100) * H;
        const edge = set.frameTop ? top + (set.frameTop / 100) * H : 0.4 * set.frame.slice[0] * (vw / set.frame.size[0]);
        return ropeY - edge - 10;
      },
      // phones: from the tip down to the label (minus 14 px)
      belowRoom: (a) => label.getBoundingClientRect().top - a.getBoundingClientRect().bottom - 14,
    };
    fit();
    clearNav();
    key = '';
  };
  // Desktop: the nav sits inside the frame's opening, so a name above the rope that would run under the nav (the
  // rightmost name, mostly) moves beside its pennant, into the open sky toward the next pennant (or the lamp, for the
  // last one). Measured on the untransformed layer, with room for the camera's drift over the step (about 3 % of
  // the canvas sideways). Portrait: the rope, the names and the label hang lower by as much as the nav needs.
  let penDy = 0; // portrait: extra drop of the pennant layer, % of the canvas height
  const clearNav = () => {
    const nav = [...document.querySelectorAll('.nav__logo, .nav__right > *')].filter((e) => e.offsetWidth).map((e) => e.getBoundingClientRect());
    const w = wraps.pennants, tr = w.style.transform;
    // measured at the camera's closest pose (it lifts and grows the layer most at the end of the step)
    const d = DEPTH.pennants;
    w.style.transform = `translate3d(0,${(-set.rise * d).toFixed(3)}%,0) scale(${(set.base.pennants * (1 + 0.12 * d)).toFixed(4)})`;
    if (set !== SETS.d) {
      const c = s.clip.getBoundingClientRect(), navB = Math.max(...nav.map((n) => n.bottom));
      const tops = links.filter(({ a }) => !a.classList.contains('sb-pen--below')).map(({ name }) => name.getBoundingClientRect()).filter((r) => r.width).map((r) => r.top - c.top);
      penDy = tops.length ? (Math.max(0, navB + 10 - Math.min(...tops)) / parseFloat(canvas.style.height)) * 100 : 0;
      w.style.transform = tr; key = '';
      return;
    }
    penDy = 0;
    const mx = 0.03 * parseFloat(canvas.style.width), my = 8;
    const navB = Math.max(...nav.map((n) => n.bottom));
    const c = s.clip.getBoundingClientRect(); // the stage may still be off screen (its sheet below): stage coordinates
    const W = parseFloat(canvas.style.width), cl = parseFloat(canvas.style.left);
    const pens = links.map(({ a }) => a.getBoundingClientRect());
    links.forEach(({ a, name }, i) => {
      a.classList.remove('sb-pen--side');
      name.style.width = ''; name.style.top = '';
      const rg = document.createRange();
      rg.selectNodeContents(name);
      const r = rg.getBoundingClientRect();
      const b = { left: r.left - c.left, right: r.right - c.left, top: r.top - c.top, bottom: r.bottom - c.top };
      const hit = r.width > 0 && nav.some((n) => b.left - mx < n.right && b.right + mx > n.left && b.top - my < n.bottom && b.bottom + my > n.top);
      if (!hit) return;
      // the room up to the next pennant, or up to the lamp post (LAMP_X of the canvas) for the last one
      const next = i < links.length - 1 ? pens[i + 1].left - c.left : cl + LAMP_X * W;
      a.classList.add('sb-pen--side');
      name.style.width = `${Math.max(56, next - (pens[i].right - c.left) - 14).toFixed(0)}px`;
      // a little under the rope, and always 12 px clear of the nav above it
      const pt = pens[i].top - c.top;
      name.style.top = `${Math.max(0.1 * pens[i].height, navB + 12 - pt).toFixed(1)}px`;
    });
    w.style.transform = tr;
    fit();
  };
  portrait.addEventListener('change', () => { applySet(); E.measure(); });

  // the camera: scrubbed over the whole time step 3 is on screen (its sheet rises at dp -1, step 4's covers it by 2)
  const place = (p) => {
    const e = smooth(p);
    ORDER.forEach((n) => {
      const d = DEPTH[n];
      const sc = set.base[n] * (1 + e * 0.12 * d);
      const x = (0.2 - e) * set.glide * d, y = -e * set.rise * d + (n === 'pennants' ? penDy : 0);
      const tr = `translate3d(${x.toFixed(3)}%,${y.toFixed(3)}%,0) scale(${sc.toFixed(4)})`;
      if (wraps[n].dataset.tr !== tr) { wraps[n].dataset.tr = tr; wraps[n].style.transform = tr; }
    });
  };

  s.update = ({ dp, q, still }) => {
    if (!set) return;
    const p = still ? 0.5 : range(dp, -1, 2);
    const k = `${set === SETS.d}|${p.toFixed(4)}`;
    if (k !== key) { key = k; place(p); }
    if (still || dp < 0 || q <= 0.04 || q >= 0.96) { snitch.want(s, null); return; }
    // the snitch crosses once, low over the plaza between the children, with one small loop
    const u = range(q, 0.04, 0.96);
    const ang = Math.PI * (1.05 + u * 2.3), arc = Math.sin(Math.PI * u);
    const x = lerp(-0.1, 1.1, smooth(u)) + Math.cos(ang) * 0.2 * arc * 0.6;
    const y = set === SETS.d ? 0.7 + Math.sin(ang) * 0.05 * arc : 0.5 + Math.sin(ang) * 0.05 * arc;
    snitch.want(s, { x, y, s: 1, o: 1, fly: 1 });
  };
  applySet();
  return s;
}
