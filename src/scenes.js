// The four steps of the owner's story, plus the ending inside the laptop (v2, AIL-203).
// v2 (Aurelia's spec design/v2/spec.md, AIL-213): one shared Kling background loop behind every step (main.js), and
// in front of it only the subjects: the children with the book, the four memory boxes, the children with the five
// school pennants, the walk to the laptop. Text sits straight on the paper, navy, no plates.
// v3 (AIL-221): one pastel per school on the pennants and tags, a twine string, and memory boxes that open on hover.
// Layer names are the Kling files in media/f/{d,p}/. Code only places, moves and swaps the art.

import { h, art, layer, EASE, clamp, lerp, range, bpath, media, mode, phoneQuery, SAVE_DATA } from './engine.js';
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
// The string is mirrored so the boy's three pegs hang on the left and the girl's two on the right.
// Peg centres x and the pennant top y (fractions of the string box), from the s3-string alpha.
const PEGS = [[0.118, 0.425], [0.247, 0.535], [0.3815, 0.618], [0.611, 0.629], [0.8545, 0.464]];
const TILT = [-2, 1.5, -1, 2, -1.5];
// Text patch (x, y, w, h) and pixel size of the pennant and tag (measure.json): the v3 pastel art keeps the shape
// and patch of the v2 navy art, so these stay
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

// One pastel per school, left to right on the string (Business, Computer Science & Architecture, Law & State
// Governance, Medicine, Education): the same colour on the pennant and on the phone tag
const SCHOOL_COLOURS = ['rose', 'powder', 'butter', 'mint', 'lilac'];

function schoolLink(kind, who, i, idx) {
  const key = `story.thoughts.${who}.${i}`;
  const a = h('a', `${kind} hit`, { href: `${IBSU}${SCHOOL_PAGES[who][i]}`, 'data-i18n-name': key, 'aria-label': plain(t(key, 'en')) });
  const roll = h('span', `${kind}__roll`);
  const body = h('span', `${kind}__body`);
  const lit = h('span', `${kind}__lit`, { 'aria-hidden': 'true' });
  const name = txt(h('span', `${kind}__name`), key);
  const S = kind === 'pen' ? slices(PEN_PATCH, PEN_SIZE) : slices(TAG_PATCH, TAG_SIZE);
  const file = `${kind === 'pen' ? 's3-pennant' : 's3-tag'}-${SCHOOL_COLOURS[idx]}`;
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

  // Desktop: five pastel pennants on the string (links). Narrow screens: five pastel tags stacked under the label.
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
  const tagsL = s.add({ name: 'tags', src: null, x: 50, y: 22, ay: 0, w: 'min(560px, calc(100vw - 40px))', cls: 'tags-layer', children: [list], phone: { y: '156px', w: 'min(350px, calc(100vw - 40px))' } });
  // bottom of the phone tag column in stage px (it grows with the Georgian names and on narrow phones)
  let tagsBottom = 0;
  const tagsMeasure = () => { tagsBottom = tagsL.el.offsetTop + tagsL.el.offsetHeight; };
  if (window.ResizeObserver) new ResizeObserver(tagsMeasure).observe(tagsL.el);
  s.measure = tagsMeasure;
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
  s.update = ({ q: sq, dp, vh, still }) => {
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
    const arc = Math.sin(Math.PI * u);
    let y;
    if (isPhone()) {
      // phone: the tags fill the top of the screen, so it loops low, over the kids, and its body (about 21 px above
      // the globe with the bob) stays under the last tag; on short phones the loop gets flatter (AIL-224 F3)
      const H = vh || innerHeight, CLEAR = 29;
      const amp = Math.min(0.05 * H, Math.max(0, (H - tagsBottom - 70) / 2));
      const base = Math.max(0.8 * H, tagsBottom + CLEAR + amp);
      const lift = Math.max(0, Math.min(0.08 * H, base - tagsBottom - CLEAR));
      y = (base + Math.sin(ang) * amp * arc - (1 - arc) * lift) / H;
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
