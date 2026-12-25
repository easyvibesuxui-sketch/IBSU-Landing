import { gsap } from 'gsap';

// The site that opens after the snitch dives into the laptop (step 5). Change only this value to point the
// ending at another site. 'ibsu/' is the owner's Claude Design IBSU site (AIL-187); 'site/' is the earlier
// Study at IBSU placeholder, kept for reference. '?embed=1' tells a site it is inside the intro; sites that
// ignore it still work.
export const SITE_URL = 'ibsu/index.html?embed=1';

// The film (AIL-202): five Kling clips of 122 frames at 24 fps, joined by scripts/encode.mjs. Each clip is one act
// and starts and ends on a calm held pose: C1 reading, C2 memories, C3 into the hall ("What will I study?"),
// C4 to the laptop, C5 scrolling.
const FPS = 24;
const CLIP = 122;
const FILM = 5 * CLIP;            // frames in the film
// Story timeline, as fractions of the whole story (0 → 1). The story never scrolls: main.js moves p from one of
// the four steps below to the next and calls render(p) on every frame.
export const VIDEO_END = 0.78;    // video (or keyframe fallback) plays across 0 → VIDEO_END
const at = (f) => (f / (FILM - 1)) * VIDEO_END;   // film frame → story position
// p per second when the film plays at its real speed (main.js travels at this speed through the film)
export const FILM_RATE = VIDEO_END / ((FILM - 1) / FPS);
const ZOOM = [0.785, 0.85];       // the camera pushes in until the screen fills the view; the snitch settles into the IBSU logo
const DIVE = [0.85, 0.88];        // the snitch folds its wings and dives into the laptop screen
const INK = [0.875, 0.97];        // the new IBSU site spreads from the dive point like ink until it fills the view
const SITE_AT = 0.965;            // from here the site is live: full view and interactive
const ZOOM_FRAME = 0.88;          // screen share of the viewport when the push-in ends (the friends still framing it)
const ZOOM_OVER = 1.15;           // while the ink spreads the camera drifts on past the screen edges
// Ink blobs that grow from the dive point: [dx, dy, delay, speed] relative to the viewport, for an organic edge.
const INK_BLOBS = [[0, 0, 0, 1], [0.12, -0.08, 0.08, 0.9], [-0.14, 0.1, 0.12, 0.85], [0.2, 0.18, 0.22, 0.8], [-0.22, -0.16, 0.26, 0.8], [0.04, 0.3, 0.3, 0.75], [-0.3, 0.32, 0.4, 0.7], [0.34, -0.3, 0.42, 0.7]];
// Laptop screen corners (TL, TR, BR, BL) in the final video frame, as fractions of the 16:9 frame.
const SCREEN_QUAD = [[0.3754, 0.4096], [0.6398, 0.4096], [0.6398, 0.7015], [0.3754, 0.7015]];
const FRAME_ASPECT = 16 / 9;
// Where the subject is (x as a fraction of the frame) over video time 0 → 1. On narrow screens
// object-fit: cover crops most of the 16:9 frame, so the visible window follows the two friends.
// In the hall (C3's end) both heads and their thought bubbles have to fit a phone's width.
const FOCUS = [[0, 0.3], [0.2, 0.42], [0.27, 0.4], [0.4, 0.39], [0.47, 0.42], [0.56, 0.48], [0.6, 0.49], [0.8, 0.5], [1, 0.5]];
const focusAt = (t) => {
  const i = Math.max(1, FOCUS.findIndex(([k]) => k >= t));
  const [t0, x0] = FOCUS[i - 1], [t1, x1] = FOCUS[i];
  return x0 + (x1 - x0) * clamp01((t - t0) / (t1 - t0 || 1));
};
// The four steps (owner brief, AIL-202): 1 reading a book, 2 memories, 3 "What will I study?", 4 they walk to the
// laptop and scroll, and the new site opens. Steps 1–3 rest on the last frame of clips 1–3, so a rest never
// freezes a movement.
export const STEPS = [at(CLIP - 1), at(2 * CLIP - 1), at(3 * CLIP - 1), 1];
// Captions [in from, in to, out from, out to] in film frames: № 01 rests on step 1 (reading); № 02 "a little light"
// plays as the light rises from the book; № 03 "growing up" plays as they grow up into the hall; № 04 on the way to
// the laptop. Steps 2 and 3 rest without a caption: the memory cards and the bubbles are the content there.
const CHAPTERS = [[14, 44, CLIP + 2, CLIP + 26], [CLIP + 12, CLIP + 34, CLIP + 66, CLIP + 86],
  [2 * CLIP + 10, 2 * CLIP + 32, 2 * CLIP + 74, 2 * CLIP + 92], [3 * CLIP + 12, 3 * CLIP + 40, 5 * CLIP - 24, 5 * CLIP - 4]];
// Memory cards come out of the book's light one by one as the friends look up (film frames), with a little spring;
// on the way to the hall they drift up into the swirling light and fade
const CARDS_IN = [CLIP + 50, CLIP + 60, CLIP + 70, CLIP + 80], CARD_RISE = 24;
const CARDS_OUT = 2 * CLIP + 4, CARD_LEAVE = 26;
const BOOK = [0.43, 0.76];        // where the book's light is in the frame
// Thought bubbles: the boy starts thinking a beat before the girl; both are full when the step rests
const THINK = { boy: [3 * CLIP - 30, 3 * CLIP - 1], girl: [3 * CLIP - 22, 3 * CLIP - 1] }, THINK_OUT = 14;
// Head centres in the hall shot (video frame → frame fractions), measured on the frames; the bubbles hang off them
const HEADS = {
  boy: [[3 * CLIP - 40, 0.378, 0.186], [3 * CLIP + 10, 0.376, 0.185]],
  girl: [[3 * CLIP - 40, 0.607, 0.26], [3 * CLIP + 10, 0.609, 0.259]],
};
const AGE = [[CLIP + 10, 6], [3 * CLIP - 10, 18]];
// Rests: the film breathes on the clip's last HOLD_WIN seconds (a slow ping-pong), so a resting step is alive
const HOLD_WIN = 0.55, HOLD_PERIOD = 3.2;
// The Kling snitch: the IBSU logo's own gold stripes are its wings; a keyed wing-beat loop (media/snitch-sprite.*,
// scripts/d/snitch_sprite.py) played in real time
const FLAP_FPS = 30;              // the generated beat takes 1.65 s; played at ≈1.3 s per beat
const FIREFLY_LIFT = 0.42;        // the logo sits this many firefly-body widths above the film's firefly

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const lerp = (a, b, t) => a + (b - a) * t;
const range = (p, a, b) => clamp01((p - a) / (b - a));
// 0 → 1 → 0 envelope with soft edges, for things that appear and leave
const envelope = (p, a, b, edge = 0.25) => {
  const x = range(p, a, b);
  return Math.min(1, x / edge, (1 - x) / edge);
};
const track = (keys, f) => {
  if (f <= keys[0][0]) return keys[0].slice(1);
  for (let i = 1; i < keys.length; i++) {
    const [a, ...pa] = keys[i - 1], [b, ...pb] = keys[i];
    if (f <= b) return pa.map((v, k) => lerp(v, pb[k], (f - a) / (b - a)));
  }
  return keys[keys.length - 1].slice(1);
};

export function initStory({ reduced, onSiteState }) {
  const story = document.querySelector('.story');
  const video = story.querySelector('.story__video');
  const frames = [...story.querySelectorAll('.story__frames img')];
  const chapters = [...story.querySelectorAll('.chapter')];
  const cards = [...story.querySelectorAll('.card')];
  const thoughts = [...story.querySelectorAll('.thought')];
  const snitch = story.querySelector('[data-snitch]');
  const wings = snitch.querySelector('.snitch__fly');
  const logo = snitch.querySelector('.snitch__logo');
  const screen = story.querySelector('[data-screen]');
  const site = story.querySelector('[data-site]');
  const flash = story.querySelector('[data-flash]');
  const zoom = story.querySelector('[data-zoom]');
  const overlays = [...story.querySelectorAll('.story__grain, .story__vignette')];
  const stage = story.querySelector('.story__stage');
  const age = story.querySelector('[data-age]');
  const hint = story.querySelector('[data-hint]');
  const hud = story.querySelector('.story__hud');
  const small = matchMedia('(max-width: 720px)');

  // Hide keyframes that failed to load instead of showing a broken-image glyph
  frames.forEach((img) => {
    const hide = () => { img.style.visibility = 'hidden'; };
    if (img.complete && !img.naturalWidth) hide();
    else img.addEventListener('error', hide, { once: true });
  });

  // The new site (SITE_URL) loads once the story gets close to its end (or on "Skip"). Its hero waits for
  // 'ibsu:reveal' so the title rises while the ink spreads; 'ibsu:hold' resets it when the intro is replayed.
  const loadSite = () => { if (!site.src) site.src = SITE_URL; };
  let revealed = false;
  const tell = (msg) => { try { site.contentWindow?.postMessage(msg, location.origin); } catch {} };
  site.addEventListener('load', () => { if (revealed) tell('ibsu:reveal'); });

  // Snitch path: per video frame [x, y, size, opacity, vx, vy] in frame fractions (scripts/d/snitch_path4.py)
  let path = null;
  fetch('media/snitch-path.json').then((r) => r.json()).then((d) => { path = d.frames; render(lastP); }).catch(() => {});
  const pathAt = (f) => {
    const i = Math.max(0, Math.min(path.length - 1, Math.floor(f)));
    const j = Math.min(path.length - 1, i + 1), k = clamp01(f - i);
    // a fully hidden neighbour (shot cuts) must not drag the position across the frame
    if (!path[i][3] || !path[j][3]) return path[k < 0.5 ? i : j];
    return path[i].map((v, n) => lerp(v, path[j][n], k));
  };
  // Sprite layout: cell grid, the logo box inside a cell, the globe (the snitch's body) inside the logo box
  let sprite = null;
  fetch('media/snitch-sprite.json').then((r) => r.json()).then((d) => {
    sprite = d;
    const [lx, ly, lw, lh] = d.logo, [gx, gy, gw] = d.globe;
    const st = snitch.style;
    st.setProperty('--aspect', String(d.cell[1] / d.cell[0]));
    st.setProperty('--cx', String(lx + gx * lw));      // globe centre in the cell: pinned to the film's firefly
    st.setProperty('--cy', String(ly + gy * lh));
    st.setProperty('--lx', `${lx * 100}%`); st.setProperty('--ly', `${ly * 100}%`); st.setProperty('--lw', `${lw * 100}%`);
    wings.style.backgroundSize = `${d.cols * 100}% ${d.rows * 100}%`;
    snitch.dataset.globe = String(gw * lw);            // globe width as a share of the cell
    snitch.classList.add('is-ready');
    render(lastP);
  }).catch(() => {});

  // ── Video: short-GOP encode makes currentTime seeks cheap. The film follows targetTime at real speed; it catches
  // up faster only when it is far behind (a rest's breathing, Skip, Home / End).
  let hasVideo = false;
  let targetTime = 0;
  let shownTime = 0;
  let restSince = 0;               // the step rests: the film breathes on the clip's last HOLD_WIN seconds
  let frozen = false;              // a cut back to an earlier step is cross-fading: the film holds still
  let jump = false;                // after a cut: go straight to the new time
  let cutPending = false, cutFrom = null, cutGoal = 0;
  const cut = { a: 0 };            // 0 → 1: the still of the step we go back to covers the film
  const cutImg = story.querySelector('[data-cut]');
  if (!reduced) {
    // VP9 is about half the size; fall back to H.264 where WebM/VP9 isn't solid (older Safari)
    const ext = video.canPlayType('video/webm; codecs="vp9"') === 'probably' ? 'webm' : 'mp4';
    video.src = `media/story-${matchMedia('(max-width: 760px)').matches ? 720 : 1080}.${ext}`;
    video.addEventListener('loadeddata', () => { hasVideo = true; story.classList.add('has-video'); story.dispatchEvent(new Event('story:ready')); }, { once: true });
    video.addEventListener('error', () => { hasVideo = false; story.dispatchEvent(new Event('story:ready')); }, { once: true });
    video.load();
  }
  gsap.ticker.add((_, deltaMs) => {
    if (hasVideo && !frozen) {
      if (video.seeking) { if (wasReady) render(lastP); else placeFollowers(); return; }
      const dt = Math.min(deltaMs, 50) / 1000;
      let goal = targetTime;
      if (restSince && lastP < VIDEO_END) {
        const k = (performance.now() - restSince) / 1000;
        goal = targetTime - HOLD_WIN * 0.5 * (1 - Math.cos((2 * Math.PI * k) / HOLD_PERIOD));
      }
      // Once the screen phase starts, jump straight to the last frame: the push-in is measured on it
      if (jump || lastP >= ZOOM[0]) { shownTime = goal; jump = false; }
      else {
        const gap = goal - shownTime, max = dt * (2.2 + 4 * Math.abs(gap));
        shownTime += Math.max(-max, Math.min(max, gap));
      }
      if (Math.abs(video.currentTime - shownTime) > 1 / 60) video.currentTime = shownTime;
      else if (cutPending) {
        // the film is on the step's own frame under the still: hand back to it
        cutPending = false;
        gsap.to(cut, { a: 0, duration: 0.22, ease: 'power1.out', onUpdate: () => { cutImg.style.opacity = cut.a.toFixed(3); placeFollowers(); } });
      }
      if (endReady() !== wasReady) { render(lastP); return; }
    }
    placeFollowers(); // the snitch and the bubbles follow the frame that is actually on screen; the wings beat on
  });

  // Going back a step: the step's own frame (a still from the film) cross-fades over the film, then the film jumps
  // there underneath. Playing acting backwards looks wrong, so going back never rewinds the film.
  function cutTo(p, done) {
    if (!hasVideo || reduced) { done(); return; }
    restSince = 0; frozen = true;
    const vp = range(p, 0, VIDEO_END);
    const j = Math.round(vp * (frames.length - 1));
    cutImg.src = frames[j].currentSrc || frames[j].src;
    cutImg.style.objectPosition = video.style.objectPosition;
    const from = lastP;
    cutFrom = from; cutGoal = p;   // captions cross-fade between the two steps instead of replaying what lies between
    gsap.to(cut, {
      a: 1, duration: 0.3, ease: 'power1.inOut',
      onUpdate: () => { cutImg.style.opacity = cut.a.toFixed(3); render(lerp(from, p, cut.a)); },
      onComplete: () => { frozen = false; jump = true; cutPending = true; cutFrom = null; done(); },
    });
  }
  const rest = (on) => { restSince = on && !reduced ? performance.now() : 0; };

  let siteState = null;
  // The zoom only lines up with the video's final frame
  const endReady = () => !hasVideo || !video.duration || (!video.seeking && video.readyState >= 2 && video.currentTime >= video.duration - 0.12);
  let wasReady = true;
  let lastP = 0;
  const cardBox = { W: 0, H: 0, c: [] };   // the cards' resting centres (layout, without transforms)
  // Frame → stage mapping (object-fit: cover + the FOCUS pan), refreshed by render()
  const geo = { fw: 1, fh: 1, ox: 0, oy: 0, vp: 0, W: 1, H: 1, settle: 0, dive: 0 };
  const shownFrame = () => {
    if (hasVideo && video.duration) return Math.max(0, Math.min(video.currentTime, video.duration) * FPS - 0.5);
    return geo.vp * (FILM - 1);
  };

  function placeFollowers() {
    const { fw, fh, ox, oy, settle, dive } = geo;
    const f = shownFrame();
    // Snitch
    if (path && sprite) {
      // Without the film (reduced motion / fallback stills) it only appears on the last frame, on the laptop
      const still = !hasVideo;
      const [x, y, size, op, vx] = still ? path[path.length - 1] : pathAt(f);
      const vis = still ? clamp01((geo.vp - 0.97) / 0.03) : op;
      // body (globe) width as in v1; a touch bigger as it settles on the screen, so the landed logo reads as the IBSU logo
      const phone = fw > geo.W * 1.6; // a phone in portrait shows only about a quarter of the frame's width
      const body = Math.max(30, size * fw * 1.3) * (1 + 0.5 * settle) * (phone ? lerp(0.6, 1, settle) : 1);
      const w = body / parseFloat(snitch.dataset.globe);
      const tilt = (1 - settle) * Math.max(-16, Math.min(16, (vx || 0) * 900));
      const s = 1 - 0.88 * dive * dive;
      // On a phone the crop follows the friends and the film's firefly is mostly off screen, so the snitch keeps
      // to the screen edge nearest to it, up in the clear band above the friends' heads, until it flies into view.
      // The film's own firefly (a bulb with two pale light wings above it) flies under the logo: the logo rides a
      // little higher than the bulb so its globe and lettering hide those light wings and the trail comes out from
      // under IBSU. On the laptop it settles exactly on the path again.
      let sx = ox + x * fw, sy = oy + y * fh - FIREFLY_LIFT * size * fw * 1.3 * (1 - settle);
      let fade = 1;
      if (phone && settle === 0) {
        const m = w * 0.5 + 6;
        const cx = Math.min(geo.W - m, Math.max(m, sx));
        const band = Math.min(geo.H * 0.15, Math.max(96, sy));
        // The friends fill a phone's width, so a long climb along the screen edge would cross a head (AIL-322): when
        // the band is far from the path, the logo fades out at the edge and back in up in the band instead of sliding
        const far = clamp01((Math.abs(band - sy) - 120) / 80);
        const k = clamp01(Math.abs(cx - sx) / (m * (1 + 4 * far)));
        sx = cx;
        sy = lerp(lerp(sy, band, k), k < 0.5 ? sy : band, far);
        fade = lerp(1, Math.abs(1 - 2 * k), far);
      }
      snitch.style.setProperty('--w', `${w.toFixed(1)}px`);
      snitch.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) rotate(${tilt.toFixed(1)}deg) scale(${s.toFixed(3)})`;
      snitch.style.opacity = (vis * fade * (1 - range(dive, 0.7, 1)) * (1 - cut.a)).toFixed(3);
      snitch.classList.toggle('is-diving', dive > 0);
      // wings: one frame of the Kling loop per tick (a still frame for reduced motion); folded away as it lands
      const k = reduced ? 0 : Math.floor((performance.now() / 1000) * FLAP_FPS) % sprite.frames;
      wings.style.backgroundPosition = `${((k % sprite.cols) / (sprite.cols - 1)) * 100}% ${(Math.floor(k / sprite.cols) / (sprite.rows - 1)) * 100}%`;
      wings.style.opacity = (1 - settle).toFixed(3);
      logo.style.opacity = settle.toFixed(3);
    }
    // Thought bubbles hang off the friends' heads
    thoughts.forEach((el) => {
      const [hx, hy] = track(HEADS[el.dataset.thought], f);
      el.style.transform = `translate3d(${(ox + hx * fw).toFixed(1)}px, ${(oy + hy * fh).toFixed(1)}px, 0)`;
    });
  }

  function render(p) {
    lastP = p;
    const ready = (wasReady = endReady());
    if (p > 0.45) loadSite();
    // media
    const vp = range(p, 0, VIDEO_END);
    const W = stage.clientWidth, H = stage.clientHeight;
    const fw = Math.max(W, H * FRAME_ASPECT), fh = fw / FRAME_ASPECT;
    const overflow = fw - W;
    const left = overflow ? clamp01((focusAt(vp) * fw - W / 2) / overflow) : 0.5; // object-position x
    const pos = `${left * 100}% 50%`;
    video.style.objectPosition = pos;
    frames.forEach((img) => { img.style.objectPosition = pos; });
    // the middle of film frame vp · (FILM − 1), so a rest shows exactly the clip's last frame
    if (hasVideo && video.duration) targetTime = Math.min(video.duration - 0.01, (vp * (FILM - 1) + 0.5) / FPS);
    if (!hasVideo) {
      const f = vp * (frames.length - 1);
      frames.forEach((img, i) => {
        const o = clamp01(1 - Math.abs(f - i));
        img.style.opacity = o;
        img.style.transform = reduced ? '' : `scale(${1.06 - 0.06 * clamp01((f - i + 1) / 2)})`;
      });
    }

    // memory cards: each comes out of the book's light with a little spring and settles into its place (the tilt
    // settles too); on the way to the hall they drift up into the swirling light, one after another, and fade
    const W0 = stage.clientWidth, H0 = stage.clientHeight;
    if (cardBox.W !== W0 || cardBox.H !== H0) {
      cardBox.W = W0; cardBox.H = H0;
      cardBox.c = cards.map((el) => [el.offsetLeft + el.offsetWidth / 2, el.offsetTop + el.offsetHeight / 2]);
    }
    const fw0 = Math.max(W0, H0 * FRAME_ASPECT);
    const left0 = fw0 > W0 ? clamp01((focusAt(range(p, 0, VIDEO_END)) * fw0 - W0 / 2) / (fw0 - W0)) : 0.5;
    const book = [-(fw0 - W0) * left0 + BOOK[0] * fw0, (H0 - fw0 / FRAME_ASPECT) / 2 + BOOK[1] * (fw0 / FRAME_ASPECT)];
    const spring = gsap.parseEase('back.out(1.5)'), rise = gsap.parseEase('power2.in');
    const cardsIn = cards.map((el, i) => {
      const k = range(p, at(CARDS_IN[i]), at(CARDS_IN[i] + CARD_RISE));
      const o = range(p, at(CARDS_OUT + i * 4), at(CARDS_OUT + i * 4 + CARD_LEAVE));
      const e = Math.min(range(k, 0, 0.35), 1 - o);
      el.style.opacity = e.toFixed(3);
      el.style.visibility = e > 0 ? 'visible' : 'hidden';
      if (!reduced) {
        const s = spring(k), r = rise(o), [cx, cy] = cardBox.c[i];
        const dx = (book[0] - cx) * (1 - s), dy = (book[1] - cy) * (1 - s) - 90 * r;
        const turn = (i % 2 ? 1 : -1) * 14 * (1 - s) + (i % 2 ? -4 : 4) * r;
        el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) rotate(${turn.toFixed(2)}deg) scale(${(0.35 + 0.65 * s - 0.12 * r).toFixed(3)})`;
      }
      return e;
    });

    // chapters (on a phone the cards take the lower third at step 2, so № 03 steps aside for them)
    const cardsAll = Math.min(...cardsIn);
    chapters.forEach((el, i) => {
      const [a, b, c, d] = CHAPTERS[i].map(at);
      const shown = (q) => Math.min(range(q, a, b), 1 - range(q, c, d));
      const e = (cutFrom === null ? shown(p) : lerp(shown(cutFrom), shown(cutGoal), cut.a)) * (i === 2 && small.matches ? 1 - cardsAll : 1);
      el.style.opacity = e;
      el.style.transform = reduced ? '' : `translate3d(0, ${(1 - e) * (p < (b + c) / 2 ? 28 : -28)}px, 0)`;
      el.style.filter = reduced ? '' : `blur(${(1 - e) * 8}px)`;
    });

    // thought bubbles in the hall: the trail grows out of the head, then the cloud swells from it with a soft
    // spring, then the school buttons arrive one by one; they leave quickly once the step moves on
    const leave = range(p, STEPS[2], at(3 * CLIP - 1 + THINK_OUT));
    const swell = gsap.parseEase('back.out(1.7)');
    thoughts.forEach((el) => {
      const [a, b] = THINK[el.dataset.thought];
      const e = Math.min(range(p, at(a), at(b)), 1 - leave);
      el.style.opacity = e > 0 ? 1 : 0;
      el.style.visibility = e > 0 ? 'visible' : 'hidden';
      const trail = range(e, 0, 0.35), cloud = range(e, 0.2, 0.75);
      el.style.setProperty('--trail', trail.toFixed(3));
      el.style.setProperty('--cloud', range(cloud, 0, 0.4).toFixed(3));
      el.style.setProperty('--swell', (reduced ? 1 : swell(cloud)).toFixed(3));
      el.querySelectorAll('.thought__list li').forEach((li, j) => {
        li.style.setProperty('--b', range(e, 0.55 + 0.08 * j, 0.8 + 0.08 * j).toFixed(3));
      });
    });

    // HUD: age counter; the "how to move on" hint only while resting on step 1
    const a = range(p, at(AGE[0][0]), at(AGE[1][0]));
    age.textContent = String(Math.round(AGE[0][1] + a * (AGE[1][1] - AGE[0][1]))).padStart(2, '0');
    hint.classList.toggle('is-on', Math.abs(p - STEPS[0]) < 0.004);
    hud.style.opacity = 1 - range(p, ZOOM[0] - 0.04, ZOOM[0]);

    // Laptop: push in on the screen (mapping follows object-fit: cover + the pan above)
    const ox = -overflow * left, oy = (H - fh) / 2;
    const quad = SCREEN_QUAD.map(([x, y]) => [ox + x * fw, oy + y * fh]);
    const ix0 = Math.max(quad[0][0], quad[3][0]), ix1 = Math.min(quad[1][0], quad[2][0]);
    const iy0 = Math.max(quad[0][1], quad[1][1]), iy1 = Math.min(quad[2][1], quad[3][1]);
    const s = ready ? range(p, ZOOM[0], ZOOM[1]) : 0;
    const e = gsap.parseEase('power3.inOut')(s);
    const sw = ix1 - ix0, sh = iy1 - iy0;
    const Z1 = Math.max(1.3, ZOOM_FRAME * Math.min(W / sw, H / sh)), Z2 = ZOOM_OVER * Math.max(W / sw, H / sh, Z1 / ZOOM_OVER);
    const drift = ready && s >= 1 ? gsap.parseEase('power2.out')(range(p, INK[0], INK[1])) : 0;
    const Z = lerp(lerp(1, Z1, e), Z2, drift);
    // Aim at where the snitch lands on the screen, so it stays centred as the camera arrives
    const land = path ? path[path.length - 1] : [0.509, 0.542];
    const fly = [ox + land[0] * fw, oy + land[1] * fh];
    const tx = lerp(0, W / 2 - fly[0] * Z, e) + (1 - e) * fly[0] * (1 - Z), ty = lerp(0, H / 2 - fly[1] * Z, e) + (1 - e) * fly[1] * (1 - Z);
    zoom.style.transform = s > 0 ? `translate(${tx}px, ${ty}px) scale(${Z})` : '';
    const flyX = tx + fly[0] * Z, flyY = ty + fly[1] * Z; // the landing point, on screen

    const dive = ready && s >= 1 ? range(p, DIVE[0], DIVE[1]) : 0;
    Object.assign(geo, { fw, fh, ox, oy, vp, W, H, settle: ready ? e : 0, dive });
    placeFollowers();

    // A soft flash where the snitch goes in, then the site spreads from that point
    const fl = ready && s >= 1 ? envelope(p, DIVE[0] + (DIVE[1] - DIVE[0]) * 0.55, INK[0] + 0.03, 0.4) : 0;
    flash.style.opacity = fl.toFixed(3);
    flash.style.transform = `translate3d(${flyX}px, ${flyY}px, 0) scale(${(0.4 + 0.9 * fl).toFixed(3)})`;

    const on = ready && s >= 1 ? range(p, INK[0], INK[1]) : 0;
    screen.classList.toggle('is-live', on > 0);
    screen.style.opacity = on > 0 ? (reduced ? on : 1) : 0;
    if (on > 0 && !revealed) { revealed = true; tell('ibsu:reveal'); }
    if (p < DIVE[0] && revealed) { revealed = false; tell('ibsu:hold'); }
    // Ink: soft-edged blobs grow from the landing point until they cover the whole viewport (viewport pixels)
    const reach = Math.hypot(W, H);
    const ink = INK_BLOBS.map(([dx, dy, d, sp]) => {
      const g = gsap.parseEase('power1.in')(clamp01((on - d) / (1 - d)));
      const r = g * sp * reach * 1.05; // the main blob alone reaches the far corners at g = 1
      const soft = 10 + 40 * (1 - g);
      const x = flyX + dx * g * W, y = flyY + dy * g * H;
      const edge = (100 * r) / (r + soft || 1);
      return `radial-gradient(${r + soft}px ${r + soft}px at ${x}px ${y}px, #000 ${edge}%, transparent 100%)`;
    }).join(',');
    const mask = on >= 1 || reduced ? 'none' : ink;
    screen.style.maskImage = mask;
    screen.style.webkitMaskImage = mask;
    overlays.forEach((o) => { o.style.opacity = (o.classList.contains('story__grain') ? 0.07 : 1) * (1 - e); });

    const next = on >= 1 && p >= SITE_AT ? 'site' : 'story';
    if (next !== siteState) { siteState = next; onSiteState(next); }
  }

  render(0);
  return { render, loadSite, cutTo, rest, snap: () => { jump = true; }, hasVideo: () => hasVideo, el: story };
}
