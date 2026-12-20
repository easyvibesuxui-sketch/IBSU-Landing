// The four steps of the owner's story, plus the ending inside the laptop (v2, AIL-203).
// v2 (Aurelia's spec design/v2/spec.md, AIL-213): one shared Kling background loop behind every step (main.js), and
// in front of it only the subjects: the children with the book, the four memory boxes, the children with the five
// navy school pennants, the walk to the laptop. Text sits straight on the paper, navy, no plates.
// Layer names are the Kling files in media/f/{d,p}/. Code only places, moves and swaps the art.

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

// 9-slice border-image of Kling paper (only the pennant / tag patches carry text in v2)
function paper(el, file, slice, widths) {
  el.dataset.bi = file;
  el.style.borderImageSlice = `${slice} fill`;
  el.style.borderWidth = widths;
  return el;
}

// The story line: Display style, straight on the paper, the same spot on every step. Several chapters share the
// spot and cross-fade in place (S1: chapter 01 -> 02).
function storyLine(chapters, id) {
  const box = h('div', 'line');
  chapters.forEach((c, k) => {
    const line = txt(h('h2', `line__text${k ? '' : ' is-on'}`), `story.chapters.${c}.line`);
    if (!k) line.id = id;
    box.append(line);
  });
  return box;
}

// ── Scene shell: tall section (scroll length), fixed stage, clipped layer box
function shell(E, { id, life, dwell, label }) {
  const section = h('section', `scene scene--${id}`, { id: `scene-${id}` });
  const stage = h('div', 'stage');
  const clip = h('div', 'clip');
  stage.append(clip);
  section.append(stage);
  const s = E.add({ id, life, dwell, section, stage, clip, layers: [] });
  s.add = (def, parent = clip) => { const L = layer(def); parent.append(L.el); s.layers.push(L); return L; };
  if (label) section.setAttribute('aria-labelledby', label);
  return s;
}

// ═══════════════════════════ S1 · The first page ═══════════════════════════
function sceneRead(E, snitch) {
  const s = shell(E, { id: 'read', life: 200, label: 'ch-0' });

  // The friends with the book, centred on the front ground; the light fan (s1-rays) and the loose page (s1-page)
  // sit on the book, the button over it
  const book = h('div', 'book');
  const rays = art('s1-rays', 'book__rays');
  const page = art('s1-page', 'book__page');
  const btn = h('button', 'book__btn hit', { type: 'button', 'data-i18n-attr': 'aria-label:story.book', 'aria-label': t('story.book', 'en') });
  btn.dataset.focusQ = '0.2';
  book.append(rays, page, btn);
  const kids = s.add({ name: 's1-kids', x: 50, y: 92, h: '64svh', children: [book], idle: 'breathe', dur: 3.4, phone: { y: 91, h: 'min(48svh, 104vw)' } });
  s.kids = kids;

  const line = storyLine([0, 1], 'ch-0');
  s.clip.append(line);

  // Scroll hint (D's text), Small style on the front ground; fades out after the first 80 px of scroll
  const hint = txt(h('p', 'hint'), 'story.scroll');
  s.clip.append(hint);

  // I1 · the book: hover / focus lights the pages; click flips the loose page and lets the snitch out if it is
  // still inside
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
  let hintO = -1;
  s.update = ({ q, now, still }) => {
    // the line swaps to chapter 02 in place at q 0.5 (300 ms cross-fade); reduced motion shows both lines
    line.children[0].classList.toggle('is-on', still ? true : q < 0.5);
    line.children[1].classList.toggle('is-on', still ? true : q >= 0.5);
    line.classList.toggle('is-stacked', !!still);
    const ho = still ? 1 : 1 - clamp(window.scrollY / 80);
    if (ho !== hintO) { hintO = ho; hint.style.opacity = ho >= 1 ? '' : ho.toFixed(3); hint.style.visibility = ho <= 0 ? 'hidden' : ''; }
    // book glow from q 0.35 (the light is about to come out)
    book.classList.toggle('is-glow', q > 0.35 && q < 0.75);
    // the snitch rises out of the book at q 0.45 and flies up and away to the right
    if (q < 0.2) s.flight = null;
    let f = range(q, 0.45, 0.95);
    if (s.flight !== null) f = Math.max(f, clamp((now - s.flight) / 2600));
    if (f <= 0 || f >= 1 || still) { snitch.want(s, null); return; }
    const [bx, by] = s.book || [0.5, 0.65];
    // it rises over the kids' heads and leaves to the top right, clear of the line at the top left
    const P = isPhone() ? [[bx, by - 0.04], [bx + 0.14, by - 0.3], [0.86, 0.36], [1.16, 0.3]]
      : [[bx, by - 0.04], [bx + 0.06, by - 0.5], [0.72, 0.02], [1.12, -0.12]];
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
  // caption: Small style, centred under the box, no label paper
  const label = h('p', 'mbox__label', { id: `memory-label-${i}` });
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
  const s = shell(E, { id: 'memories', life: 260, label: 'ch-2' });

  // four boxes in a row (about 190 x 280 px at 1440 x 900), bottom edge at 75 % of the height, so all four stand
  // on the hill band where it dips in the middle and on the right (the loop's hill crest is 55-71 %); phone: 2 x 2,
  // low enough that a four-line Georgian line still clears the top roofs at 360 x 640
  const POS = [[20, 75], [40, 75], [60, 75], [80, 75]];
  const PHONE = [[27, 58.5], [73, 58.5], [27, 88], [73, 88]];
  s.boxes = t('story.memories', 'en').map((m, i) => {
    const b = memoryBox(i, m);
    b.L = s.add({
      name: `mbox-${i}`, src: null, x: POS[i][0], y: POS[i][1], h: '31svh', w: `${(31 * 413) / 624}svh`, children: [b.box],
      phone: { x: PHONE[i][0], y: PHONE[i][1], h: '21svh', w: `min(${(21 * 413) / 624}svh, 38vw)` },
    });
    b.btn.dataset.focusQ = String(0.17 + i * 0.15);
    return b;
  });
  s.clip.append(storyLine([2], 'ch-2'));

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
      const hh = b.L.el.offsetHeight;
      return [g.x / 100, ((g.y / 100) * vh - hh * 1.02) / vh];
    });
  };
  s.update = ({ q, dp, still }) => {
    s.boxes.forEach((b, i) => { if (still || q >= BEATS[i]) open(b); });
    if (still || dp < 0) { snitch.want(s, null); return; }
    // the snitch comes back from the top right and visits each box as its doors open
    const T = s.tops || [[0.2, 0.4], [0.4, 0.4], [0.6, 0.4], [0.8, 0.4]];
    const keys = [[0.02, 1.12, -0.1]];
    // it settles on the roof of each box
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
const TILT = [-2, 1.5, -1, 2, -1.5];
// Text patch (x, y, w, h) and pixel size of the navy pennant and tag (measure.json): v2 uses the navy art five times
const PEN_PATCH = [0.2567, 0.3015, 0.5134, 0.318], PEN_SIZE = [261, 544];
const TAG_PATCH = [0.2226, 0.0756, 0.5661, 0.6977], TAG_SIZE = [900, 157];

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
  const key = `story.thoughts.${who}.${i}`;
  const a = h('a', `${kind} hit`, { href: `${IBSU}${SCHOOL_PAGES[who][i]}`, 'data-i18n-name': key, 'aria-label': plain(t(key, 'en')) });
  const roll = h('span', `${kind}__roll`);
  const body = h('span', `${kind}__body`);
  const lit = h('span', `${kind}__lit`, { 'aria-hidden': 'true' });
  const name = txt(h('span', `${kind}__name`), key);
  const S = kind === 'pen' ? slices(PEN_PATCH, PEN_SIZE) : slices(TAG_PATCH, TAG_SIZE);
  const file = kind === 'pen' ? 's3-pennant-navy' : 's3-tag-navy';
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
  const s = shell(E, { id: 'study', life: 200, label: 'study-q' });

  s.add({ name: 's3-boy', x: 29, y: 108, h: '50svh', idle: 'breathe', dur: 3.4, phone: { x: 27, y: 106, h: '30svh' } });
  s.add({ name: 's3-girl', x: 75, y: 108, h: '45svh', idle: 'breathe', dur: 3.9, phone: { x: 73, y: 106, h: '27svh' } });
  // thought dots rising from each head towards that child's schools
  const DOTS = [['s3-dot-4', 31.5, 60, 1.5, 'boy'], ['s3-dot-2', 30, 54, 2.1, 'boy'], ['s3-dot-1', 27.5, 47.5, 2.8, 'boy'],
    ['s3-dot-4', 73, 63, 1.5, 'girl'], ['s3-dot-3', 74.5, 57, 2.1, 'girl'], ['s3-dot-1', 73, 50.5, 2.8, 'girl']];
  const PHONE_DOTS = [[31, 74, 1.1], [28, 70.5, 1.5], [25, 67, 2], [71, 76, 1.1], [74, 72.5, 1.5], [72, 69, 2]];
  s.dots = DOTS.map(([n, x, y, d, who], i) => {
    const L = s.add({ name: n, x, y, h: `${d}svh`, ay: 0.5, phone: { x: PHONE_DOTS[i][0], y: PHONE_DOTS[i][1], h: `${PHONE_DOTS[i][2]}svh` } });
    L.who = who; L.n = i % 3;
    return L;
  });

  // Desktop: five navy pennants on the string (links). Narrow screens: five navy tags stacked under the label.
  const order = [['boy', 0], ['boy', 1], ['boy', 2], ['girl', 0], ['girl', 1]];
  const pennants = order.map(([who, i], idx) => {
    const a = schoolLink('pen', who, i, idx);
    a.style.left = `${PEGS[idx][0] * 100}%`; a.style.top = `${PEGS[idx][1] * 100}%`;
    a.style.setProperty('--i', String(idx));
    return a;
  });
  s.add({ name: 's3-string', x: 50, y: 12.5, ay: 0, w: '110vw', h: '11.37vw', flip: true, cls: 'string', children: pennants, phone: { hide: true } });
  const list = h('ul', 'tags');
  order.forEach(([who, i], idx) => {
    const li = h('li', `tags__item tags__item--${who}`);
    li.append(schoolLink('tag', who, i, idx));
    li.style.setProperty('--i', String(idx));
    list.append(li);
  });
  s.add({ name: 'tags', src: null, x: 50, y: 22, ay: 0, w: 'min(560px, calc(100vw - 40px))', cls: 'tags-layer', children: [list], phone: { y: '156px', w: 'min(350px, calc(100vw - 40px))' } });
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

  // "What will I study?": Display style, centred at the top, heads the five choices (an h2 label, not a button)
  const q = txt(h('h2', 'study-q', { id: 'study-q' }), 'story.thoughts.question');
  s.clip.append(q);

  let down = false;
  s.update = ({ q: sq, dp, still }) => {
    // pennants and tags unroll from the top once the step has nearly arrived (time-based, staggered)
    const want = still || dp > -0.25;
    if (want !== down && (want || dp < -0.7)) { down = want; s.section.classList.toggle('is-down', down); }
    // dots grow out of the heads, one after another
    s.dots.forEach((L) => { const e = still ? 1 : EASE.hinge(range(dp, -0.3 + L.n * 0.08, -0.05 + L.n * 0.08)); L.es = lerp(0.2, 1, e); L.eo = clamp(e * 3); });
    if (still || dp < 0) { snitch.want(s, null); return; }
    // the snitch loops once around the label and the pennants, then goes on to the right
    if (sq <= 0.04 || sq >= 0.94) { snitch.want(s, null); return; }
    const u = range(sq, 0.04, 0.94);
    const ang = Math.PI * (1.05 + u * 2.3);
    const cx = lerp(-0.1, 1.1, smooth(u)), rx = 0.2 * Math.sin(Math.PI * u);
    const x = cx + Math.cos(ang) * rx * 0.6;
    // (phone: the tags fill the top of the screen, so it loops low, over the kids)
    const y = (isPhone() ? 0.8 : 0.16) + Math.sin(ang) * (isPhone() ? 0.05 : 0.09) * Math.sin(Math.PI * u) + (1 - Math.sin(Math.PI * u)) * -0.08;
    snitch.want(s, { x, y, s: 1, o: 1, fly: 1 });
  };
  return s;
}

// ═══════════════════════════ S4 · The next chapter, and the ending ═══════════════════════════
const SCREEN = [0.3, 0.052, 0.357, 0.337]; // s4-desk screen (measure.json)
const SEAT = [0.273, 0.732]; // centres of the seated boy and girl across s4-seated (alpha mass)
const SWAP_MS = 220, SWAP_IN = 120 / 220; // sit-down swap: seated pair in (120 ms), then the walkers out (100 ms)
const SHOT = { d: [1440, 1700], p: [390, 1000] }; // site photos media/f/{d,p}/site-shot.webp, in CSS px of the page

function sceneLaptop(E, snitch, site, bg) {
  const s = shell(E, { id: 'laptop', life: 440, dwell: 440, label: 'ch-3' });
  const cam = h('div', 'cam');
  s.clip.prepend(cam);
  const add = (d) => s.add(d, cam);

  // The desk and laptop stand on the front ground at the right; on phones they are in frame from the start
  const desk = add({ name: 's4-desk', x: 77, y: 96, h: '44svh', phone: { x: 52, y: 93, h: '25svh' } });
  const seated = add({ name: 's4-seated', x: 64, y: 106, h: '40svh', phone: { x: 36, y: 104, h: '24svh' } });
  // walkers: two cut-paper frames each (a / b), swapped every step; the girl walks a little behind the boy
  const walker = (who) => {
    const b = art(`s4-${who}-b`, 'walk__b');
    const L = add({ name: `s4-${who}-a`, x: 0, y: 99, h: who === 'boy' ? '50svh' : '46svh', imgCls: 'walk__a', children: [b], cls: `walker walker--${who}`, phone: { h: who === 'boy' ? '30svh' : '27.5svh' } });
    L.b = b;
    return L;
  };
  const girl = walker('girl');
  const boy = walker('boy');
  const line = storyLine([3], 'ch-3');
  s.clip.append(line);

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

  let R = null; // geometry, from measure()
  s.measure = ({ vw, vh }) => {
    const ph = isPhone();
    const g = { ...desk.def, ...(ph ? desk.def.phone : {}) };
    const w = desk.el.offsetWidth, hh = desk.el.offsetHeight;
    const left = (g.x / 100) * vw - 0.5 * w, top = (g.y / 100) * vh - hh;
    const sx = left + SCREEN[0] * w, sy = top + SCREEN[1] * hh, sw = SCREEN[2] * w, sh = SCREEN[3] * hh;
    const S = Math.max(vw / sw, vh / sh) * 1.04;
    R = { sx, sy, sw, sh, S, vw, vh };
    Object.assign(screen.style, { left: `${sx}px`, top: `${sy}px`, width: `${sw}px`, height: `${sh}px` });
    cam.style.transformOrigin = `${sx + sw / 2}px ${sy + sh / 2}px`;
    // The site photo, in screen units: at the end of the push the screen is S times bigger, so a photo vw / S wide
    // whose top sits vh / S above the screen centre fills the view exactly as the live site does. At rest it is
    // scaled up (z0) about its top centre to fill the screen width.
    const [, ch] = SHOT[ph ? 'p' : 'd'];
    const colW = vw / S;
    R.col = { l: (sw - colW) / 2, t: (sh - vh / S) / 2 };
    R.z0 = sw / colW;
    R.scrollPct = (Math.max(0, Math.min(0.8 * vh, ch - vh)) / ch) * 100;
    Object.assign(shot.style, { left: `${(R.col.l / sw) * 100}%`, top: `${(R.col.t / sh) * 100}%`, width: `${(colW / sw) * 100}%` });
    // where the two seated kids are (stage px): the walk ends there
    const sg = { ...seated.def, ...(ph ? seated.def.phone : {}) };
    R.seat = SEAT.map((f) => (sg.x / 100) * vw + (f - 0.5) * seated.el.offsetWidth);
  };

  // push: the screen grows to fill the view; fill: it stays there while the background stops and fades and the
  // photo cross-fades to the live site (no torn-paper rip in v2)
  const BEAT = { walk: [0.02, 0.36], seat: 0.365, land: [0.3, 0.42], logo: [0.42, 0.46], shot: [0.47, 0.51], scroll: [0.51, 0.6, 0.69], push: [0.66, 0.86], bg: [0.84, 0.88], site: [0.92, 0.97] };
  s.beat = BEAT;
  let opened = false;
  let seatK = 0; // 0 = the walking pair, 1 = the seated pair (a short timed swap, never scrubbed by the scroll)
  s.update = ({ q, dp, vw, vh, dt, still }) => {
    if (!R) return;
    const ph = isPhone();
    // walk: the boy goes from the left edge to his chair; the girl follows a step behind and in the last part of
    // the walk goes round behind him to her own chair. Positions are scrubbed by the scroll; two frames swapped
    // every 46 px of each child's own path, plus the puppet bob (distance-driven, so they stop when the scroll stops).
    const wq = still ? 1 : range(q, ...BEAT.walk);
    const [bEnd, gEnd] = R.seat;
    const x0 = ph ? -0.16 * vw : -0.08 * vw, back = (ph ? 0.14 : 0.05) * vw;
    const bx = lerp(x0, bEnd, wq);
    const round = smooth(range(wq, 0.55, 1));
    const gx = bx - back * (1 - round) + (gEnd - bEnd) * round;
    // they reach the chairs, then the standing pair turns into the seated pair in a quick timed swap that is never
    // a cross-fade: the seated pair comes in first, under the still opaque walkers (120 ms), and only then the
    // walkers drop (100 ms), so no frame shows both pairs half see-through. Scrolling back runs it in reverse.
    seatK = still ? 1 : clamp(seatK + ((q >= BEAT.seat ? 1 : -1) * (dt || 16)) / SWAP_MS);
    const seatIn = smooth(clamp(seatK / SWAP_IN)), walkOut = smooth(clamp((seatK - SWAP_IN) / (1 - SWAP_IN)));
    [[boy, bx, x0], [girl, gx, x0 - back]].forEach(([L, x, start]) => {
      const dist = Math.max(0, x - start);
      const phase = (dist / 46) * Math.PI;
      L.ex = x;
      L.ey = -Math.abs(Math.sin(phase)) * 7;
      L.er = Math.sin(phase) * 1.8;
      L.el.classList.toggle('is-b', Math.floor(dist / 46) % 2 === 1);
      L.eo = still ? 0 : 1 - walkOut;
    });
    // the seated pair stays opaque through the push-in: the camera carries them out of frame (never half see-through)
    seated.eo = still ? 1 : seatIn;
    const lo = still ? 1 : 1 - range(q, 0.62, 0.68);
    line.style.opacity = lo >= 1 ? '' : lo.toFixed(3);
    line.style.visibility = lo <= 0 ? 'hidden' : '';
    // push into the screen: the desk scales around the screen until the screen fills the view (transform only)
    const e = still ? 0 : EASE.inOut(range(q, ...BEAT.push));
    const S = R.S ** e;
    const scx = R.sx + R.sw / 2, scy = R.sy + R.sh / 2;
    const dx = (vw / 2 - scx) * e, dy = (vh / 2 - scy) * e;
    cam.style.transform = e > 0 ? `translate3d(${dx.toFixed(1)}px,${dy.toFixed(1)}px,0) scale(${S.toFixed(4)})` : '';
    cam.classList.toggle('is-pushing', e > 0 && e < 1);
    screen.style.transform = `translate3d(${dx.toFixed(1)}px,${dy.toFixed(1)}px,0) scale(${S.toFixed(4)})`;
    // logo on the screen (the landed snitch), then the site photo scrolls down a little and back to the top
    const lg = still ? 0 : range(q, ...BEAT.logo) * (1 - range(q, BEAT.shot[0], BEAT.shot[1]));
    slogo.style.opacity = lg.toFixed(3);
    const so = still ? 1 : range(q, ...BEAT.shot);
    view.style.opacity = so.toFixed(3);
    const [s0, s1, s2] = BEAT.scroll;
    const sc = still ? 0 : EASE.inOut(range(q, s0, s1)) - EASE.inOut(range(q, s1, s2));
    // as the screen grows the photo eases from filling the screen width to its exact place in the view
    const z = R.z0 ** (1 - e), ty = -R.col.t * (1 - e);
    shot.style.transform = `translate3d(0,${ty.toFixed(2)}px,0) scale(${z.toFixed(4)}) translate3d(0,${(-sc * R.scrollPct).toFixed(3)}%,0)`;
    // the screen fills the view: the background loop stops and fades out, then the photo cross-fades to the site
    bg.end(still ? 0 : range(q, ...BEAT.bg));
    if (q > 0.3 && !still) site.load();
    site.reveal(still ? 0 : range(q, ...BEAT.site));
    // the site opens the moment its cross-fade ends, so there is no state where it shows but does not take the scroll
    const end = !still && q >= BEAT.site[1];
    if (end !== opened) { opened = end; site.open(end); }

    // the snitch: waits in the sky during the walk, then dives onto the screen and folds into the logo
    if (still || dp < 0 || q >= BEAT.logo[1]) { snitch.want(s, null); return; }
    const scrX = (R.sx + R.sw / 2) / vw, scrY = (R.sy + R.sh / 2) / vh;
    let x, y, sc2 = 1, fold = 0, fly = 1;
    if (q < 0.04) { snitch.want(s, null); return; }
    const wait = ph ? [0.78, 0.4] : [0.62, 0.3]; // in the sky, clear of the line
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

export function buildScenes(E, snitch, site, bg) {
  return [sceneRead(E, snitch), sceneMemories(E, snitch), sceneStudy(E, snitch), sceneLaptop(E, snitch, site, bg)];
}
