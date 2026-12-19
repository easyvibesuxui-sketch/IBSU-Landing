import { gsap } from 'gsap';

// The site that opens after the snitch dives into the laptop (step 5). Change only this value to point the
// ending at another site. 'ibsu/' is the owner's Claude Design IBSU site (AIL-187); 'site/' is the earlier
// Study at IBSU placeholder, kept for reference. '?embed=1' tells a site it is inside the intro; sites that
// ignore it still work.
export const SITE_URL = 'ibsu/index.html?embed=1';

// Story timeline, as fractions of the whole story (0 → 1). The story no longer scrolls: main.js moves p from
// one of the five steps below to the next and calls render(p) on every frame.
const VIDEO_END = 0.78;           // video (or keyframe fallback) plays across 0 → VIDEO_END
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
const FPS = 24;
// Where the subject is (x as a fraction of the frame) over video time 0 → 1. On narrow screens
// object-fit: cover crops most of the 16:9 frame, so the visible window follows the two friends.
// In the hall (≈0.7–0.85) both heads and their thought bubbles have to fit a phone's width.
const FOCUS = [[0, 0.25], [0.2, 0.26], [0.4, 0.32], [0.6, 0.36], [0.7, 0.43], [0.745, 0.485], [0.85, 0.5], [1, 0.5]];
const focusAt = (t) => {
  const i = Math.max(1, FOCUS.findIndex(([k]) => k >= t));
  const [t0, x0] = FOCUS[i - 1], [t1, x1] = FOCUS[i];
  return x0 + (x1 - x0) * clamp01((t - t0) / (t1 - t0 || 1));
};
// The five steps (owner brief, AIL-187): 1 intro + the snitch comes out of the book, 2 memory cards,
// 3 thought bubbles ("What will I study?"), 4 the snitch lands on the laptop screen, 5 the new site is open.
export const STEPS = [0.07, 0.41, 0.6, 0.85, 1];
// Captions: № 01 rests on step 1, № 02 and № 04 play on the way between steps, № 03 rests on step 2
const CHAPTERS = [[0.01, 0.13], [0.15, 0.3], [0.32, 0.48], [0.635, 0.775]];
// Memory cards: on the way to step 2 they arrive one by one as the friends grow up; at step 2 all four are in
// view, fully; on the way to step 3 they leave together.
const CARDS_IN = [0.2, 0.26, 0.32, 0.38], CARD_FADE = 0.03, CARDS_OUT = [0.43, 0.47];
const THOUGHTS = 0.6, THOUGHT_HOLD = 0.014, THOUGHT_FADE = 0.028;
// Head centres in the hall shot (video frame → frame fractions), measured on the frames; the bubbles hang off them
const HEADS = {
  boy: [[436, 0.42, 0.16], [450, 0.378, 0.18], [465, 0.372, 0.185], [530, 0.372, 0.185]],
  girl: [[436, 0.59, 0.27], [450, 0.595, 0.26], [465, 0.604, 0.264], [530, 0.602, 0.264]],
};
const AGE = [[0.15, 6], [0.6, 18]];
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
// Full within ±hold of the centre, fading out over the next `fade`
const around = (p, c, hold, fade) => clamp01(1 - (Math.abs(p - c) - hold) / fade);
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

  // Snitch path: per video frame [x, y, size, opacity, vx, vy] in frame fractions (scripts/d/snitch_path.py)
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

  // ── Video: all-intra encode makes currentTime seeks cheap; lerp for smoothness
  let hasVideo = false;
  let targetTime = 0;
  let shownTime = 0;
  if (!reduced) {
    // VP9 is about half the size; fall back to H.264 where WebM/VP9 isn't solid (older Safari)
    const ext = video.canPlayType('video/webm; codecs="vp9"') === 'probably' ? 'webm' : 'mp4';
    video.src = `media/story-${matchMedia('(max-width: 760px)').matches ? 720 : 1080}.${ext}`;
    video.addEventListener('loadeddata', () => { hasVideo = true; story.classList.add('has-video'); story.dispatchEvent(new Event('story:ready')); }, { once: true });
    video.addEventListener('error', () => { hasVideo = false; story.dispatchEvent(new Event('story:ready')); }, { once: true });
    video.load();
  }
  gsap.ticker.add(() => {
    if (hasVideo) {
      if (video.seeking) { if (wasReady) render(lastP); else placeFollowers(); return; }
      // Once the screen phase starts, jump straight to the last frame: the push-in is measured on it
      shownTime = lastP >= ZOOM[0] ? targetTime : shownTime + (targetTime - shownTime) * 0.18;
      if (Math.abs(video.currentTime - shownTime) > 1 / 60) video.currentTime = shownTime;
      if (endReady() !== wasReady) { render(lastP); return; }
    }
    placeFollowers(); // the snitch and the bubbles follow the frame that is actually on screen; the wings beat on
  });

  let siteState = null;
  // The zoom only lines up with the video's final frame
  const endReady = () => !hasVideo || !video.duration || (!video.seeking && video.readyState >= 2 && video.currentTime >= video.duration - 0.12);
  let wasReady = true;
  let lastP = 0;
  // Frame → stage mapping (object-fit: cover + the FOCUS pan), refreshed by render()
  const geo = { fw: 1, fh: 1, ox: 0, oy: 0, vp: 0, W: 1, H: 1, settle: 0, dive: 0 };
  const shownFrame = () => {
    if (hasVideo && video.duration) return Math.min(video.currentTime, video.duration) * FPS;
    return geo.vp * 604;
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
      if (phone && settle === 0) {
        const m = w * 0.5 + 6;
        const cx = Math.min(geo.W - m, Math.max(m, sx));
        const k = clamp01(Math.abs(cx - sx) / m);
        sx = cx;
        sy = lerp(sy, Math.min(geo.H * 0.15, Math.max(96, sy)), k);
      }
      snitch.style.setProperty('--w', `${w.toFixed(1)}px`);
      snitch.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) rotate(${tilt.toFixed(1)}deg) scale(${s.toFixed(3)})`;
      snitch.style.opacity = (vis * (1 - range(dive, 0.7, 1))).toFixed(3);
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
    if (hasVideo && video.duration) targetTime = vp * (video.duration - 0.05);
    if (!hasVideo) {
      const f = vp * (frames.length - 1);
      frames.forEach((img, i) => {
        const o = clamp01(1 - Math.abs(f - i));
        img.style.opacity = o;
        img.style.transform = reduced ? '' : `scale(${1.06 - 0.06 * clamp01((f - i + 1) / 2)})`;
      });
    }

    // memory cards: they arrive one by one on the way to step 2 and leave together after it
    const out = 1 - range(p, CARDS_OUT[0], CARDS_OUT[1]);
    const cardsIn = cards.map((el, i) => {
      const c = CARDS_IN[i];
      const e = Math.min(range(p, c - CARD_FADE, c), out);
      el.style.opacity = e;
      el.style.visibility = e > 0 ? 'visible' : 'hidden';
      if (!reduced) el.style.transform = `translate3d(0, ${((1 - e) * 22).toFixed(1)}px, 0) scale(${(0.92 + 0.08 * e).toFixed(3)})`;
      return e;
    });

    // chapters (on a phone the cards take the lower third at step 2, so № 03 steps aside for them)
    const cardsAll = Math.min(...cardsIn);
    chapters.forEach((el, i) => {
      const [a, b] = CHAPTERS[i];
      const e = envelope(p, a, b) * (i === 2 && small.matches ? 1 - cardsAll : 1);
      el.style.opacity = e;
      el.style.transform = reduced ? '' : `translate3d(0, ${(1 - e) * (p < (a + b) / 2 ? 28 : -28)}px, 0)`;
      el.style.filter = reduced ? '' : `blur(${(1 - e) * 8}px)`;
    });

    // thought bubbles in the hall
    const th = around(p, THOUGHTS, THOUGHT_HOLD, THOUGHT_FADE);
    thoughts.forEach((el, i) => {
      const e = clamp01(th * 1.25 - i * 0.25); // the boy starts thinking a beat before the girl
      el.style.opacity = e;
      el.style.visibility = e > 0 ? 'visible' : 'hidden';
      el.style.setProperty('--pop', e.toFixed(3));
    });

    // HUD: age counter; the "how to move on" hint only while resting on step 1
    const a = range(p, AGE[0][0], AGE[1][0]);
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
  return { render, loadSite, hasVideo: () => hasVideo, el: story };
}
