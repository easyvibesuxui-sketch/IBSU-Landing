// The four steps of the owner's story as cut-paper scenes, plus the ending inside the laptop.
// Layer names are the Kling files in media/f/{d,p}/ (assets README: Aurelia id -> file). Positions follow
// Aurelia's wireframes (AIL-204); motion follows Amalasuntha's spec (AIL-205, section 12 wins).
// Code only places, moves and swaps the art; every visible picture is a Kling layer.

import { h, art, layer, EASE, clamp, lerp, range, bpath, media, mode } from './engine.js';
import { t, plain } from './i18n.js';

export const SITE_URL = 'https://easyvibesuxui-sketch.github.io/IBSU-Landing/d/ibsu/index.html?embed=1';
const IBSU = 'https://easyvibesuxui-sketch.github.io/IBSU-Landing/d/ibsu/';
// Same school pages as D (AIL-200), in the order of story.thoughts.boy / .girl
const SCHOOL_PAGES = {
  boy: ['School-Business.html', 'School-Computing.html', 'School-Law.html'],
  girl: ['School-Medicine.html', 'School-Education.html'],
};

const txt = (el, key) => { el.dataset.i18n = key; el.textContent = t(key, 'en'); return el; };
const isPhone = () => mode() === 'phone';
const smooth = (x) => x * x * (3 - 2 * x);

// Keyframed path [[q, x, y], …] with eased hops and a small arc between keys (the snitch flits, it never slides)
function hop(keys, q, arc = 0.05) {
  if (q <= keys[0][0]) return [keys[0][1], keys[0][2], 0];
  for (let i = 1; i < keys.length; i++) {
    const [qa, xa, ya] = keys[i - 1], [qb, xb, yb] = keys[i];
    if (q <= qb) {
      const u = EASE.inOut((q - qa) / (qb - qa || 1));
      const moving = Math.abs(xb - xa) + Math.abs(yb - ya) > 0.01;
      return [lerp(xa, xb, u), lerp(ya, yb, u) - (moving ? Math.sin(Math.PI * u) * arc : 0), moving ? Math.sin(Math.PI * u) : 0];
    }
  }
  const k = keys[keys.length - 1];
  return [k[1], k[2], 0];
}

// ── Text on Kling paper (9-slice border-image: the art stretches with the text, the text stays real HTML)
// Slices come from the measured text patches in assets/layers/measure.json.
function paper(el, file, slice, widths) {
  el.dataset.bi = file;
  el.style.borderImageSlice = `${slice} fill`;
  el.style.borderWidth = widths;
  return el;
}

function plate(chapters, id) {
  const box = paper(h('div', 'plate'), 'plate', '17% 3% 3.6% 3.3%', 'clamp(30px, 4.2vw, 52px) 10px 12px 12px');
  chapters.forEach((c, k) => {
    const g = h('div', `plate__text${k ? '' : ' is-on'}`);
    const line = txt(h('h2', 'plate__line'), `story.chapters.${c}.line`);
    if (!k) line.id = id;
    g.append(txt(h('p', 'plate__kicker'), `story.chapters.${c}.kicker`), line);
    box.append(g);
  });
  return box;
}

// ── Scene shell: tall section, sticky stage, clipped layer box, torn top edge outside the clip
function shell(E, { id, life, dwell, tear, label }) {
  const section = h('section', `scene scene--${id}`, { id: `scene-${id}` });
  const stage = h('div', 'stage');
  const clip = h('div', 'clip');
  const grain = h('div', 'grain');
  stage.append(clip);
  section.append(stage);
  const s = E.add({ id, life, dwell, section, stage, clip, layers: [] });
  s.add = (def, parent = clip) => { const L = layer(def); parent.append(L.el); s.layers.push(L); return L; };
  if (tear) {
    // The incoming paper's torn top edge (Kling): one strip, plus the same strip mirrored and a little shorter
    // behind it, so the two torn lines never match (the paper-thickness cue). They ride above the stage top.
    const strip = (cls, flip) => {
      const wrap = h('div', `tear ${cls}`);
      wrap.append(art(tear, flip ? 'is-flip' : ''), art(tear, flip ? '' : 'is-flip'));
      stage.append(wrap);
      return wrap;
    };
    s.tearBack = strip('tear--back', true);
    s.tearFront = strip('tear--front', false);
  }
  if (label) section.setAttribute('aria-labelledby', label);
  s.grain = grain;
  clip.append(grain);
  return s;
}

function tearMotion(s, dp, vh) {
  if (!s.tearFront) return;
  // From the moment the edge enters until the stage pins: the front edge runs 15 % faster than the scroll and
  // settles flat; the back edge lags a little, so the torn lines part as they pass
  const e = clamp(-dp);
  // Once the scene is pinned the old one is fully covered: the strip slides up out of the view over the next
  // third of a screen, so no band of edge paper stays at the top of the scene
  const up = clamp(dp / 0.35) * 40;
  s.tearFront.style.transform = `translate3d(0,${(e * 0.15 * vh).toFixed(1)}px,0) translateY(${(-up).toFixed(2)}%) rotate(${(-0.6 * e).toFixed(2)}deg)`;
  s.tearBack.style.transform = `translate3d(0,${(e * 0.05 * vh + 0.012 * vh).toFixed(1)}px,0) translateY(${(-up * 1.1).toFixed(2)}%) rotate(${(0.4 * e).toFixed(2)}deg) scaleY(.9)`;
}

// ── Pointer helpers for decorative props (orbs, clouds): distance from the pointer to an element's centre
function near(el, pointer, radius) {
  if (!pointer.on) return 0;
  const r = el.getBoundingClientRect();
  const dx = pointer.cx - (r.left + r.width / 2), dy = pointer.cy - (r.top + r.height / 2);
  const d = Math.hypot(dx, dy);
  return d < radius ? { k: 1 - d / radius, dx, dy, d } : 0;
}

// ═══════════════════════════ S1 · The first page ═══════════════════════════
function sceneRead(E, snitch) {
  const s = shell(E, { id: 'read', life: 200, label: 'ch-0' });
  s.intro = () => 1; // the first scene is already standing when the page opens (it fades up instead)

  s.add({ name: 's1-sky', plane: 0, cover: true, y: 30, hgt: 165, ratio: 1.77, phone: { y: 34 } });
  s.add({ name: 's1-shelves', plane: 1, x: 87, y: 84, h: '66svh', phone: { x: 96, y: 76, h: '40svh' } });
  const ORBS = [
    ['s1-orb-yellow-a', 10, 18, 9], ['s1-orb-blue-a', 24, 36, 6], ['s1-orb-pink', 44, 13, 5.5], ['s1-orb-yellow-b', 50, 42, 4.6],
    ['s1-orb-blue-b', 60, 33, 4.4], ['s1-orb-yellow-c', 33, 8, 6.2], ['s1-orb-yellow-a', 94, 47, 5.2], ['s1-orb-pink', 5, 52, 4.4],
    ['s1-orb-blue-a', 71, 54, 4.2],
  ];
  const PHONE_ORBS = [[12, 30, 6], [86, 26, 5.5], [30, 44, 4], [64, 41, 4.6], [8, 58, 3.6], [52, 30, 3.4], null, null, null];
  s.orbs = ORBS.map(([n, x, y, d], i) => s.add({
    name: n, plane: 2, x, y, h: `${d}svh`, ay: 0.5, idle: 'twinkle', dur: 2.4 + (i % 4) * 0.5, noHinge: true,
    phone: PHONE_ORBS[i] ? { x: PHONE_ORBS[i][0], y: PHONE_ORBS[i][1], h: `${PHONE_ORBS[i][2]}svh` } : { hide: true },
  }));
  s.add({ name: 's1-rug', plane: 2, s: 0.8, x: 37, y: 99, w: '66svh', imgCls: 'squash', phone: { x: 50, y: 98, w: '52svh' } });

  // The friends with the book; the light fan (s1-rays) and the loose page (s1-page) sit on the book, the button over it
  const book = h('div', 'book');
  const rays = art('s1-rays', 'book__rays');
  const page = art('s1-page', 'book__page');
  const btn = h('button', 'book__btn hit', { type: 'button', 'data-i18n-attr': 'aria-label:story.book', 'aria-label': t('story.book', 'en') });
  btn.dataset.focusQ = '0.2';
  book.append(rays, page, btn);
  const kids = s.add({ name: 's1-kids', plane: 3, x: 33, y: 97, h: '64svh', children: [book], idle: 'breathe', dur: 3.4, phone: { x: 50, y: 95, h: 'min(48svh, 104vw)' } });
  s.kids = kids;

  s.add({ name: 's1-fg-plant', plane: 4, x: 0, ax: 0.2, y: 105, h: '42svh', idle: 'sway', dur: 3.6, phone: { x: -4, h: '26svh' } });
  s.add({ name: 's1-fg-books', plane: 4, x: 100, ax: 0.8, y: 105, h: '30svh', phone: { x: 104, h: '17svh' } });

  const pl = plate([0, 1], 'ch-0');
  s.plate = s.add({ name: 'plate-read', src: null, plane: 5, x: 76, y: 16, ax: 0.5, ay: 0, w: 'clamp(300px, 30vw, 440px)', children: [pl], phone: { x: 50, y: 10.5, w: 'calc(100vw - 28px)' } });

  // Scroll hint (D's text) on the small Kling note; fades out after the first 80 px of scroll
  const hint = paper(h('p', 'hint'), 'label', '5% 5% 22% 22%', '6px 8px 14px 14px');
  txt(hint, 'story.scroll');
  s.hint = s.add({ name: 'hint', src: null, plane: 5, x: 50, y: 95.5, children: [hint], phone: { y: 97 } });

  // I1 · the book: hover / focus lights the pages; click flips the loose page, brightens the orbs and lets the
  // snitch out if it is still inside
  let flipping = false;
  const light = (on) => book.classList.toggle('is-lit', on);
  btn.addEventListener('pointerenter', () => light(true));
  btn.addEventListener('pointerleave', () => light(false));
  btn.addEventListener('focus', () => light(true));
  btn.addEventListener('blur', () => light(false));
  btn.addEventListener('click', () => {
    if (flipping) return;
    flipping = true;
    book.classList.remove('is-flip'); void book.offsetWidth; book.classList.add('is-flip');
    s.clip.classList.add('is-bright');
    setTimeout(() => s.clip.classList.remove('is-bright'), 1000);
    setTimeout(() => { book.classList.remove('is-flip'); flipping = false; }, 2200);
    if (s.flight === null) s.flight = performance.now();
  });

  s.flight = null; // time the visitor sent the snitch out (I1), or null
  s.measure = ({ vw, vh }) => {
    // the book's centre in stage fractions, from the kids layer box (no transforms: layout values only)
    const el = kids.el, g = { ...kids.def, ...(isPhone() ? kids.def.phone : {}) };
    const w = el.offsetWidth, hh = el.offsetHeight;
    const left = (g.x / 100) * vw - 0.5 * w, top = (g.y / 100) * vh - hh;
    s.book = [(left + 0.66 * w) / vw, (top + 0.6 * hh) / vh];
  };
  s.update = ({ q, now, pointer, still }) => {
    pl.children[0].classList.toggle('is-on', still ? true : q < 0.5);
    pl.children[1].classList.toggle('is-on', still ? true : q >= 0.5);
    pl.classList.toggle('is-stacked', !!still);
    s.hint.eo = still ? 1 : 1 - clamp(window.scrollY / 80);
    // book glow from q 0.35 (the light is about to come out)
    book.classList.toggle('is-glow', q > 0.35 && q < 0.75);
    // I2 · orbs bob up and brighten under the pointer
    s.orbs.forEach((L) => {
      const n = L.hidden ? 0 : near(L.el, pointer, 70);
      L.hot = lerp(L.hot || 0, n ? 1 : 0, 0.18);
      L.ey = -6 * L.hot;
      L.inner.classList.toggle('is-hot', L.hot > 0.5);
    });
    // the snitch rises out of the book at q 0.45 and flies up and away to the right
    if (q < 0.2) s.flight = null;
    let f = range(q, 0.45, 0.95);
    if (s.flight !== null) f = Math.max(f, clamp((now - s.flight) / 2600));
    if (f <= 0 || f >= 1 || still) { snitch.want(s, null); return; }
    const [bx, by] = s.book || [0.42, 0.7];
    // it flies out over the top of the plate (desktop) or out to the right under it (phone, where the plate
    // spans the width), so it never parks on the text
    const P = isPhone() ? [[bx, by - 0.04], [bx + 0.14, by - 0.3], [0.86, 0.44], [1.16, 0.38]]
      : [[bx, by - 0.04], [bx + 0.04, by - 0.52], [0.5, -0.02], [1.12, -0.14]];
    const [x, y] = bpath(P, EASE.inOut(f));
    snitch.want(s, { x, y, s: lerp(0.35, 1, range(f, 0, 0.18)), o: range(f, 0, 0.12) });
  };
  return s;
}

// ═══════════════════════════ S2 · Memories ═══════════════════════════
const WIN = [0.1792, 0.2708, 0.6392, 0.5897]; // s2-box window (measure.json)
function memoryBox(i, m) {
  const k = `story.memories.${i}`;
  const box = h('div', 'mbox');
  const win = h('div', 'mbox__win', { id: `memory-${i}` });
  const photo = art(`media/f/x/memory-${m.k}.webp`, 'mbox__photo');
  photo.dataset.i18nAttr = `alt:${k}.label`; photo.alt = t(`${k}.label`, 'en');
  photo.removeAttribute('aria-hidden');
  win.append(photo);
  const doors = h('div', 'mbox__doors');
  doors.append(art('s2-door-a', 'door door--a'), art('s2-door-b', 'door door--b'));
  const frame = art('s2-box', 'mbox__frame');
  const label = paper(h('p', 'mbox__label', { id: `memory-label-${i}` }), 'label', '5% 5% 22% 22%', '6px 8px 14px 14px');
  label.append(txt(h('span'), `${k}.label`), document.createTextNode(' · '), txt(h('span'), `${k}.age`));
  const btn = h('button', 'mbox__btn hit', { type: 'button', 'aria-expanded': 'false', 'aria-controls': win.id, 'aria-labelledby': label.id });
  [win, doors].forEach((el) => {
    el.style.left = `${WIN[0] * 100}%`; el.style.top = `${WIN[1] * 100}%`;
    el.style.width = `${WIN[2] * 100}%`; el.style.height = `${WIN[3] * 100}%`;
  });
  box.append(win, frame, doors, btn, label);
  return { box, btn, label, state: 0 };
}

function sceneMemories(E, snitch) {
  const s = shell(E, { id: 'memories', life: 260, tear: 'tear-skyblue', label: 'ch-2' });
  s.add({ name: 's2-sky', plane: 0, cover: true, y: 46, hgt: 150 });
  s.add({ name: 's2-hills', plane: 1, x: 50, y: 66, w: '124vw', phone: { y: 50, w: '230vw' } });
  s.add({ name: 's2-trees', plane: 2, x: 7, y: 90, h: '66svh', phone: { x: -14, y: 62, h: '36svh' } });
  s.add({ name: 's2-trees', plane: 2, x: 93, y: 90, h: '62svh', flip: true, phone: { x: 114, y: 62, h: '34svh' } });
  s.add({ name: 's2-wall', plane: 3, x: 50, y: 98, w: '108vw', phone: { y: 101, w: 'auto', h: '70svh' } });

  const POS = [[20, 74], [40, 74], [60, 74], [80, 74]];
  const PHONE = [[27, 54], [73, 54], [27, 85], [73, 85]];
  s.boxes = t('story.memories', 'en').map((m, i) => {
    const b = memoryBox(i, m);
    b.L = s.add({
      name: `mbox-${i}`, src: null, plane: 3, x: POS[i][0], y: POS[i][1], h: '36svh', w: `${(36 * 413) / 624}svh`, children: [b.box],
      phone: { x: PHONE[i][0], y: PHONE[i][1], h: '21svh', w: `min(${(21 * 413) / 624}svh, 38vw)` },
    });
    b.btn.dataset.focusQ = String(0.17 + i * 0.15);
    return b;
  });
  s.add({ name: 's2-fg-leaves', plane: 4, x: 50, y: 113, w: '124vw', idle: 'sway', dur: 5, phone: { y: 108, w: '200vw' } });
  const pl = plate([2], 'ch-2');
  s.add({ name: 'plate-memories', src: null, plane: 5, x: 7, ax: 0, y: 14, ay: 0, w: 'clamp(300px, 34vw, 480px)', children: [pl], phone: { x: 50, ax: 0.5, y: 10.5, w: 'calc(100vw - 28px)' } });

  // I3 · memory boxes: closed -> doors open; open -> the photo lifts forward; lifted -> it settles back.
  // The doors also open by themselves, one by one, as the story reaches each box.
  const open = (b) => { if (b.state) return; b.state = 1; b.box.classList.add('is-open'); b.btn.setAttribute('aria-expanded', 'true'); };
  s.boxes.forEach((b) => {
    b.btn.addEventListener('click', () => {
      if (!b.state) open(b);
      else { b.state = b.state === 1 ? 2 : 1; b.box.classList.toggle('is-lifted', b.state === 2); }
    });
    b.btn.addEventListener('pointerenter', () => b.box.classList.add('is-hover'));
    b.btn.addEventListener('pointerleave', () => b.box.classList.remove('is-hover'));
  });
  const BEATS = [0.15, 0.3, 0.45, 0.6];

  s.measure = ({ vw, vh }) => {
    s.tops = s.boxes.map((b) => {
      const g = { ...b.L.def, ...(isPhone() ? b.L.def.phone : {}) };
      const w = b.L.el.offsetWidth, hh = b.L.el.offsetHeight;
      return [(g.x / 100) * vw / vw, ((g.y / 100) * vh - hh * 1.02) / vh];
    });
  };
  s.update = ({ q, dp, vh, still }) => {
    tearMotion(s, dp, vh);
    s.boxes.forEach((b, i) => { if (still || q >= BEATS[i]) open(b); });
    if (still || dp < -1) { snitch.want(s, null); return; }
    // the snitch comes back from the top right and visits each box as its doors open
    const T = s.tops || [[0.2, 0.4], [0.4, 0.4], [0.6, 0.4], [0.8, 0.4]];
    const keys = [[0.02, 1.12, -0.1]];
    // it settles on the roof of each box (below the plate, above the label of the box over it on phone)
    const dy = isPhone() ? 0.035 : 0.06;
    T.forEach(([x, y], i) => { keys.push([BEATS[i] - 0.02, x, y + dy], [BEATS[i] + 0.08, x, y + dy]); });
    keys.push([0.92, -0.14, 0.05]);
    if (q <= 0.02 || q >= 0.92) { snitch.want(s, null); return; }
    const [x, y, fly] = hop(keys, q, 0.08);
    snitch.want(s, { x, y, s: 1, o: 1, fly });
  };
  return s;
}

// ═══════════════════════════ S3 · What will I study? ═══════════════════════════
// The string is mirrored so the boy's three pegs hang on the left and the girl's two on the right.
// Peg centres x and the pennant top y (fractions of the string box), from the s3-string alpha.
const PEGS = [[0.118, 0.425], [0.247, 0.535], [0.3815, 0.618], [0.611, 0.629], [0.8545, 0.464]];
const COLOURS = ['navy', 'blue', 'amber', 'pink', 'yellow'];
const TILT = [-2, 1.5, -1, 2, -1.5];
// Text patches (x, y, w, h) per file, measure.json
const PEN_PATCH = { navy: [0.2567, 0.3015, 0.5134, 0.318], blue: [0.2462, 0.3076, 0.5192, 0.3186], amber: [0.2471, 0.3031, 0.5171, 0.3216], pink: [0.2649, 0.307, 0.5075, 0.318], yellow: [0.2548, 0.305, 0.5133, 0.3216] };
const PEN_SIZE = { navy: [261, 544], blue: [260, 543], amber: [263, 541], pink: [268, 544], yellow: [263, 541] };
const TAG_PATCH = { navy: [0.2226, 0.0756, 0.5661, 0.6977], blue: [0.2316, 0.1538, 0.5253, 0.6978], amber: [0.2208, 0.0756, 0.5677, 0.7035], pink: [0.2212, 0.0647, 0.5241, 0.7588], yellow: [0.1683, 0.0116, 0.6296, 0.711] };
const TAG_SIZE = { navy: [900, 157], blue: [900, 169], amber: [900, 157], pink: [900, 160], yellow: [900, 165] };

function slices(patch, size) {
  const [x, y, w, hh] = patch, [W, H] = size;
  const top = y, right = 1 - x - w, bottom = 1 - y - hh, left = x;
  return {
    slice: `${(top * 100).toFixed(2)}% ${(right * 100).toFixed(2)}% ${(bottom * 100).toFixed(2)}% ${(left * 100).toFixed(2)}%`,
    // border widths as multiples of the element width (the art keeps its proportions at that width)
    bw: [top * H / W, right, bottom * H / W, left], minH: hh * H / W,
  };
}

function schoolLink(kind, who, i, idx) {
  const col = COLOURS[idx];
  const key = `story.thoughts.${who}.${i}`;
  const a = h('a', `${kind} ${kind}--${col} hit`, { href: `${IBSU}${SCHOOL_PAGES[who][i]}`, 'data-i18n-name': key, 'aria-label': plain(t(key, 'en')) });
  const roll = h('span', `${kind}__roll`);
  const body = h('span', `${kind}__body`);
  const lit = h('span', `${kind}__lit`, { 'aria-hidden': 'true' });
  const name = txt(h('span', `${kind}__name`), key);
  const S = kind === 'pen' ? slices(PEN_PATCH[col], PEN_SIZE[col]) : slices(TAG_PATCH[col], TAG_SIZE[col]);
  const file = kind === 'pen' ? `s3-pennant-${col}` : `s3-tag-${col}`;
  const unit = kind === 'pen' ? 'var(--pw)' : 'var(--tw)';
  const bw = S.bw.map((v) => `calc(${unit} * ${v.toFixed(4)})`).join(' ');
  [body, lit].forEach((el, k) => paper(el, k ? `${file}-lit` : file, S.slice, bw));
  lit.dataset.lazyBi = lit.dataset.bi; delete lit.dataset.bi; // the lit art loads on first hover / focus
  name.style.minHeight = `calc(${unit} * ${S.minH.toFixed(4)})`;
  body.append(name);
  roll.append(body, lit);
  a.append(roll);
  a.style.setProperty('--tilt', `${TILT[idx]}deg`);
  a.dataset.who = who;
  return a;
}

function sceneStudy(E, snitch) {
  const s = shell(E, { id: 'study', life: 200, tear: 'tear-navy', label: 'study-q' });
  s.add({ name: 's3-sky', plane: 0, cover: true, y: 50, hgt: 150 });
  s.add({ name: 's3-campus', plane: 1, x: 50, y: 88, w: '60vw', phone: { y: 84, w: '150vw' } });
  const CLOUDS = [['s3-cloud-white-a', 11, 57, '21svh'], ['s3-cloud-cream-b', 50, 62, '18svh'], ['s3-cloud-white-b', 88, 56, '20svh'], ['s3-cloud-cream-a', 31, 47, '14svh'], ['s3-cloud-small', 69, 45, '8svh']];
  const PHONE_CLOUDS = [[10, 70, '14svh'], [50, 74, '12svh'], [88, 69, '13svh'], null, null];
  s.clouds = CLOUDS.map(([n, x, y, w], i) => s.add({
    name: n, plane: 2, x, y, w, ay: 0.5, idle: 'drift', dur: 14 + i * 1.7, noHinge: true,
    phone: PHONE_CLOUDS[i] ? { x: PHONE_CLOUDS[i][0], y: PHONE_CLOUDS[i][1], w: PHONE_CLOUDS[i][2] } : { hide: true },
  }));
  // a small flock of paper birds in a V, crossing once
  const V = [[0, 0], [-1, -0.6], [-1, 0.6], [-2, -1.2], [-2, 1.2]];
  s.birds = V.map((_, i) => s.add({ name: `s3-bird-${[1, 3, 5, 6, 8][i]}`, plane: 2, x: 0, y: 0, ax: 0.5, ay: 0.5, w: '5.4svh', idle: 'flap', dur: 0.52, noHinge: true, phone: { w: '4.4svh' } }));

  s.add({ name: 's3-boy', plane: 3, x: 29, y: 108, h: '50svh', idle: 'breathe', dur: 3.4, phone: { x: 27, y: 106, h: '30svh' } });
  s.add({ name: 's3-girl', plane: 3, x: 75, y: 108, h: '45svh', idle: 'breathe', dur: 3.9, phone: { x: 73, y: 106, h: '27svh' } });
  // thought dots rising from each head towards that child's schools
  const DOTS = [['s3-dot-4', 31.5, 60, 1.5, 'boy'], ['s3-dot-2', 30, 54, 2.1, 'boy'], ['s3-dot-1', 27.5, 47.5, 2.8, 'boy'],
    ['s3-dot-4', 73, 63, 1.5, 'girl'], ['s3-dot-3', 74.5, 57, 2.1, 'girl'], ['s3-dot-1', 73, 50.5, 2.8, 'girl']];
  const PHONE_DOTS = [[31, 74, 1.1], [28, 70.5, 1.5], [25, 67, 2], [71, 76, 1.1], [74, 72.5, 1.5], [72, 69, 2]];
  s.dots = DOTS.map(([n, x, y, d, who], i) => {
    const L = s.add({ name: n, plane: 3, x, y, h: `${d}svh`, ay: 0.5, phone: { x: PHONE_DOTS[i][0], y: PHONE_DOTS[i][1], h: `${PHONE_DOTS[i][2]}svh` } });
    L.who = who; L.n = i % 3;
    return L;
  });

  // Desktop: five pennants on the string (links). Narrow screens: five paper tags stacked under the label.
  const order = [['boy', 0], ['boy', 1], ['boy', 2], ['girl', 0], ['girl', 1]];
  const pennants = order.map(([who, i], idx) => {
    const a = schoolLink('pen', who, i, idx);
    a.style.left = `${PEGS[idx][0] * 100}%`; a.style.top = `${PEGS[idx][1] * 100}%`;
    a.style.setProperty('--i', String(idx));
    return a;
  });
  const string = s.add({ name: 's3-string', plane: 3, x: 50, y: 12.5, ay: 0, w: '110vw', h: '11.37vw', flip: true, cls: 'string', children: pennants, phone: { hide: true } });
  const list = h('ul', 'tags');
  order.forEach(([who, i], idx) => {
    const li = h('li', `tags__item tags__item--${who}`);
    li.append(schoolLink('tag', who, i, idx));
    li.style.setProperty('--i', String(idx));
    list.append(li);
  });
  s.tags = s.add({ name: 'tags', src: null, plane: 3, x: 50, y: 22, ay: 0, w: 'min(560px, calc(100vw - 40px))', cls: 'tags-layer', children: [list], phone: { y: 19.5, w: 'min(342px, calc(100vw - 40px))' } });
  s.links = [...pennants, ...list.querySelectorAll('a')];
  s.links.forEach((a) => {
    a.dataset.focusQ = '0.5';
    const wake = () => {
      const lit = a.querySelector('[data-lazy-bi]');
      if (lit) { lit.dataset.bi = lit.dataset.lazyBi; delete lit.dataset.lazyBi; lit.style.borderImageSource = `url(${media(lit.dataset.bi)})`; }
      a.classList.remove('is-swing'); void a.offsetWidth; a.classList.add('is-swing');
      s.dots.forEach((L) => { if (L.who === a.dataset.who) { L.inner.classList.remove('is-pulse'); void L.inner.offsetWidth; L.inner.classList.add('is-pulse'); } });
    };
    a.addEventListener('pointerenter', wake);
    a.addEventListener('focus', wake);
  });

  s.add({ name: 's3-fg-grass', plane: 4, x: 50, y: 113, w: '124vw', idle: 'sway', dur: 4.6, phone: { w: '220vw' } });
  const ribbon = paper(h('h2', 'ribbon', { id: 'study-q' }), 's3-ribbon-torn', '2.24% 19.63% 21.89% 17.15%', '3px clamp(44px, 5vw, 72px) clamp(20px, 2.4vw, 30px) clamp(40px, 4.4vw, 64px)');
  txt(ribbon, 'story.thoughts.question');
  s.add({ name: 'ribbon', src: null, plane: 5, x: 50, y: 8.5, ay: 0, children: [ribbon], phone: { y: 9.5 } });

  let down = false;
  s.update = ({ q, dp, vh, vw, pointer, still }) => {
    tearMotion(s, dp, vh);
    // pennants and tags unroll from the top once the scene has nearly arrived (time-based, staggered)
    const want = still || dp > -0.25;
    if (want !== down && (want || dp < -0.7)) { down = want; s.section.classList.toggle('is-down', down); }
    // dots grow out of the heads, one after another
    s.dots.forEach((L) => { const e = still ? 1 : EASE.hinge(range(dp, -0.3 + L.n * 0.08, -0.05 + L.n * 0.08)); L.es = lerp(0.2, 1, e); L.eo = clamp(e * 3); });
    // I5 · clouds drift away from the pointer and ease back
    s.clouds.forEach((L) => {
      const n = L.hidden ? 0 : near(L.el, pointer, 160);
      const tx = n ? (-n.dx / n.d) * 20 * n.k : 0, ty = n ? (-n.dy / n.d) * 12 * n.k : 0;
      L.ex = lerp(L.ex, tx, 0.08); L.ey = lerp(L.ey, ty, 0.08);
    });
    // birds cross the top third once
    const b = range(q, 0.3, 0.9);
    s.birds.forEach((L, i) => {
      const [dx, dy] = V[i];
      L.ex = (lerp(-0.12, 1.12, b) * vw) + dx * 0.035 * vw;
      L.ey = (0.2 - b * 0.06) * vh + dy * 0.03 * vh - (isPhone() ? -0.03 * vh : 0);
      L.eo = still ? 0 : (b > 0 && b < 1 ? 1 : 0);
    });
    if (still || dp < -1) { snitch.want(s, null); return; }
    // the snitch loops once around the ribbon and the pennants, then goes on to the right
    if (q <= 0.04 || q >= 0.94) { snitch.want(s, null); return; }
    const u = range(q, 0.04, 0.94);
    const ang = Math.PI * (1.05 + u * 2.3);
    const cx = lerp(-0.1, 1.1, smooth(u)), rx = 0.2 * Math.sin(Math.PI * u);
    const x = cx + Math.cos(ang) * rx * 0.6;
    // (phone: the tags fill the top of the screen, so it loops low, over the kids)
    const y = (isPhone() ? 0.8 : 0.16) + Math.sin(ang) * (isPhone() ? 0.05 : 0.09) * Math.sin(Math.PI * u) + (1 - Math.sin(Math.PI * u)) * -0.08;
    snitch.want(s, { x, y, s: 1, o: 1, fly: 1 });
  };
  s.string = string;
  return s;
}

// ═══════════════════════════ S4 · The next chapter, and the ending ═══════════════════════════
const SCREEN = [0.3, 0.052, 0.357, 0.337]; // s4-desk screen (measure.json)
const KX = [0.2, 0.4, 0.7, 1, 1.4]; // phone camera pan per plane (Aurelia S4)
const SEAT = [0.273, 0.732]; // centres of the seated boy and girl across s4-seated (alpha mass)
const SWAP_MS = 220, SWAP_IN = 120 / 220; // sit-down swap: seated pair in (120 ms), then the walkers out (100 ms)
const SHOT = { d: [1440, 1700], p: [390, 1000] }; // site photos media/f/{d,p}/site-shot.webp, in CSS px of the page

function sceneLaptop(E, snitch, site) {
  const s = shell(E, { id: 'laptop', life: 440, dwell: 440, tear: 'tear-grey', label: 'ch-3' });
  const cam = h('div', 'cam');
  s.clip.prepend(cam);
  const add = (d) => s.add(d, cam);

  add({ name: 's4-wall', plane: 0, cover: true, y: 44, hgt: 150, ratio: 2.366, minw: '120vw', phone: { minw: '330vw', hgt: 120, y: 46 } });
  const logo = art('media/f/x/logo-gold.webp', 'flag-logo');
  add({ name: 's4-stairs', plane: 1, x: 47, y: 85, h: '54svh', children: [logo], phone: { x: 125, y: 80, h: '34svh' } });
  add({ name: 's4-plant-a', plane: 1, x: 27, y: 85, h: '27svh', phone: { x: 70, y: 80, h: '17svh' } });
  add({ name: 's4-plant-b', plane: 1, x: 68, y: 85, h: '25svh', phone: { x: 168, y: 80, h: '16svh' } });
  add({ name: 's4-bench-a', plane: 2, x: 21, y: 92, h: '17svh', phone: { x: 52, y: 90, h: '11svh' } });
  add({ name: 's4-bench-b', plane: 2, x: 47, y: 93, h: '14svh', phone: { x: 150, y: 91, h: '9svh' } });

  const desk = add({ name: 's4-desk', plane: 3, x: 77, y: 96, h: '44svh', phone: { x: 212, y: 93, h: '25svh' } });
  const seated = add({ name: 's4-seated', plane: 3, x: 64, y: 106, h: '40svh', phone: { x: 196, y: 104, h: '24svh' } });
  // walkers: two cut-paper frames each (a / b), swapped every step; the girl walks a little behind the boy
  const walker = (who) => {
    const b = art(`s4-${who}-b`, 'walk__b');
    const L = add({ name: `s4-${who}-a`, plane: 3, x: 0, y: 99, h: who === 'boy' ? '50svh' : '46svh', imgCls: 'walk__a', children: [b], cls: `walker walker--${who}`, phone: { h: who === 'boy' ? '30svh' : '27.5svh' } });
    L.b = b;
    return L;
  };
  const girl = walker('girl');
  const boy = walker('boy');
  const fg = [
    add({ name: 's4-fg-plant-a', plane: 4, x: 2, y: 107, h: '38svh', idle: 'sway', dur: 4, phone: { x: 6, h: '22svh' } }),
    add({ name: 's4-fg-plant-b', plane: 4, x: 40, y: 109, h: '24svh', phone: { x: 120, h: '15svh' } }),
    add({ name: 's4-fg-plant-c', plane: 4, x: 99, y: 107, h: '28svh', idle: 'sway', dur: 4.4, phone: { x: 250, h: '17svh' } }),
  ];
  const pl = plate([3], 'ch-3');
  const plateL = s.add({ name: 'plate-laptop', src: null, plane: 5, x: 6, ax: 0, y: 14, ay: 0, w: 'clamp(300px, 32vw, 460px)', children: [pl], phone: { x: 50, ax: 0.5, y: 10.5, w: 'calc(100vw - 28px)' } });

  // The laptop screen: a real button over the Kling screen. The snitch lands on it and becomes the plain logo,
  // then a photo of the IBSU home page (the site, not drawn art) scrolls on it and comes back to its top.
  const screen = h('button', 'screen hit', { type: 'button', 'data-i18n-attr': 'aria-label:story.laptop', 'aria-label': t('story.laptop', 'en') });
  screen.dataset.focusQ = '0.5';
  const view = h('span', 'screen__view');
  const shot = art('site-shot', 'screen__shot');
  const slogo = art('media/f/x/logo-gold.webp', 'screen__logo');
  view.append(shot);
  screen.append(view, slogo);
  s.stage.append(screen);

  // The rip: two halves of the full-screen photo pull apart on Kling torn paper and show the live site. The photo
  // is the top of the home page at this screen size, placed exactly where the live site opens, so the halves and
  // the gap between them show the same page.
  const rip = h('div', 'rip', { 'aria-hidden': 'true' });
  const halves = ['a', 'b'].map((k) => {
    const half = h('div', `rip__half rip__half--${k}`);
    const clipEl = h('div', 'rip__clip');
    const rs = h('div', 'rip__screen');
    const rv = h('span', 'screen__view');
    const rshot = art('site-shot', 'screen__shot');
    rv.append(rshot); rs.append(rv); clipEl.append(rs);
    const edge = art('tear-cream', 'rip__edge');
    half.append(clipEl, edge);
    rip.append(half);
    return { half, rs, rshot, edge };
  });
  s.stage.append(rip);

  let R = null; // geometry, from measure()
  s.measure = ({ vw, vh }) => {
    const ph = isPhone();
    const g = { ...desk.def, ...(ph ? desk.def.phone : {}) };
    const w = desk.el.offsetWidth, hh = desk.el.offsetHeight;
    const left = (g.x / 100) * vw - 0.5 * w, top = (g.y / 100) * vh - hh;
    const sx = left + SCREEN[0] * w, sy = top + SCREEN[1] * hh, sw = SCREEN[2] * w, sh = SCREEN[3] * hh;
    const camEnd = ph ? 1.6 * vw : 0;
    const S = Math.max(vw / sw, vh / sh) * 1.04;
    R = { sx, sy, sw, sh, camEnd, S, vw, vh };
    Object.assign(screen.style, { left: `${sx}px`, top: `${sy}px`, width: `${sw}px`, height: `${sh}px` });
    cam.style.transformOrigin = `${sx + sw / 2 - camEnd}px ${sy + sh / 2}px`;
    // The site photo, in screen units: at the end of the push the screen is S times bigger, so a photo vw / S wide
    // whose top sits vh / S above the screen centre fills the view exactly as the live site does. At rest it is
    // scaled up (z0) about its top centre to fill the screen width.
    const [cw, ch] = SHOT[ph ? 'p' : 'd'];
    const colW = vw / S;
    R.col = { l: (sw - colW) / 2, t: (sh - vh / S) / 2 };
    R.z0 = sw / colW;
    R.scrollPct = (Math.max(0, Math.min(0.8 * vh, ch - vh)) / ch) * 100;
    const place = { left: `${(R.col.l / sw) * 100}%`, top: `${(R.col.t / sh) * 100}%`, width: `${(colW / sw) * 100}%` };
    [shot, ...halves.map((H) => H.rshot)].forEach((img) => Object.assign(img.style, place));
    halves.forEach((H) => Object.assign(H.rs.style, { left: `${vw / 2 - (sw * S) / 2}px`, top: `${vh / 2 - (sh * S) / 2}px`, width: `${sw * S}px`, height: `${sh * S}px` }));
    // where the two seated kids are in the room (stage px): the walk ends there
    const sg = { ...seated.def, ...(ph ? seated.def.phone : {}) };
    R.seat = SEAT.map((f) => (sg.x / 100) * vw + (f - 0.5) * seated.el.offsetWidth);
    // torn edges along the seam (desktop: vertical seam, phone: horizontal)
    halves.forEach((H, i) => {
      const len = ph ? vw * 1.3 : vh * 1.3, thick = len * (259 / 2560);
      Object.assign(H.edge.style, {
        width: `${len}px`, height: `${thick}px`,
        left: ph ? `${(vw - len) / 2}px` : `${vw / 2 - len / 2}px`,
        top: ph ? `${vh / 2 - thick / 2}px` : `${vh / 2 - thick / 2}px`,
        rotate: ph ? (i ? '0deg' : '180deg') : (i ? '-90deg' : '90deg'),
      });
      // the edge's paper body sits on its own half, the torn fibres reach past the seam
      H.edge.style.translate = ph ? `0 ${i ? thick * 0.3 : -thick * 0.3}px` : `${i ? thick * 0.3 : -thick * 0.3}px 0`;
    });
  };

  const BEAT = { walk: [0.02, 0.36], seat: 0.365, land: [0.3, 0.42], logo: [0.42, 0.46], shot: [0.47, 0.51], scroll: [0.51, 0.6, 0.69], push: [0.66, 0.86], rip: [0.87, 0.97] };
  s.beat = BEAT;
  let opened = false;
  let seatK = 0; // 0 = the walking pair, 1 = the seated pair (a short timed swap, never scrubbed by the scroll)
  s.update = ({ q, dp, vw, vh, dt, still }) => {
    tearMotion(s, dp, vh);
    if (!R) return;
    const ph = isPhone();
    // walk: the boy goes from the door to his chair; the girl follows a step behind and in the last part of the
    // walk goes round behind him to her own chair. Positions are scrubbed by the scroll; two frames swapped every
    // 46 px of each child's own path, plus the puppet bob (distance-driven, so they stop when the scroll stops).
    const wq = still ? 1 : range(q, ...BEAT.walk);
    const [bEnd, gEnd] = R.seat;
    const x0 = ph ? 0.1 * vw : -0.08 * vw, back = (ph ? 0.12 : 0.05) * vw;
    const bx = lerp(x0, bEnd, wq);
    const round = smooth(range(wq, 0.55, 1));
    const gx = bx - back * (1 - round) + (gEnd - bEnd) * round;
    // phone: the camera follows the pair (it starts once they reach the middle and frames the desk as they sit)
    let camX = 0;
    if (still) camX = R.camEnd;
    else if (ph) {
      const raw = (bx + gx) / 2 - lerp(0.5 * vw, (bEnd + gEnd) / 2 - R.camEnd, wq), k = 0.12 * vw;
      camX = clamp(raw <= -k ? 0 : raw >= k ? raw : (raw + k) ** 2 / (4 * k), 0, R.camEnd);
    }
    // they reach the chairs, then the standing pair turns into the seated pair in a quick timed swap that is never
    // a cross-fade: the seated pair comes in first, under the still opaque walkers (120 ms), and only then the
    // walkers drop (100 ms), so no frame shows both pairs half see-through. Scrolling back runs it in reverse.
    seatK = still ? 1 : clamp(seatK + ((q >= BEAT.seat ? 1 : -1) * (dt || 16)) / SWAP_MS);
    const seatIn = smooth(clamp(seatK / SWAP_IN)), walkOut = smooth(clamp((seatK - SWAP_IN) / (1 - SWAP_IN)));
    [[boy, bx, x0], [girl, gx, x0 - back]].forEach(([L, x, start]) => {
      const dist = Math.max(0, x - start);
      const phase = (dist / 46) * Math.PI;
      L.ex = x - camX * KX[3];
      L.ey = -Math.abs(Math.sin(phase)) * 7;
      L.er = Math.sin(phase) * 1.8;
      L.el.classList.toggle('is-b', Math.floor(dist / 46) % 2 === 1);
      L.eo = still ? 0 : 1 - walkOut;
    });
    seated.eo = still ? 1 : seatIn * (1 - range(q, 0.7, 0.8));
    // phone: the room pans with the camera; nearer planes pan more
    s.layers.forEach((L) => {
      if (L === boy || L === girl || L.plane === 5) return;
      L.ex = -camX * KX[L.plane];
    });
    plateL.eo = still ? 1 : 1 - range(q, 0.62, 0.68);
    // push into the screen: the room scales around the screen until the screen fills the view
    const e = still ? 0 : EASE.inOut(range(q, ...BEAT.push));
    const S = R.S ** e;
    const scx = R.sx + R.sw / 2 - R.camEnd, scy = R.sy + R.sh / 2;
    const dx = (vw / 2 - scx) * e, dy = (vh / 2 - scy) * e;
    cam.style.transform = e > 0 ? `translate3d(${dx.toFixed(1)}px,${dy.toFixed(1)}px,0) scale(${S.toFixed(4)})` : '';
    cam.classList.toggle('is-pushing', e > 0 && e < 1);
    fg.forEach((L) => { L.ey = e * 0.45 * vh; L.eo = 1 - e; });
    screen.style.transform = `translate3d(${(dx - camX).toFixed(1)}px,${dy.toFixed(1)}px,0) scale(${S.toFixed(4)})`;
    // logo on the screen (the landed snitch), then the site photo scrolls down a little and back to the top
    const lg = still ? 0 : range(q, ...BEAT.logo) * (1 - range(q, BEAT.shot[0], BEAT.shot[1]));
    slogo.style.opacity = lg.toFixed(3);
    const so = still ? 1 : range(q, ...BEAT.shot);
    view.style.opacity = so.toFixed(3);
    const [s0, s1, s2] = BEAT.scroll;
    const sc = still ? 0 : EASE.inOut(range(q, s0, s1)) - EASE.inOut(range(q, s1, s2));
    // as the screen grows the photo eases from filling the screen width to its exact place in the view
    const z = R.z0 ** (1 - e), ty = -R.col.t * (1 - e);
    const scroll = `scale(${z.toFixed(4)}) translate3d(0,${(-sc * R.scrollPct).toFixed(3)}%,0)`;
    shot.style.transform = `translate3d(0,${ty.toFixed(2)}px,0) ${scroll}`;
    // the rip
    const r = still ? 0 : range(q, ...BEAT.rip);
    const ripping = r > 0;
    s.section.classList.toggle('is-ripping', ripping);
    if (ripping) site.load();
    halves.forEach((H, i) => {
      H.rshot.style.transform = `translate3d(0,${(ty * R.S).toFixed(2)}px,0) ${scroll}`;
      const d = EASE.in(r) * 0.62 * (ph ? vh : vw) * (i ? 1 : -1);
      H.half.style.transform = ph ? `translate3d(0,${d.toFixed(1)}px,0)` : `translate3d(${d.toFixed(1)}px,0,0)`;
      H.edge.style.opacity = range(r, 0, 0.06).toFixed(3);
    });
    site.reveal(ripping);
    if (q > 0.3 && !still) site.load();
    const end = !still && q >= 0.985;
    if (end !== opened) { opened = end; site.open(end); }

    // the snitch: waits by the window during the walk, then dives onto the screen and folds into the logo
    if (still || dp < -1 || q >= BEAT.logo[1]) { snitch.want(s, null); return; }
    const scrX = (R.sx + R.sw / 2 - camX) / vw, scrY = (R.sy + R.sh / 2) / vh;
    let x, y, sc2 = 1, fold = 0, fly = 1;
    if (q < 0.04) { snitch.want(s, null); return; }
    const wait = ph ? [0.78, 0.4] : [0.62, 0.3]; // by the window, clear of the plate
    if (q < BEAT.land[0]) {
      const k = range(q, 0.04, 0.12);
      x = lerp(-0.12, wait[0], EASE.out(k)); y = lerp(0.08, wait[1], EASE.out(k)) + Math.sin(q * 60) * 0.008;
      fly = k < 1 ? 1 : 0.4;
    } else {
      const k = EASE.inOut(range(q, ...BEAT.land));
      [x, y] = bpath([wait, [wait[0] + 0.06, wait[1] - 0.18], [scrX, scrY - 0.18], [scrX, scrY]], k);
      sc2 = lerp(1, 0.9, k);
      fold = range(q, BEAT.logo[0] - 0.02, BEAT.logo[1]);
    }
    snitch.want(s, { x, y, s: sc2, o: 1 - range(q, BEAT.logo[0], BEAT.logo[1]), fold, fly, size: R.sw * 0.62 });
  };
  s.cam = cam;
  s.screen = screen;
  return s;
}

export function buildScenes(E, snitch, site) {
  return [sceneRead(E, snitch), sceneMemories(E, snitch), sceneStudy(E, snitch), sceneLaptop(E, snitch, site)];
}
