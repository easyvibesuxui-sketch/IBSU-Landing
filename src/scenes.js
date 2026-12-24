// The four steps of the owner's story, plus the ending inside the laptop (v2, AIL-203).
// v2 (Aurelia's spec design/v2/spec.md, AIL-213): one shared Kling background loop behind every step (main.js), and
// in front of it only the subjects: the children with the book, the four memory boxes, the children with the five
// school pennants, the walk to the laptop. Text sits straight on the paper, navy, no plates.
// v3 (AIL-221): one pastel per school on the pennants and tags, a twine string, and memory boxes that open on hover.
// v4 (AIL-228): step 3 becomes a paper-toy train of pennants on the twine, with paper waves and snow.
// Storybook test (AIL-295): step 3 is the owner's storybook 2.5D Kling scene instead (study-storybook.js).
// Storybook step 1 (AIL-304): the children read on a bench, then walk after the light (read-storybook.js).
// Storybook step 2 (AIL-304): the four memory cabinets stand on a Kling snowy hill in the same gold frame; the doors
// open with one Kling clip, composited over four Kling memory paintings (sceneMemories, media/f/sb2).
// Layer names are the Kling files in media/f/{d,p}/. Code only places, moves and swaps the art.

import { h, art, layer, EASE, clamp, lerp, range, bpath, media, mode, phoneQuery, SAVE_DATA } from './engine.js';
import { t } from './i18n.js';
import { sceneStudyStorybook } from './study-storybook.js';
import { sceneReadStorybook } from './read-storybook.js';

export const SITE_URL = 'https://easyvibesuxui-sketch.github.io/IBSU-Landing/d/ibsu/index.html?embed=1';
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

// ═══════════════════════════ S1 · The first page (read-storybook.js) ═══════════════════════════

// ═══════════════════════════ S2 · Memories ═══════════════════════════
// v3 (AIL-221 spec sections 3 and 4): every box starts closed and opens while the visitor is with it. The window
// shows Kling art only: the closed still (poster), the open still (the memory photo behind the folded doors) and the
// two Kling clips, doors opening and the same frames reversed. The peach frame (s2-box) lies over them.
const WIN = [0.2544, 0.3543, 0.4978, 0.5995]; // s2-box window (storybook cabinet, step2/work/boxes.json)
const BOX_AR = 0.5396; // s2-box width / height
const CLIP_S = 32 / 24; // length of the open / close clips (32 frames at 24 fps)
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

// The storybook backdrop of step 2 (AIL-304): Kling sky with the far academy, the snowy hill, the snow bank in front,
// the step-3 gold frame (desktop image, phone 9-slice). Boxes [x, y, w, h] in % of the canvas (step2/work/s2.json).
const SB2 = {
  d: {
    canvas: [2400, 1355],
    boxes: { sky: [0, 0, 100, 100], mid: [0, 53.06, 100, 46.94], front: [0, 59.18, 100, 40.82] },
    // the cabinets: centre x and base y (canvas fractions, the base sinks a little into the hill's snow) and height
    cab: [[0.26, 0.612], [0.42, 0.598], [0.58, 0.598], [0.74, 0.611]], cabH: 0.33,
    glide: 4, rise: 1.2,
  },
  p: {
    canvas: [1350, 2329],
    boxes: { sky: [0, 0, 100, 100], mid: [0, 46.642, 100, 53.358], front: [0, 86.639, 100, 13.361] },
    cab: [[0.32, 0.54], [0.68, 0.54], [0.32, 0.79], [0.68, 0.79]], cabH: 0.16,
    glide: 3, rise: 1.6,
    frame: { src: 'p/frame', size: [1536, 2720], slice: [440, 380] },
  },
};
const SB2_ORDER = ['sky', 'mid', 'front'];
const SB2_DEPTH = { sky: 0.08, mid: 0.36, front: 1.15 };
const sbPortrait = matchMedia('(max-aspect-ratio: 1/1)');
const pct = (v) => `${v.toFixed(3)}%`;

function sceneMemories(E, snitch) {
  const s = shell(E, { id: 'memories', life: 260, label: 'ch-2' });
  s.clip.classList.add('sb-clip');
  const canvas = h('div', 'sb sb2');
  const wraps = {}, imgs = {};
  SB2_ORDER.forEach((n) => {
    const w = h('div', `sb__layer sb2__layer--${n}`);
    const img = h('img', 'sb__img', { alt: '', decoding: 'async', draggable: 'false' });
    w.append(img);
    canvas.append(w);
    wraps[n] = w; imgs[n] = img;
  });
  const fcanvas = h('div', 'sb sb1-fbox', { 'aria-hidden': 'true' });
  const frameImg = h('img', 'sb__frame', { alt: '', decoding: 'async', draggable: 'false' });
  fcanvas.append(frameImg);
  const pframe = h('div', 'sb-pframe', { 'aria-hidden': 'true' });
  s.clip.append(canvas, fcanvas, pframe);

  // the boxes stand on the hill and move with it (inside the hill's layer, above its picture)
  s.boxes = t('story.memories', 'en').map((m, i) => {
    const b = memoryBox(i, m);
    b.slot = h('div', 'sb2-cab');
    b.slot.append(b.box);
    wraps.mid.append(b.slot);
    b.btn.dataset.focusQ = String(0.17 + i * 0.15);
    return b;
  });
  const line = storyLine([2], 'ch-2');
  s.clip.append(line);

  let set = null, key = '', G = null;
  const setFor = () => (sbPortrait.matches ? 'p' : 'd');
  const applySet = () => {
    const k = setFor();
    set = SB2[k];
    canvas.dataset.set = k;
    s.section.dataset.sbSet = k;
    SB2_ORDER.forEach((n) => {
      wraps[n].style.transform = ''; wraps[n].dataset.tr = '';
      const [x, y, w, hh] = set.boxes[n];
      Object.assign(imgs[n].style, { left: pct(x), top: pct(y), width: pct(w), height: pct(hh) });
    });
    const [cw, ch] = set.canvas;
    s.boxes.forEach((b, i) => {
      const [cx, base] = set.cab[i];
      const hh = set.cabH * 100, ww = (set.cabH * BOX_AR * ch / cw) * 100;
      Object.assign(b.slot.style, { left: pct(cx * 100 - ww / 2), top: pct(base * 100 - hh), width: pct(ww), height: pct(hh) });
    });
    frameImg.hidden = k !== 'd';
    pframe.hidden = k !== 'p';
    if (s.loaded) loadArt();
    key = '';
  };
  const loadArt = () => {
    const k = setFor();
    SB2_ORDER.forEach((n) => { const src = `media/f/sb2/${k}/${n}.webp`; if (imgs[n].getAttribute('src') !== src) imgs[n].src = src; });
    if (k === 'p') pframe.style.borderImageSource = `url(media/f/sb/${set.frame.src}.webp)`;
    else if (frameImg.getAttribute('src') !== 'media/f/sb/d/frame.webp') frameImg.src = 'media/f/sb/d/frame.webp';
  };
  s.onLoad = () => loadArt();
  sbPortrait.addEventListener('change', () => { applySet(); E.measure(); });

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
    if (!set || canvas.dataset.set !== setFor()) applySet();
    const ar = set.canvas[0] / set.canvas[1];
    let W = Math.max(vw, vh * ar);
    if (set === SB2.d) W = Math.min(W, vw / 0.8);
    const H = W / ar, L = (vw - W) / 2, T = (vh - H) / 2;
    [canvas, fcanvas].forEach((c) => Object.assign(c.style, { width: `${W.toFixed(1)}px`, height: `${H.toFixed(1)}px`, left: `${L.toFixed(1)}px`, top: `${T.toFixed(1)}px` }));
    canvas.style.setProperty('--sw', `${W.toFixed(0)}px`);
    if (set.frame) {
      const f = set.frame, k = vw / f.size[0];
      pframe.style.setProperty('--st', f.slice[0]);
      pframe.style.setProperty('--sl', f.slice[1]);
      pframe.style.setProperty('--bt', `${(f.slice[0] * k).toFixed(2)}px`);
      pframe.style.setProperty('--bl', `${(f.slice[1] * k).toFixed(2)}px`);
    }
    G = { W, H, L, T };
    // the story line: desktop, in the open sky at the upper left inside the frame; phones keep the shared spot
    if (set === SB2.d) {
      Object.assign(line.style, { left: `${(L + 0.1 * W).toFixed(1)}px`, top: `${Math.max(T + 0.12 * H, 88).toFixed(1)}px` });
      line.style.setProperty('--lw', `${(0.36 * W).toFixed(1)}px`);
    } else { line.style.left = ''; line.style.top = ''; line.style.removeProperty('--lw'); }
    // the roofs, in stage fractions (the snitch lands on them)
    s.tops = set.cab.map(([cx, base]) => [(L + cx * W) / vw, (T + (base - set.cabH * 0.97) * H) / vh]);
    // each caption gets the room between its neighbours and the frame (Georgian wraps between words, never into
    // the next caption or under the frame's side band)
    const margin = set === SB2.d ? Math.max(L + 0.045 * W, 0) : 0.09 * vw;
    const xs = set.cab.map(([cx]) => L + cx * W);
    s.boxes.forEach((b, i) => {
      const cx = xs[i];
      const near = xs.filter((x, j) => j !== i && Math.abs(set.cab[j][1] - set.cab[i][1]) < 0.01).map((x) => Math.abs(x - cx));
      const gap = near.length ? Math.min(...near) - 14 : 1e4;
      const lw = Math.max(90, Math.min(gap, 2 * (cx - margin), 2 * (vw - margin - cx)));
      b.label.style.width = `${lw.toFixed(0)}px`;
    });
    key = '';
  };
  // the camera: a slow glide and push-in, nearer layers move further (as steps 1 and 3)
  const place = (p) => {
    const e = smooth(p);
    SB2_ORDER.forEach((n) => {
      const d = SB2_DEPTH[n];
      const sc = 1 + e * 0.06 * d;
      const x = (0.5 - e) * set.glide * d, y = -e * set.rise * d;
      const tr = `translate3d(${x.toFixed(3)}%,${y.toFixed(3)}%,0) scale(${sc.toFixed(4)})`;
      if (wraps[n].dataset.tr !== tr) { wraps[n].dataset.tr = tr; wraps[n].style.transform = tr; }
    });
  };
  s.update = ({ q, dp, still }) => {
    if (set && G) {
      const p = still ? 0.3 : range(dp, 0, 2.6);
      const k = `${set === SB2.d}|${p.toFixed(4)}`;
      if (k !== key) { key = k; place(p); }
    }
    if (still || dp < 0) { snitch.want(s, null); return; }
    // the snitch comes back from the top right and settles on each roof in turn
    const T = s.tops || [[0.2, 0.4], [0.4, 0.4], [0.6, 0.4], [0.8, 0.4]];
    const keys = [[0.02, 1.12, -0.1]];
    // it settles on the roof of each box (on the finial's shoulder, so it never covers the doors)
    const dy = 0;
    T.forEach(([x, y], i) => { keys.push([BEATS[i] - 0.02, x, y + dy], [BEATS[i] + 0.08, x, y + dy]); });
    keys.push([0.92, -0.14, 0.05]);
    if (q <= 0.02 || q >= 0.92) { snitch.want(s, null); return; }
    const [x, y, fly] = hop(keys, q, 0.08);
    snitch.want(s, { x, y, s: 1, o: 1, fly });
    peek(q);
  };
  applySet();
  return s;
}

// ═══════════════════════════ S3 · What will I study? (study-storybook.js) ═══════════════════════════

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
  return [sceneReadStorybook(E, snitch, shell), sceneMemories(E, snitch), sceneStudyStorybook(E, snitch, shell), sceneLaptop(E, snitch, site, bg)];
}
