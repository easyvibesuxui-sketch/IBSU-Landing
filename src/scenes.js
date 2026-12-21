// The four steps of the owner's story, plus the ending inside the laptop (v2, AIL-203).
// v2 (Aurelia's spec design/v2/spec.md, AIL-213): one shared Kling background loop behind every step (main.js), and
// in front of it only the subjects: the children with the book, the four memory boxes, the children with the five
// school pennants, the walk to the laptop. Text sits straight on the paper, navy, no plates.
// v3 (AIL-221): one pastel per school on the pennants and tags, a twine string, and memory boxes that open on hover.
// v4 (AIL-228): step 3 becomes a paper-toy train of pennants on the twine, with paper waves and snow.
// Layer names are the Kling files in media/f/{d,p}/. Code only places, moves and swaps the art.

import { h, art, layer, EASE, clamp, lerp, range, bpath, media, mode, phoneQuery, SAVE_DATA } from './engine.js';
import { t, plain, onLangChange } from './i18n.js';
import { TWINE } from './twine-y.js';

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
// v4 bird (extras spec motion.md section 2): a small Kling paper-toy bird flies once across the sky, right to left,
// behind the kids and the line, 1200 ms after load. Path: cubic Bézier in stage fractions, constant speed along its
// length. Beat (Mondo on AIL-231): up / down at 12 fps for two beats, then a bound on the closed-wing pose.
const BIRD = {
  d: { P: [[1.06, 0.4], [0.74, 0.3], [0.37, 0.31], [-0.07, 0.4]], ms: 1700, rise: 3, anchor: [0.3341, 0.5635] },
  p: { P: [[1.14, 0.36], [0.72, 0.27], [0.3, 0.27], [-0.14, 0.33]], ms: 1400, rise: 2, anchor: [0.3341, 0.5601] },
};
const FLAP = 1000 / 12, BOUND = 300;
const birdPose = (ms) => {
  const c = ms % (4 * FLAP + BOUND);
  return c < 4 * FLAP ? (Math.floor(c / FLAP) % 2 ? 'down' : 'up') : 'fold';
};

function sceneRead(E, snitch) {
  const s = shell(E, { id: 'read', life: 200, label: 'ch-0' });

  // the bird sits behind the kids (added first) and the line; it never covers text or a face. Reduced motion,
  // Save-Data: no bird at all (no download)
  const bird = EXTRAS ? s.add({
    name: 's1-bird-up', x: 0, y: 0, w: '88px', ax: BIRD.d.anchor[0], ay: BIRD.d.anchor[1], cls: 'bird', imgCls: 'bird__pose bird__pose--up',
    children: ['down', 'fold'].map((p) => art(`s1-bird-${p}`, `bird__pose bird__pose--${p}`)),
    phone: { w: '56px', ay: BIRD.p.anchor[1] },
  }) : null;
  if (bird) bird.eo = 0;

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
  // bird: 'wait' until it may start, 'fly', then 'done' for the rest of this page load (an in-memory flag: a reload
  // flies it again, a scroll back does not)
  let birdState = bird ? 'wait' : 'done', birdAt = 0, birdT0 = 0, lut = null;
  if (bird) {
    const arm = () => { birdAt = performance.now() + 1200; };
    if (document.readyState === 'complete') arm(); else addEventListener('load', arm, { once: true });
    E.onFrame(({ now }) => {
      if (birdState !== 'wait' || !birdAt || now < birdAt) return;
      // the reader has left step 1 (or the page was restored further down): no bird for this page load
      if (s.dp >= 0.3) { birdState = 'done'; return; }
      // step 1 fully on screen, the tab visible, the snitch still in the book
      if (s.op >= 0.99 && !document.hidden && s.flight === null && s.q < 0.45) { birdState = 'fly'; birdT0 = now; }
    });
  }
  // the bird's path as an arc-length table in stage px, so it flies at constant speed
  const birdLut = (vw, vh) => {
    const P = BIRD[isPhone() ? 'p' : 'd'].P, N = 160, pts = [], cum = [0];
    for (let i = 0; i <= N; i++) {
      const [x, y] = bpath(P, i / N);
      pts.push([x * vw, y * vh]);
      if (i) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    }
    return { pts, cum, L: cum[N] };
  };
  s.measure = ({ vw, vh }) => {
    // the book's centre in stage fractions, from the kids layer box (no transforms: layout values only)
    const el = kids.el, g = { ...kids.def, ...(isPhone() ? kids.def.phone : {}) };
    const w = el.offsetWidth, hh = el.offsetHeight;
    const left = (g.x / 100) * vw - 0.5 * w, top = (g.y / 100) * vh - hh;
    s.book = [(left + 0.66 * w) / vw, (top + 0.6 * hh) / vh];
    if (bird) {
      lut = birdLut(vw, vh);
      const [ax, ay] = BIRD[isPhone() ? 'p' : 'd'].anchor;
      bird.el.style.transformOrigin = `${ax * 100}% ${ay * 100}%`; // it turns about its body
    }
  };
  const flyBird = (now) => {
    const B = BIRD[isPhone() ? 'p' : 'd'];
    const ms = now - birdT0;
    if (birdState !== 'fly' || !lut || ms >= B.ms) {
      if (birdState === 'fly' && ms >= B.ms) birdState = 'done';
      bird.eo = 0;
      return;
    }
    // linear along the arc length (the owl in the owner's video flies at a constant speed)
    const d = (ms / B.ms) * lut.L, { pts, cum } = lut;
    let i = 1;
    while (i < cum.length - 1 && cum[i] < d) i++;
    const f = (d - cum[i - 1]) / (cum[i] - cum[i - 1] || 1);
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    const pose = birdPose(ms);
    if (bird.el.dataset.pose !== pose) bird.el.dataset.pose = pose;
    bird.ex = lerp(x0, x1, f);
    bird.ey = lerp(y0, y1, f) - (pose === 'down' ? B.rise : 0);
    // the nose follows the path (it flies left: climbing turns the nose up, clockwise), at most 8 deg
    bird.er = clamp((-Math.atan2(y1 - y0, x0 - x1) * 180) / Math.PI, -8, 8);
    bird.eo = 1;
  };
  let hintO = -1;
  s.update = ({ q, now, still }) => {
    if (bird) { if (still) bird.eo = 0; else flyBird(now); }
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
// v3 (AIL-221 spec sections 3 and 4): every box starts closed and opens while the visitor is with it. The window
// shows Kling art only: the closed still (poster), the open still (the memory photo behind the folded doors) and the
// two Kling clips, doors opening and the same frames reversed. The peach frame (s2-box) lies over them.
const WIN = [0.1792, 0.2708, 0.6392, 0.5897]; // s2-box window (measure.json)
const CLIP_S = 38 / 24; // length of the open / close clips (38 frames at 24 fps)
const HOVER_IN = 80, HOVER_OUT = 250; // ms the mouse rests on a box before it opens / stays out before it closes
const PEEK_S = 0.3; // the snitch peek: this much of the open clip, then back from the mirrored point
// Reduced motion, Save-Data and 2g get no clips at all: the stills cross-fade (200 ms)
const NO_CLIPS = matchMedia('(prefers-reduced-motion: reduce)').matches || SAVE_DATA;
// ... and none of the v4 extras (bird, boxes pop-in and first box opening)
const EXTRAS = !NO_CLIPS;

function memoryBox(i, m) {
  const k = `story.memories.${i}`;
  const box = h('div', 'mbox');
  const win = h('div', 'mbox__win', { id: `memory-${i}` });
  const shut = art(`s2-mem-${m.k}-closed`, 'mbox__still');
  // the open still is the memory photo: it keeps the photo's alt text
  const photo = art(`s2-mem-${m.k}-open`, 'mbox__still mbox__open');
  photo.dataset.i18nAttr = `alt:${k}.label`; photo.alt = t(`${k}.label`, 'en');
  win.append(shut, photo);
  const frame = art('s2-box', 'mbox__frame');
  // the caption sits inside the button, so the box and its caption are one hit area (Small style, no label paper)
  const label = h('span', 'mbox__label', { id: `memory-label-${i}` });
  label.append(txt(h('span'), `${k}.label`), document.createTextNode(' · '), txt(h('span'), `${k}.age`));
  const btn = h('button', 'mbox__btn hit', { type: 'button', 'aria-expanded': 'false', 'aria-controls': win.id });
  btn.append(label);
  Object.assign(win.style, { left: `${WIN[0] * 100}%`, top: `${WIN[1] * 100}%`, width: `${WIN[2] * 100}%`, height: `${WIN[3] * 100}%` });
  // the window and the frame hinge up together on arrival (v4 pop-in); the button and its caption never tilt
  const pic = h('div', 'mbox__art');
  pic.append(win, frame);
  box.append(pic, btn);
  const b = { box, btn, label, win, photo, pic };
  b.doors = doors(b, m.k);
  return b;
}

// The doors of one box. Clips exist only when allowed (NO_CLIPS) and once armed (step 2 about a screen away);
// until a clip can play, open / close is a 200 ms cross-fade between the stills.
function doors(b, key) {
  const D = CLIP_S;
  let open = false; // the asked-for state (aria-expanded)
  let clips = null; // { o: open clip, c: close clip }
  let active = null; // the clip on screen, or null (the stills are on screen)
  let stillOpen = false; // the open still is shown (cross-fade path)
  let token = 0; // bumped on every new motion, so a late frame callback of an old one does nothing
  let peekT = 0;
  let demoing = false; // the first box's one-time opening on arrival is running (v4)

  const video = (dir) => {
    const v = h('video', `mbox__clip mbox__clip--${dir}`, { muted: '', playsinline: '', preload: 'none', 'aria-hidden': 'true', disablepictureinpicture: '', disableremoteplayback: '' });
    v.muted = true; v.playsInline = true;
    b.win.append(v);
    return v;
  };
  const sources = () => {
    const set = isPhone() ? 'p' : 'd';
    Object.entries(clips).forEach(([k, v]) => {
      v.replaceChildren(...['webm', 'mp4'].map((ext) => h('source', '', { src: `media/f/${set}/s2-mem-${key}-${k === 'o' ? 'open' : 'close'}.${ext}`, type: `video/${ext}` })));
      v.preload = 'auto';
      v.load();
    });
  };
  const ready = (v) => v.readyState >= 3;
  const showStill = (on, fade) => {
    stillOpen = on;
    b.photo.classList.toggle('is-shown', on);
    b.photo.classList.toggle('is-instant', !fade);
  };
  const hideClip = (fade) => {
    if (!active) return;
    const v = active;
    active = null;
    v.pause();
    v.classList.toggle('is-instant', !fade);
    v.classList.remove('is-shown');
  };
  const dur = () => (clips && clips.o.duration > 0 ? clips.o.duration : D);
  // where the doors are now, in seconds of the open clip (0 shut, dur() wide open)
  const pos = () => {
    const d = dur();
    if (active === clips?.o) return active.ended ? d : active.currentTime;
    if (active === clips?.c) return d - (active.ended ? d : active.currentTime);
    return stillOpen ? d : 0;
  };
  const moving = () => !!active && !active.paused && !active.ended;
  // the 200 ms cross-fade between the stills (no clip, clip not ready yet, or play() refused)
  const fade = (on) => {
    token++;
    showStill(on, true);
    hideClip(true);
    if (clips) { clips.o.pause(); clips.c.pause(); }
  };
  // play `dir` ('o' or 'c') from the mirrored point of where the doors are now (t_close = D - t_open), so they
  // never jump; `shown` runs once the clip's first frame is on screen
  const run = (dir, from = pos(), shown = null) => {
    const v = clips?.[dir];
    if (!v || !ready(v)) { fade(dir === 'o'); return; }
    if (active === v && moving()) return; // already on its way
    const d = dur();
    const my = ++token;
    if (active && active !== v) active.pause(); // the old clip holds its frame until the new one has one
    v.currentTime = Math.min(dir === 'o' ? from : d - from, d - 0.001);
    const swap = () => {
      if (my !== token) return;
      const other = v === clips.o ? clips.c : clips.o;
      other.pause();
      // clip to clip is a cut on the new clip's first frame (it starts where the doors are), never a fade: a fade
      // would show the closed poster under the window for a frame (AIL-224 F1)
      other.classList.add('is-instant'); other.classList.remove('is-shown');
      v.classList.add('is-instant', 'is-shown');
      active = v;
      showStill(false, false); // the clip covers the window from now on (its last frame stays on screen)
      shown?.();
    };
    v.play().then(() => {
      if (my !== token) return;
      if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(swap); else swap();
    }).catch(() => { if (my === token) fade(dir === 'o'); });
  };

  const api = {
    get open() { return open; },
    arm() {
      if (clips || NO_CLIPS) return;
      clips = { o: video('open'), c: video('close') };
      sources();
    },
    // the phone / desktop set changed: reload the clips of the new set and show the right still meanwhile
    reset() {
      if (!clips) return;
      token++; clearTimeout(peekT);
      hideClip(false);
      showStill(open, false);
      sources();
    },
    set(on) {
      if (on === open) return;
      open = on;
      b.btn.setAttribute('aria-expanded', String(on));
      clearTimeout(peekT);
      demoing = false;
      run(on ? 'o' : 'c');
    },
    get ready() { return !!clips && ready(clips.o) && ready(clips.c); },
    // v4: the first box opens once by itself at real speed, holds open for `hold` s and closes (the same clip path
    // as a hover). Returns false when it cannot run (no clips ready, or the doors are not shut and still).
    demo(hold) {
      if (open || moving() || pos() > 0.01 || !api.ready) return false;
      demoing = true;
      run('o', 0, () => { peekT = setTimeout(() => { demoing = false; if (!open) run('c'); }, (dur() + hold) * 1000); });
      return true;
    },
    // the visitor took over a box: the opening stops and box 1 closes from where it is, unless the visitor keeps it
    // open (set(true) right after this cancels the close)
    stopDemo() {
      if (!demoing) return;
      demoing = false;
      clearTimeout(peekT);
      peekT = setTimeout(() => { if (!open) run('c'); }, 0);
    },
    // Snitch peek: the doors crack open (the first PEEK_S of the open clip) and shut from the mirrored point.
    // Returns false when it could not run now (no clip yet), so the caller may try again on a later frame.
    peek() {
      if (open || moving() || pos() > 0.01) return true; // already open or moving: nothing to show, count it as done
      if (!clips || !ready(clips.o) || !ready(clips.c)) return false;
      run('o', 0, () => { peekT = setTimeout(() => { if (!open) run('c'); }, PEEK_S * 1000); });
      return true;
    },
  };
  return api;
}

// Who keeps a box open: a resting mouse / pen, keyboard focus, or a pin (click, Enter / Space, touch tap).
// v4: the hit area is live while the box pops up; what the visitor asks for then is acted on once it stands (b.up).
function bindBox(b, onUser) {
  let hover = false, focus = false, pinned = false, tIn = 0, tOut = 0;
  const sync = () => { if (b.up) b.doors.set(pinned || hover || focus); };
  b.sync = sync;
  const mouse = (e) => e.pointerType === 'mouse' || e.pointerType === 'pen';
  b.btn.addEventListener('pointerenter', (e) => {
    if (!mouse(e)) return;
    clearTimeout(tOut);
    tIn = setTimeout(() => { hover = true; onUser(); sync(); }, HOVER_IN);
  });
  b.btn.addEventListener('pointerleave', (e) => {
    if (!mouse(e)) return;
    clearTimeout(tIn);
    tOut = setTimeout(() => { hover = false; sync(); }, HOVER_OUT);
  });
  // a mouse or touch press also focuses the button: only keyboard focus (focus-visible) opens the box
  b.btn.addEventListener('focus', () => { focus = b.btn.matches(':focus-visible'); if (focus) onUser(); sync(); });
  b.btn.addEventListener('blur', () => { focus = false; sync(); });
  // click, Enter / Space and a touch tap all arrive here: pin, or unpin on the second press
  b.btn.addEventListener('click', () => { pinned = !pinned; onUser(); sync(); });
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

  // I3 · memory boxes: closed on load, open while the visitor is with them (bindBox). Scrolling no longer opens them.
  let user = false; // the visitor has hovered, focused or pinned a box: the first box's opening never starts / stops
  s.boxes.forEach((b) => {
    b.up = !EXTRAS; // standing (reduced motion and Save-Data: from the start)
    bindBox(b, () => { user = true; s.boxes[0].doors.stopDemo(); });
  });
  const BEATS = [0.15, 0.3, 0.45, 0.6];
  // the clips start loading when step 2 is about one screen away (preload="none" until then)
  let armed = false;
  E.onFrame(() => { if (!armed && s.dp > -1.1) { armed = true; s.boxes.forEach((b) => b.doors.arm()); } });
  phoneQuery.addEventListener('change', () => s.boxes.forEach((b) => b.doors.reset()));
  // Snitch peek (owner may drop it later: delete this block and the peek() call below): as the snitch lands on a
  // roof, that box cracks its doors open and shuts them, once per box per page view, so a visitor learns they open
  const peeked = s.boxes.map(() => false);
  const peek = (q) => {
    if (NO_CLIPS) return;
    BEATS.forEach((beat, i) => {
      if (!peeked[i] && s.boxes[i].up && q >= beat - 0.02 && q < beat + 0.08) peeked[i] = s.boxes[i].doors.peek();
    });
  };

  // v4 pop-in (extras spec motion.md section 3): when step 2 has nearly landed the boxes stand up out of the hill one
  // by one like a pop-up book (time-based, not scrubbed: the reader stops here to hover them). Back up until step 2
  // is gone and they lie flat again for the next arrival. 400 ms after the last one stands, box 1 opens once by
  // itself, holds 2.5 s and closes; it counts as box 1's snitch peek.
  const POP = { ms: 560, gap: 150, fade: 140, cap: [300, 220], persp: { d: 900, p: 600 }, demo: 1410, wait: 2000, hold: 2.5 };
  let popT0 = null, demo = 'idle', demoAt = 0;
  if (EXTRAS) E.onFrame(({ now }) => {
    if (popT0 === null && s.dp >= -0.1) {
      popT0 = now;
      if (demo === 'idle') { demo = 'wait'; demoAt = now + POP.demo; peeked[0] = true; }
    } else if (popT0 !== null && s.dp < -0.95) {
      popT0 = null;
      if (demo === 'wait') { demo = 'idle'; peeked[0] = false; } // it never ran: it may on the next arrival
    }
    const persp = POP.persp[isPhone() ? 'p' : 'd'];
    s.boxes.forEach((b, i) => {
      const t = popT0 === null ? -1 : now - popT0 - i * POP.gap;
      const k = clamp(t / POP.ms);
      const tr = k >= 1 ? '' : `perspective(${persp}px) rotateX(${(-90 * (1 - EASE.hinge(k))).toFixed(2)}deg)`;
      const o = clamp(t / POP.fade), co = clamp((t - POP.cap[0]) / POP.cap[1]);
      const os = o >= 1 ? '' : o.toFixed(3), cs = co >= 1 ? '' : co.toFixed(3);
      if (tr !== b.lastTr) { b.lastTr = tr; b.pic.style.transform = tr; }
      if (os !== b.lastO) { b.lastO = os; b.pic.style.opacity = os; }
      if (cs !== b.lastC) { b.lastC = cs; b.label.style.opacity = cs; }
      const up = k >= 1;
      if (up !== b.up) { b.up = up; if (up) b.sync(); }
    });
    if (demo === 'wait' && now >= demoAt) {
      // only with the clips ready (it waits up to 2 s for them); the visitor always wins
      if (user) demo = 'done';
      else if (s.boxes[0].doors.ready) { demo = 'done'; if (!s.boxes[0].doors.demo(POP.hold)) peeked[0] = false; }
      else if (now >= demoAt + POP.wait) { demo = 'done'; peeked[0] = false; }
    }
  });

  s.measure = ({ vw, vh }) => {
    s.tops = s.boxes.map((b) => {
      const g = { ...b.L.def, ...(isPhone() ? b.L.def.phone : {}) };
      const hh = b.L.el.offsetHeight;
      return [g.x / 100, ((g.y / 100) * vh - hh * 1.02) / vh];
    });
  };
  s.update = ({ q, dp, still }) => {
    if (still || dp < 0) { snitch.want(s, null); return; }
    // the snitch comes back from the top right and settles on each roof in turn
    const T = s.tops || [[0.2, 0.4], [0.4, 0.4], [0.6, 0.4], [0.8, 0.4]];
    const keys = [[0.02, 1.12, -0.1]];
    // it settles on the roof of each box
    const dy = isPhone() ? 0.035 : 0.06;
    T.forEach(([x, y], i) => { keys.push([BEATS[i] - 0.02, x, y + dy], [BEATS[i] + 0.08, x, y + dy]); });
    keys.push([0.92, -0.14, 0.05]);
    if (q <= 0.02 || q >= 0.92) { snitch.want(s, null); return; }
    const [x, y, fly] = hop(keys, q, 0.08);
    snitch.want(s, { x, y, s: 1, o: 1, fly });
    peek(q);
  };
  return s;
}

// ═══════════════════════════ S3 · What will I study? ═══════════════════════════
// v4 (AIL-228 spec v4-train/spec/motion.md, Kling art AIL-245): a retro paper-toy train. Five pennants hang on wooden
// pegs and roll in along the twine from the right like coupled cars, stop dead and swing on their pegs; three paper
// wave sheets drift behind them and a few paper flakes fall between the waves. Narrow screens keep the column of tags
// (the v4 Kling tags, same canvas and label patch as v3), which roll in from the right. Every picture is a Kling file;
// code only places and moves them, renders the school names and draws the hit areas.

// Text patch (x, y, w, h) and pixel size of the phone tag (measure.json); the v4 tags keep the v3 canvas and patch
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

// One pastel per school, left to right on the twine (Business, Computer Science & Architecture, Law & State
// Governance, Medicine, Education): the same colour on the pennant and on the phone tag
const SCHOOL_COLOURS = ['rose', 'powder', 'butter', 'mint', 'lilac'];

// layers.json (AIL-245), file px of the desktop files: file size, pennant box [x, y, w, h] in the file, cream patch
// [x, y, w, h] as fractions of the pennant box, pivot = top centre of the band
const PEN = {
  rose: { file: [416, 698], box: [24, 24, 368, 650], patch: [0.2, 0.1517, 0.6, 0.3901], pivot: [208, 24.6] },
  powder: { file: [416, 647], box: [24, 24, 368, 599], patch: [0.1997, 0.1889, 0.6006, 0.4219], pivot: [208, 28.6] },
  butter: { file: [416, 676], box: [24, 24, 368, 628], patch: [0.2, 0.182, 0.5985, 0.4016], pivot: [208, 28.4] },
  mint: { file: [416, 691], box: [24, 24, 368, 643], patch: [0.1987, 0.2235, 0.601, 0.3767], pivot: [208, 26.5] },
  lilac: { file: [416, 648], box: [24, 24, 368, 600], patch: [0.2, 0.2107, 0.6, 0.4205], pivot: [208, 40.7] },
};
// Pegs: file width and body box [x, y, w, h]; on the pennants in the order a, b, c, a, b. The peg body is drawn 15 %
// of the pennant width wide (the style frame's ratio), its upper 42 % above the twine; the lower part grips the band
// (it covers the butter scroll's paper collar).
const PEG_FILE_W = 132;
const PEG = { a: [24, 24, 84, 305], b: [24, 24, 84, 333], c: [24, 24, 84, 339] };
const PEG_ORDER = ['a', 'b', 'c', 'a', 'b'];
const PEG_W = 0.15, PEG_ABOVE = 0.42;
const DROP = 6; // px: the band's top centre hangs this far below the twine's centre line (the swing pivot)
const PEN_X = [0.16, 0.33, 0.5, 0.67, 0.84]; // pennant centres, fractions of the width (motion.md 3)
const T3 = {
  roll: 1100, lag: 40, bump: 260, ready: 200, idleIn: 600, // ms (motion.md 5.1 to 5.4, 8)
  start: -0.15, reset: -0.9, fly: 0.9, // dp. Reset at -0.9, not the spec's -0.7: with the v4 paper sheet step 3 is
  // still on screen below -0.7, and at -0.9 the pennants are under the bottom edge, so the reset is never seen
  w: (2 * Math.PI) / 1.1, z: 0.17, G: 0.0299, pick: 0.35, max: 9, // the pendulum (5.2)
  tag: { ms: 700, gap: 90, bump: 220, push: 5 }, // phone tags (5.5)
};
const REST_MS = 1e7; // a train that "started" this long ago stands at rest with no swing left
// Idle sway per pennant (5.4): rest tilt deg, period s, phase s; amplitude 1.2 deg
const IDLE = [[-1, 4.2, 0], [0.5, 4.8, 0.9], [-0.5, 4.5, 1.7], [1, 5.1, 0.4], [-0.5, 4.4, 2.3]];
// Waves (6): crest line in % of the height (pennant mode, tag mode), arrival rise, dwell rise and train pan in px,
// pointer parallax [x, y] px, drift [px, period s, phase s]. low = the lowest crest as a fraction of the strip height.
const WAVES = [
  { n: 'far', crest: [76, 80], rise: 10, dwell: 12, pan: 8, ptr: [4, 2], drift: [10, 14, 0], low: 0.2991 },
  { n: 'mid', crest: [82, 85], rise: 20, dwell: 24, pan: 16, ptr: [8, 3], drift: [16, 11, 3.1], low: 0.3612 },
  { n: 'near', crest: [88, 90], rise: 34, dwell: 40, pan: 28, ptr: [14, 5], drift: [22, 9, 6.4], low: 0.3988 },
];
// Snow (7): flake sizes px per slot on desktop (3 small, 3 medium, 1 large); reduced motion: fixed spots (x %, y %),
// size px and rotation deg
const FLAKE_D = [[12, 14], [12, 14], [12, 14], [16, 18], [16, 18], [16, 18], [22, 22]];
const STILL_FLAKES = {
  pen: [[6, 30, 14, 12], [41, 60, 17, 24], [58, 66, 13, 6], [93, 34, 22, 30], [96, 58, 16, 18]],
  tag: [[12, 74, 12, 12], [55, 70, 16, 24], [90, 78, 14, 6]],
};
const penQuery = matchMedia('(min-width: 1100px) and (min-aspect-ratio: 6/5)'); // pennant mode, else tags
const finePointer = matchMedia('(pointer: fine)');
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const px = (v) => `${v.toFixed(2)}px`;
const rnd = (a, b) => a + Math.random() * (b - a);

// The swing after the roll-in (5.2): one damped pendulum driven by the group's acceleration, simulated at 600 Hz
// once per size, as in tools/pendulum.py. The acceleration comes from the train curve's exact derivatives.
function swingTrack(X0, vw) {
  const [x1, y1, x2, y2] = [0.3, 0.03, 0.38, 1]; // EASE.train
  const B = (p1, p2, s) => 3 * p1 * (1 - s) ** 2 * s + 3 * p2 * (1 - s) * s * s + s ** 3;
  const B1 = (p1, p2, s) => 3 * ((1 - s) ** 2 * p1 + 2 * (1 - s) * s * (p2 - p1) + s * s * (1 - p2));
  const B2 = (p1, p2, s) => 6 * ((1 - s) * (p2 - 2 * p1) + s * (1 - 2 * p2 + p1));
  const T = T3.roll / 1000, dt = 1 / 600, n = Math.ceil((T + 3.6) / dt);
  const G = (T3.G * 1440) / vw;
  const th = new Float32Array(n);
  let a = 0, o = 0, settle = 0;
  for (let i = 0; i < n; i++) {
    const t = i * dt;
    let acc = 0;
    if (t < T) {
      // curve parameter s for time t (bisection), then d2p/du2 = (y'' x' - y' x'') / x'^3
      let lo = 0, hi = 1;
      for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; if (B(x1, x2, m) < t / T) lo = m; else hi = m; }
      const s = (lo + hi) / 2, dx = B1(x1, x2, s), dy = B1(y1, y2, s);
      const d2 = (B2(y1, y2, s) * dx - dy * B2(x1, x2, s)) / dx ** 3;
      acc = (-X0 * d2) / (T * T); // x = X0 (1 - p): moving left, < 0 on the pick-up, > 0 while braking
    }
    const g = acc > 0 ? G : G * T3.pick;
    o += (-T3.w * T3.w * a - 2 * T3.z * T3.w * o + g * acc) * dt;
    a = clamp(a + o * dt, -T3.max, T3.max);
    th[i] = a;
    if (t > T && Math.abs(a) > 0.5) settle = t;
  }
  return { th, settle: Math.max(settle, T) * 1000 };
}

// A coupler bump: a quick push to -A px and a spring back with one small overshoot (EASE.hinge), over `dur` ms
const bumpAt = (ms, A, dur) => {
  if (!(ms > 0) || ms >= dur) return 0;
  const u = ms / dur;
  return u < 0.25 ? -A * EASE.out(u / 0.25) : -A * (1 - EASE.hinge((u - 0.25) / 0.75));
};

// A school link on the phone tag: the Kling tag as 9-slice paper with the live name on its label patch
function tagLink(who, i, idx) {
  const key = `story.thoughts.${who}.${i}`;
  const a = h('a', 'tag hit', { href: `${IBSU}${SCHOOL_PAGES[who][i]}`, 'data-i18n-name': key, 'aria-label': plain(t(key, 'en')) });
  const roll = h('span', 'tag__roll');
  const body = h('span', 'tag__body');
  const name = txt(h('span', 'tag__name'), key);
  const S = slices(TAG_PATCH, TAG_SIZE);
  paper(body, `s3-tag-${SCHOOL_COLOURS[idx]}`, S.slice, S.bw.map((v) => `calc(var(--tw) * ${v.toFixed(4)})`).join(' '));
  name.style.minHeight = `calc(var(--tw) * ${S.minH.toFixed(4)})`;
  body.append(name);
  roll.append(body);
  a.append(roll);
  a.dataset.who = who;
  return { a, roll };
}

// A school link on a pennant: the <a> is the static, unrotated hit area (the pennant's rest box, peg top to tip);
// inside it the car (roll-in, coupler bump, the twine's sag) carries the swing group (pendulum, idle sway, hover
// lift), which holds the shadows, the pennant, the live name on its cream patch and the peg
function pennant(who, i, idx) {
  const key = `story.thoughts.${who}.${i}`;
  const colour = SCHOOL_COLOURS[idx], peg = PEG_ORDER[idx];
  const a = h('a', 'pen hit', { href: `${IBSU}${SCHOOL_PAGES[who][i]}`, 'data-i18n-name': key, 'aria-label': plain(t(key, 'en')) });
  const car = h('span', 'pen__car');
  const swing = h('span', 'pen__swing');
  const pic = h('span', 'pen__art');
  const shadow = art(`s3-pen-${colour}-shadow`, 'pen__shadow');
  const body = art(`s3-pen-${colour}`, 'pen__img');
  const pegShadow = art(`s3-peg-${peg}-shadow`, 'pen__shadow');
  const pegImg = art(`s3-peg-${peg}`, 'pen__peg');
  const name = h('span', 'pen__name');
  const label = txt(h('span', 'pen__txt'), key);
  name.append(label);
  pic.append(shadow, body, name, pegShadow, pegImg);
  swing.append(pic);
  car.append(swing);
  a.append(car);
  a.dataset.who = who;
  return {
    a, car, swing, shadow, body, pegShadow, pegImg, name, label, colour, peg, idx,
    hover: false, focus: false, lift: false, lastKick: 0, osc: { th: 0, om: 0 }, trCar: null, trSwing: null,
  };
}

function sceneStudy(E, snitch) {
  const s = shell(E, { id: 'study', life: 200, label: 'study-q' });

  // Back to front (motion.md 2): far wave, snow, mid wave, near wave, the kids and their thought dots, the twine,
  // the pennants on their pegs (or the tags), the label
  const snowBox = h('div', 'snow', { 'aria-hidden': 'true' });
  const waves = WAVES.map((W, i) => {
    const L = s.add({ name: `s3-wave-${W.n}`, x: 50, y: W.crest[0], ay: 0, w: '112vw', cls: 'wave' });
    if (!i) s.clip.append(snowBox);
    return L;
  });
  const flakes = FLAKE_D.map((_, i) => {
    const el = art(`s3-flake-${1 + (i % 6)}`, 'flake');
    snowBox.append(el);
    return { el, i, on: false };
  });

  // on short phones (under 700 px) the kids shrink a little, so their heads stay under the last tag (AIL-256 F2)
  const boy = s.add({ name: 's3-boy', x: 29, y: 108, h: '50svh', idle: 'breathe', dur: 3.4, phone: { x: 27, y: 106, h: 'min(30svh, calc(30svh - (700px - 100svh) * 0.4))' } });
  const girl = s.add({ name: 's3-girl', x: 75, y: 108, h: '45svh', idle: 'breathe', dur: 3.9, phone: { x: 73, y: 106, h: 'min(27svh, calc(27svh - (700px - 100svh) * 0.36))' } });
  // phones: the higher of the two faces (stage px; a face starts about 18 % down its child's box, under the hair),
  // so the snitch's loop stays off the faces (owner, AIL-226); the kids hang from their bottom edge (ay 1)
  let faceTop = Infinity;
  const facesMeasure = () => { faceTop = Math.min(...[boy, girl].map((L) => L.el.offsetTop - 0.82 * L.el.offsetHeight)); };
  // thought dots rising from each head towards that child's schools
  const DOTS = [['s3-dot-4', 31.5, 60, 1.5, 'boy'], ['s3-dot-2', 30, 54, 2.1, 'boy'], ['s3-dot-1', 27.5, 47.5, 2.8, 'boy'],
    ['s3-dot-4', 73, 63, 1.5, 'girl'], ['s3-dot-3', 74.5, 57, 2.1, 'girl'], ['s3-dot-1', 73, 50.5, 2.8, 'girl']];
  const PHONE_DOTS = [[31, 74, 1.1], [28, 70.5, 1.5], [25, 67, 2], [71, 76, 1.1], [74, 72.5, 1.5], [72, 69, 2]];
  s.dots = DOTS.map(([n, x, y, d, who], i) => {
    const L = s.add({ name: n, x, y, h: `${d}svh`, ay: 0.5, phone: { x: PHONE_DOTS[i][0], y: PHONE_DOTS[i][1], h: `${PHONE_DOTS[i][2]}svh` } });
    L.who = who; L.n = i % 3;
    return L;
  });

  // Pennant mode: the twine (the rail, static) and the five pennants (links). Tag mode: five tags under the label.
  // Both live in layers hidden on phones, so no desktop-only file is asked for in the phone set.
  const order = [['boy', 0], ['boy', 1], ['boy', 2], ['girl', 0], ['girl', 1]];
  const twine = s.add({ name: 's3-twine', x: 50, y: 0, ay: 0, w: '112vw', cls: 'twine', phone: { hide: true } });
  const pens = order.map(([who, i], idx) => pennant(who, i, idx));
  const pensL = s.add({ name: 'pens', src: null, x: 0, y: 0, ax: 0, ay: 0, w: '100%', h: '100%', cls: 'pens', children: pens.map((p) => p.a), phone: { hide: true } });
  const list = h('ul', 'tags');
  const tags = order.map(([who, i], idx) => {
    const li = h('li', `tags__item tags__item--${who}`);
    const tg = tagLink(who, i, idx);
    li.append(tg.a);
    list.append(li);
    return tg;
  });
  const tagsL = s.add({ name: 'tags', src: null, x: 50, y: 22, ay: 0, w: 'min(560px, calc(100vw - 40px))', cls: 'tags-layer', children: [list], phone: { y: '156px', w: 'min(350px, calc(100vw - 40px))' } });
  // bottom of the phone tag column in stage px (it grows with the Georgian names and on narrow phones)
  let tagsBottom = 0;
  const tagsMeasure = () => { tagsBottom = tagsL.el.offsetTop + tagsL.el.offsetHeight; };
  if (window.ResizeObserver) new ResizeObserver(tagsMeasure).observe(tagsL.el);

  // "What will I study?": Display style, centred at the top, heads the five choices (an h2 label, not a button)
  const label = txt(h('h2', 'study-q', { id: 'study-q' }), 'story.thoughts.question');
  s.clip.append(label);

  // ── Geometry (pennant mode): --pw, the twine, the pivots, every piece's box (layout values, set on resize)
  let geo = null, track = null;
  const twineAt = (xs) => { // the twine's centre line (stage px) at stage x
    const m = clamp((xs - geo.tLeft) / geo.kt, 0, TWINE.w - 1) / TWINE.step;
    const j = Math.min(TWINE.y.length - 2, Math.floor(m));
    return geo.tTop + geo.kt * lerp(TWINE.y[j], TWINE.y[j + 1], clamp(m - j));
  };
  const measurePens = (vw, vh) => {
    const pw = clamp(0.1195 * vw, 150, 184), k = pw / 368, kp = (PEG_W * pw) / 84;
    const kt = (1.12 * vw) / TWINE.w;
    geo = { pw, k, kp, kt, tLeft: -0.06 * vw, tTop: 0, X0: 0.84 * vw + pw / 2 + 24 };
    pensL.el.style.setProperty('--pw', px(pw));
    // the twine's centre line sits at y 150 of 900 at the screen edges (motion.md 3), and lower when a peg would
    // reach into the label above it
    const edge = twineAt(0);
    const qTop = label.offsetTop, qBottom = qTop + label.offsetHeight, qLeft = label.offsetLeft - label.offsetWidth / 2;
    let top = vh / 6;
    pens.forEach((p, i) => {
      const x = PEN_X[i] * vw;
      if (x < qLeft - 12 || x > qLeft + label.offsetWidth + 12) return;
      top = Math.max(top, qBottom + 8 + PEG_ABOVE * PEG[p.peg][3] * kp - (twineAt(x) - edge));
    });
    geo.tTop = top - edge;
    twine.el.style.top = px(geo.tTop);
    pens.forEach((p, i) => {
      const P = PEN[p.colour], [bx, by, bw, bh] = P.box, [pvx, pvy] = P.pivot, peg = PEG[p.peg];
      const cx = PEN_X[i] * vw, cy = twineAt(cx);
      const pegLen = peg[3] * kp, pegTop = cy - PEG_ABOVE * pegLen;
      const penTop = DROP - pvy * k; // the pennant file's top, from the pivot
      const tip = cy + penTop + (by + bh) * k;
      p.cx = cx; p.cy = cy;
      Object.assign(p.a.style, { left: px(cx - pw / 2), top: px(pegTop), width: px(pw), height: px(tip - pegTop) });
      Object.assign(p.swing.style, { left: px(pw / 2), top: px(cy - pegTop) });
      [p.shadow, p.body].forEach((el) => Object.assign(el.style, { left: px(-pvx * k), top: px(penTop), width: px(P.file[0] * k) }));
      [p.pegShadow, p.pegImg].forEach((el) => Object.assign(el.style, { left: px((-PEG_FILE_W / 2) * kp), top: px(-PEG_ABOVE * pegLen - peg[1] * kp), width: px(PEG_FILE_W * kp) }));
      // the name box: the cream patch inset 5 % left and right, 6 % top and bottom (motion.md 11)
      const [fx, fy, fw, fh] = P.patch;
      Object.assign(p.name.style, {
        left: px((bx + (fx + 0.05 * fw) * bw - pvx) * k), top: px(penTop + (by + (fy + 0.06 * fh) * bh) * k),
        width: px(0.9 * fw * bw * k), height: px(0.88 * fh * bh * k),
      });
      p.trCar = p.trSwing = null;
    });
    track = swingTrack(geo.X0, vw);
  };
  // Text guard (motion.md 11): a name that does not fit its patch steps down by 0.5 px, to 10.5 px at the least
  const fit = () => {
    pens.forEach((p) => {
      const n = p.name;
      n.style.fontSize = '';
      if (!n.clientHeight) return; // hidden (tag mode)
      let size = parseFloat(getComputedStyle(n).fontSize);
      const over = () => p.label.offsetHeight > n.clientHeight + 0.5 || p.label.offsetWidth > n.clientWidth + 0.5;
      while (over() && size > 10.5) { size -= 0.5; n.style.fontSize = `${size}px`; }
      if (import.meta.env.DEV && n.style.fontSize) {
        console.warn(`[study] "${plain(p.label.textContent)}" stepped down to ${size}px${over() ? ' and still overflows' : ''}`);
      }
    });
  };
  onLangChange(fit);

  let snowGeo = { top: 0, low: 0 };
  s.measure = ({ vw, vh }) => {
    const pen = penQuery.matches, phone = isPhone();
    waves.forEach((L, i) => {
      L.el.style.top = `${WAVES[i].crest[pen ? 0 : 1]}%`;
      // phones: 260vw keeps the strips tall enough; tall tag-mode screens: at least the height + 170 px, so the
      // near strip still reaches the bottom edge after its dwell rise
      L.el.style.width = pen ? '112vw' : phone ? '260vw' : 'max(112vw, calc(100svh + 170px))';
    });
    snowGeo = { top: (WAVES[1].crest[pen ? 0 : 1] / 100) * vh, low: WAVES[1].low * waves[1].el.offsetHeight };
    if (pen) measurePens(vw, vh);
    tagsMeasure();
    facesMeasure();
    fit();
  };

  // ── Hover, focus, tap (motion.md 8)
  const ptr = { x: 0, t: 0, vx: 0 }; // the mouse's horizontal speed, px/s
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
    const d = e.timeStamp - ptr.t;
    ptr.vx = d > 0 && d < 100 ? lerp(ptr.vx, ((e.clientX - ptr.x) / d) * 1000, 0.5) : 0;
    ptr.x = e.clientX; ptr.t = e.timeStamp;
  }, { passive: true });
  const fine = (e) => e.pointerType === 'mouse' || e.pointerType === 'pen';
  // hover kicks use a slightly more damped copy of the pendulum, so a 4 deg kick settles in about 1.4 s
  const ZK = 0.26, SQ = Math.sqrt(1 - ZK * ZK), PEAK = Math.exp((-ZK / SQ) * Math.atan(SQ / ZK));
  const kick = (p, deg) => { p.osc.om += (deg * T3.w) / PEAK; }; // an impulse whose first swing peaks at `deg`
  const pending = []; // neighbour kicks, 60 ms later
  let t0 = null, gate = 0; // the train's start time (null: waiting off-screen right)
  const kickable = (now) => t0 !== null && now - t0 > T3.roll + T3.ready;
  const toRest = () => { const now = performance.now(); if (t0 === null || now - t0 < T3.roll) t0 = now - REST_MS; };
  const setLift = (p) => {
    const on = p.focus || (p.hover && (REDUCED || kickable(performance.now())));
    if (on !== p.lift) { p.lift = on; p.a.classList.toggle('is-lift', on); }
  };
  const wake = (a) => s.dots.forEach((L) => {
    if (L.who === a.dataset.who) { L.inner.classList.remove('is-pulse'); void L.inner.offsetWidth; L.inner.classList.add('is-pulse'); }
  });
  pens.forEach((p, i) => {
    p.a.addEventListener('pointerenter', (e) => {
      if (!fine(e)) return; // touch: press and navigation only
      p.hover = true;
      setLift(p);
      wake(p.a);
      const now = performance.now();
      if (REDUCED || !kickable(now)) return;
      // the pointer's direction of travel: coming from the left pushes the tip right (a negative angle)
      const r = p.a.getBoundingClientRect();
      const dir = Math.abs(ptr.vx) > 20 ? Math.sign(ptr.vx) : e.clientX < r.left + r.width / 2 ? 1 : -1;
      kick(p, -4 * dir);
      p.lastKick = now;
      [pens[i - 1], pens[i + 1]].forEach((q) => q && pending.push({ at: now + 60, p: q, deg: -1.2 * dir }));
    });
    p.a.addEventListener('pointermove', (e) => {
      if (!fine(e) || REDUCED) return;
      const now = performance.now();
      if (!kickable(now) || now - p.lastKick < 300 || Math.abs(ptr.vx) < 60) return;
      kick(p, -clamp((ptr.vx / 400) * 3, -5, 5)); // brushing across
      p.lastKick = now;
    });
    p.a.addEventListener('pointerleave', (e) => { if (fine(e)) { p.hover = false; setLift(p); } });
    // keyboard focus: the train jumps to rest, the pennant lifts and swings (a mouse press focuses without that)
    p.a.addEventListener('focus', () => {
      p.focus = p.a.matches(':focus-visible');
      if (!p.focus) return;
      wake(p.a);
      if (!REDUCED) { toRest(); kick(p, 4); }
      setLift(p);
    });
    p.a.addEventListener('blur', () => { p.focus = false; setLift(p); });
  });
  let tagT0 = null, tagFocus = false;
  tags.forEach((tg) => {
    tg.a.addEventListener('pointerenter', () => wake(tg.a));
    tg.a.addEventListener('focus', () => {
      tagFocus = true; wake(tg.a);
      const now = performance.now();
      if (tagT0 === null || now - tagT0 < T3.tag.ms + 4 * T3.tag.gap) tagT0 = now - REST_MS;
    });
    tg.a.addEventListener('blur', () => { tagFocus = false; });
  });
  s.links = [...pens.map((p) => p.a), ...tags.map((tg) => tg.a)];
  s.links.forEach((a) => { a.dataset.focusQ = '0.5'; });

  // ── The train (5.1 to 5.4, 9): time-based once step 3 has nearly arrived
  const trackAt = (ms) => {
    if (!track || ms < 0) return 0;
    const j = Math.floor(ms * 0.6); // 600 Hz
    return j < track.th.length ? track.th[j] : 0;
  };
  const pensReady = () => pens.every((p) => p.body.complete && p.pegImg.complete);
  // up past step 3 (also when the page jumps there, with no frame of step 3 on screen on the way): back to the start
  // quietly, the next arrival plays the train again
  const resetTrain = () => {
    if (t0 === null || pens.some((p) => p.focus)) return;
    t0 = null;
    pending.length = 0;
    pens.forEach((p) => { p.osc.th = p.osc.om = 0; });
  };
  E.onFrame(() => {
    if (s.dp >= T3.reset) return;
    resetTrain();
    if (!tagFocus) tagT0 = null;
  });
  let clock = 0; // s: step 3's own clock (idle sway, drift, snow), it only runs while the step is on screen
  const pensTick = (now, dp, dt) => {
    if (t0 === null) {
      if (dp >= T3.start) {
        // wait for the art (at most 1.5 s) so the cars never arrive half loaded
        gate ||= now;
        if (pensReady() || now - gate > 1500) { t0 = now; gate = 0; }
      } else gate = 0;
    } else if (dp < T3.reset) resetTrain();
    else if (dp > T3.fly && now - t0 < T3.roll) t0 = now - REST_MS; // flying through: no train under step 4
    for (let k = pending.length - 1; k >= 0; k--) if (pending[k].at <= now) { kick(pending[k].p, pending[k].deg); pending.splice(k, 1); }
    const ms = t0 === null ? -1 : now - t0;
    const X = geo ? geo.X0 * (1 - (ms < 0 ? 0 : EASE.train(clamp(ms / T3.roll)))) : 0;
    pens.forEach((p, i) => {
      const lag = i * T3.lag;
      const x = X + (ms < 0 ? 0 : bumpAt(ms - T3.roll - lag, 2 + 1.5 * i, T3.bump));
      const dy = geo && Math.abs(x) > 0.01 ? twineAt(p.cx + x) - p.cy : 0;
      // the kick pendulum (fixed 4 ms steps)
      const o = p.osc;
      for (let r = dt / 1000; r > 0; r -= 0.004) {
        const hh = Math.min(r, 0.004);
        o.om += (-T3.w * T3.w * o.th - 2 * ZK * T3.w * o.om) * hh;
        o.th += o.om * hh;
      }
      const [rest, P, ph] = IDLE[i];
      const idleK = ms < 0 || !track ? 0 : smooth(clamp((ms - lag - track.settle) / T3.idleIn));
      const th = trackAt(ms - lag) + o.th + idleK * (rest + 1.2 * Math.sin((2 * Math.PI * (clock + ph)) / P));
      const trC = Math.abs(x) < 0.05 && Math.abs(dy) < 0.05 ? '' : `translate3d(${x.toFixed(1)}px,${dy.toFixed(1)}px,0)`;
      const trS = `rotate(${th.toFixed(2)}deg)`;
      if (trC !== p.trCar) { p.trCar = trC; p.car.style.transform = trC; }
      if (trS !== p.trSwing) { p.trSwing = trS; p.swing.style.transform = trS; }
      setLift(p);
    });
    return ms < 0 ? 0 : EASE.train(clamp(ms / T3.roll));
  };
  // phone tags (5.5): each rolls in from the right, 700 ms, 90 ms apart, a 5 px coupler bump; no swing, no idle
  const tagsTick = (now, dp, vw) => {
    const all = T3.tag.ms + 4 * T3.tag.gap;
    if (tagT0 === null) { if (dp >= T3.start) tagT0 = now; }
    else if (dp < T3.reset && !tagFocus) tagT0 = null;
    else if (dp > T3.fly && now - tagT0 < all) tagT0 = now - REST_MS;
    const ms = tagT0 === null ? -1 : now - tagT0;
    tags.forEach((tg, i) => {
      const m = ms < 0 ? -1 : ms - i * T3.tag.gap;
      const x = (m < 0 ? vw + 24 : (vw + 24) * (1 - EASE.train(clamp(m / T3.tag.ms)))) + bumpAt(m - T3.tag.ms, T3.tag.push, T3.tag.bump);
      const tr = Math.abs(x) < 0.05 ? '' : `translate3d(${x.toFixed(1)}px,0,0)`;
      if (tr !== tg.tr) { tg.tr = tr; tg.roll.style.transform = tr; }
    });
    return ms < 0 ? 0 : EASE.train(clamp(ms / all));
  };

  // ── Waves (6): arrival and dwell rise (scrubbed), train pan, pointer parallax (fine pointers), slow drift
  const wp = { x: 0, y: 0 };
  const wavesTick = (dp, q, vw, vh, pointer, pan) => {
    const on = pointer.on && finePointer.matches;
    wp.x = lerp(wp.x, on ? clamp((pointer.cx / vw) * 2 - 1, -1, 1) : 0, 0.08);
    wp.y = lerp(wp.y, on ? clamp((pointer.cy / vh) * 2 - 1, -1, 1) : 0, 0.08);
    const half = isPhone() ? 0.5 : 1;
    const arrive = 1 - EASE.out(range(dp, -0.5, 0));
    WAVES.forEach((W, i) => {
      const L = waves[i];
      L.ex = W.pan * pan + W.ptr[0] * wp.x + half * W.drift[0] * Math.sin((2 * Math.PI * (clock + W.drift[2])) / W.drift[1]);
      L.ey = W.rise * arrive - W.dwell * q + W.ptr[1] * wp.y;
    });
  };

  // ── Snow (7): real paper flakes between the far and the mid wave, at most one per column at a time
  let snowKey = '';
  const speed = (sz) => (sz < 15 ? [18, 22] : sz < 20 ? [24, 28] : [30, 34]);
  const flakeFile = (f, name) => {
    if (f.el.dataset.art === name) return;
    f.el.dataset.art = name;
    if (s.loaded) f.el.src = media(name);
  };
  const spawn = (f, C, spread) => {
    const used = new Set(flakes.filter((g) => g.on && g !== f).map((g) => g.col));
    const free = [];
    for (let c = 0; c < C.cols; c++) if (!used.has(c)) free.push(c);
    if (!free.length) { f.on = false; f.el.style.visibility = 'hidden'; return; }
    f.col = free[Math.floor(Math.random() * free.length)];
    f.size = C.pen ? rnd(...FLAKE_D[f.i]) : rnd(10, 16);
    const lo = f.col * C.colW, hi = Math.min(C.vw, lo + C.colW);
    f.x0 = rnd(lo + f.size, Math.max(lo + f.size, hi - f.size));
    f.y = spread ? rnd(-30, C.floor) : -30;
    f.v = rnd(...speed(f.size)); f.A = rnd(8, 16); f.P = rnd(5, 9); f.ph = rnd(0, 2 * Math.PI);
    f.rot = rnd(0, 360); f.rv = rnd(20, 45) * (Math.random() < 0.5 ? -1 : 1); f.Pt = rnd(3, 5); f.t = 0;
    flakeFile(f, `s3-flake-${1 + Math.floor(Math.random() * 6)}`);
    f.el.style.width = px(f.size);
    f.on = true;
    f.el.style.visibility = 'visible'; // '' would fall back to the stylesheet's hidden (AIL-256 F1)
  };
  const snowTick = (dt, pen, vw, vh) => {
    const n = pen ? 7 : 4, colW = pen ? 200 : 100;
    const C = { pen, vw, colW, cols: Math.ceil(vw / colW), floor: snowGeo.top + waves[1].ey + snowGeo.low + 20 };
    const key = `${pen}|${vw}|${vh}`;
    if (key !== snowKey) { // first arrival, resize, mode change: spread over the height, never a row
      snowKey = key;
      flakes.forEach((f) => { f.on = false; f.el.style.visibility = 'hidden'; });
      flakes.slice(0, n).forEach((f) => spawn(f, C, true));
    }
    for (let i = 0; i < n; i++) {
      const f = flakes[i];
      if (!f.on) { spawn(f, C, false); if (!f.on) continue; }
      f.t += dt; f.y += f.v * dt; f.rot += f.rv * dt;
      if (f.y > C.floor) { spawn(f, C, false); if (!f.on) continue; } // hidden behind the mid wave by now
      const x = f.x0 + f.A * Math.sin((2 * Math.PI * f.t) / f.P + f.ph) - f.size / 2;
      const sx = 0.55 + 0.45 * Math.abs(Math.cos((2 * Math.PI * f.t) / f.Pt + f.ph));
      f.el.style.transform = `translate3d(${x.toFixed(1)}px,${(f.y - f.size / 2).toFixed(1)}px,0) rotate(${f.rot.toFixed(1)}deg) scaleX(${sx.toFixed(3)})`;
    }
  };

  // ── Reduced motion (10): pennants at their rest tilts, tags in place, waves at rest, five (phone three) still flakes
  const drawStill = (pen, vw, vh) => {
    pens.forEach((p, i) => { p.trCar = ''; p.car.style.transform = ''; p.trSwing = null; p.swing.style.transform = `rotate(${IDLE[i][0]}deg)`; });
    tags.forEach((tg) => { tg.tr = ''; tg.roll.style.transform = ''; });
    waves.forEach((L) => { L.ex = 0; L.ey = 0; });
    const spots = STILL_FLAKES[pen ? 'pen' : 'tag'];
    flakes.forEach((f, i) => {
      const sp = spots[i];
      f.on = false;
      if (!sp) { f.el.style.visibility = 'hidden'; return; }
      const [x, y, size, rot] = sp;
      flakeFile(f, `s3-flake-${1 + i}`);
      f.el.style.width = px(size);
      f.el.style.visibility = 'visible';
      f.el.style.transform = `translate3d(${((x / 100) * vw - size / 2).toFixed(1)}px,${((y / 100) * vh - size / 2).toFixed(1)}px,0) rotate(${rot}deg)`;
    });
    snowKey = '';
  };

  s.update = ({ q: sq, dp, vw, vh, dt, now, pointer, still }) => {
    // dots grow out of the heads, one after another
    s.dots.forEach((L) => { const e = still ? 1 : EASE.hinge(range(dp, -0.3 + L.n * 0.08, -0.05 + L.n * 0.08)); L.es = lerp(0.2, 1, e); L.eo = clamp(e * 3); });
    const pen = penQuery.matches;
    if (still) drawStill(pen, vw, vh);
    else {
      clock += (dt || 0) / 1000;
      const panPen = pensTick(now, dp, dt || 0), panTag = tagsTick(now, dp, vw);
      wavesTick(dp, sq, vw, vh, pointer, pen ? panPen : panTag);
      snowTick((dt || 0) / 1000, pen, vw, vh);
    }
    if (still || dp < 0) { snitch.want(s, null); return; }
    // the snitch loops once around the label and the pennants, then goes on to the right
    if (sq <= 0.04 || sq >= 0.94) { snitch.want(s, null); return; }
    const u = range(sq, 0.04, 0.94);
    const ang = Math.PI * (1.05 + u * 2.3);
    const cx = lerp(-0.1, 1.1, smooth(u)), rx = 0.2 * Math.sin(Math.PI * u);
    const x = cx + Math.cos(ang) * rx * 0.6;
    const arc = Math.sin(Math.PI * u);
    let y;
    if (isPhone()) {
      // phone: the tags fill the top of the screen, so it loops in the band between the last tag and the kids'
      // heads: its top (about 21 px above the globe with the bob) stays under the last tag (AIL-224 F3) and its
      // bottom (about 42 px under the globe with the bob) above both faces (AIL-226); a narrow band flattens the
      // loop, and if there is no band at all the faces win
      const H = vh || innerHeight, CLEAR = 29, BELOW = 42;
      const lo = tagsBottom + CLEAR, hi = Math.min(faceTop, H) - BELOW;
      const mid = hi >= lo ? (lo + hi) / 2 : hi;
      const amp = Math.min(0.05 * H, Math.max(0, (hi - lo) / 2));
      y = (mid + Math.sin(ang) * amp * arc) / H;
    } else {
      y = 0.16 + Math.sin(ang) * 0.09 * arc + (1 - arc) * -0.08;
    }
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
