import { gsap } from 'gsap';

import '@fontsource-variable/source-serif-4/opsz.css';
import '@fontsource-variable/source-serif-4/opsz-italic.css';
import '@fontsource-variable/hanken-grotesk';
import '@fontsource/spline-sans-mono/400.css';
import '@fontsource/spline-sans-mono/500.css';
import '@fontsource/noto-sans-georgian/georgian-400.css';
import '@fontsource/noto-sans-georgian/georgian-600.css';
import '@fontsource/noto-serif-georgian/georgian-400.css';
import '@fontsource/noto-serif-georgian/georgian-600.css';
import './styles/tokens.css';
import './styles/base.css';
import './styles/story.css';
import './styles/sections.css';
import './styles/motion.css';

import { initI18n, onLangChange, t } from './i18n.js';
import { renderContent } from './render.js';
import { initStory, STEPS } from './story.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
document.documentElement.classList.add('js', reduced ? 'motion-reduced' : 'motion-ok');

renderContent();
initI18n();

// ── The new site: once it has spread over the view it is the page (full view, interactive).
// "Replay the intro" closes it and plays the intro again from the first frame.
const nav = document.querySelector('.nav');
const replay = document.querySelector('[data-replay]');
const screen = document.querySelector('[data-screen]');
const site = document.querySelector('[data-site]');
const setSiteOpen = (open) => {
  document.documentElement.classList.toggle('site-open', open);
  screen.setAttribute('aria-hidden', String(!open));
  site.tabIndex = open ? 0 : -1;
  replay.hidden = !open;
  if (open) site.focus({ preventScroll: true });
};
const story = initStory({ reduced, onSiteState: (s) => { nav.dataset.phase = s; setSiteOpen(s === 'site'); } });

// ── Five sticky steps (AIL-187). The story never scrolls: the stage stays pinned and every wheel gesture,
// swipe or key press plays the film on to the next step (or back to the previous one) and holds there.
// The camera travels at one steady cruise speed with soft ease in and out; input while travelling (and for a
// short hold after arriving) is absorbed, so each gesture is exactly one step. Reduced motion: steps cut.
const CRUISE = 0.06;   // story lengths per second while travelling
const RAMP = 0.7;      // seconds to reach / leave cruise speed
const HOLD = 450;      // ms each step rests before the next gesture counts
const params = new URLSearchParams(location.search);
const glide = { p: 0, v: 0, target: 0, on: false, boost: 1 };
let heldUntil = 0;
const busy = () => glide.on || performance.now() < heldUntil;
const current = () => {           // the last step reached (0-based); -1 before the intro has played
  let k = -1;
  STEPS.forEach((s, i) => { if (glide.p >= s - 0.002) k = i; });
  return k;
};
const goal = () => STEPS.findIndex((s) => Math.abs(s - glide.target) < 1e-6);

const stepsEl = document.querySelector('[data-stepper]');
const dots = [...stepsEl.querySelectorAll('[data-step]')];
const live = stepsEl.querySelector('[data-stepper-live]');
const name = stepsEl.querySelector('[data-stepper-name]');
function paint() {
  story.render(glide.p);
  const k = current();
  const shown = glide.on ? goal() : k; // while travelling, the label already names where the film is heading
  name.textContent = shown < 0 ? '' : t(`story.steps.${shown}`);
  dots.forEach((d, i) => {
    const from = i ? STEPS[i - 1] : 0;
    d.style.setProperty('--fill', String(Math.min(1, Math.max(0, (glide.p - from) / (STEPS[i] - from)))));
    d.classList.toggle('is-done', i <= k);
    if (i === k && !glide.on) d.setAttribute('aria-current', 'step'); else d.removeAttribute('aria-current');
  });
  stepsEl.classList.toggle('is-moving', glide.on);
}
let announced = -1;
function announce() {
  const k = current();
  if (k === announced || glide.on) return;
  announced = k;
  live.textContent = k < 0 ? '' : t('story.stepOf').replace('{n}', k + 1).replace('{total}', STEPS.length);
}

function travel(target, boost = 1) {
  if (reduced) { glide.p = target; glide.target = target; heldUntil = performance.now() + HOLD; paint(); announce(); return; }
  glide.target = target;
  glide.boost = boost;
  glide.on = true;
}
gsap.ticker.add((_, deltaMs) => {
  if (!glide.on) return;
  const dt = Math.min(deltaMs, 50) / 1000;
  const vMax = CRUISE * glide.boost, acc = vMax / RAMP;
  const d = glide.target - glide.p;
  const dir = Math.sign(d);
  const want = dir * Math.min(vMax, Math.sqrt(2 * acc * Math.abs(d)));
  const step = (Math.sign(want - glide.v) === Math.sign(glide.v) || !glide.v ? acc : acc * 1.6) * dt;
  glide.v = Math.abs(want - glide.v) <= step ? want : glide.v + Math.sign(want - glide.v) * step;
  const next = glide.p + glide.v * dt;
  const arrived = Math.abs(d) < 1e-4 || Math.sign(glide.target - next) !== dir;
  glide.p = arrived ? glide.target : next;
  if (arrived) { glide.on = false; glide.v = 0; heldUntil = performance.now() + HOLD; }
  paint();
  if (arrived) announce();
});

// One step in a direction; false when there is nowhere to go (the site is open, or before the intro has played)
const siteOpen = () => document.documentElement.classList.contains('site-open');
function request(dir) {
  if (siteOpen() || busy() || !introDone) return false;
  const k = goal() >= 0 ? goal() : current();
  const n = Math.min(STEPS.length - 1, Math.max(0, k + dir));
  if (n === k) return false;
  travel(STEPS[n]);
  return true;
}
const goTo = (i, boost = 1) => { if (introDone && !siteOpen()) travel(STEPS[i], boost); };

// Wheel: one gesture = one step. A gesture ends after 140 ms without wheel events, so a trackpad's long
// inertia tail can never skip a step.
let lastWheel = 0, wheelArmed = true;
addEventListener('wheel', (e) => {
  if (siteOpen()) return;
  e.preventDefault();
  const now = performance.now();
  if (now - lastWheel > 140) wheelArmed = true;
  lastWheel = now;
  const delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
  if (!wheelArmed || Math.abs(delta) < 4) return;
  if (request(Math.sign(delta))) wheelArmed = false;
}, { passive: false });

// Touch: a swipe of 36 px (up/left = next, down/right = back) is one step
let touch = null;
addEventListener('touchstart', (e) => {
  if (siteOpen() || e.touches.length !== 1) { touch = null; return; }
  touch = { x: e.touches[0].clientX, y: e.touches[0].clientY, done: false };
}, { passive: true });
addEventListener('touchmove', (e) => {
  if (!touch || siteOpen()) return;
  if (e.cancelable && !e.target.closest('a, button')) e.preventDefault(); // no page scroll, no pull-to-refresh
  const dx = touch.x - e.touches[0].clientX, dy = touch.y - e.touches[0].clientY;
  const d = Math.abs(dy) >= Math.abs(dx) ? dy : dx;
  if (!touch.done && Math.abs(d) > 36) { touch.done = true; request(Math.sign(d)); }
}, { passive: false });
addEventListener('touchend', () => { touch = null; }, { passive: true });

// Keyboard: ↓ → PageDown Space = next; ↑ ← PageUp Shift+Space = back; Home / End = first / last step
addEventListener('keydown', (e) => {
  if (siteOpen() || e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.target.closest?.('input, textarea, select, [contenteditable]')) return;
  const onControl = e.target.closest?.('button, a');
  let dir = 0;
  if (['ArrowDown', 'ArrowRight', 'PageDown'].includes(e.key) || (e.key === ' ' && !e.shiftKey && !onControl)) dir = 1;
  else if (['ArrowUp', 'ArrowLeft', 'PageUp'].includes(e.key) || (e.key === ' ' && e.shiftKey && !onControl)) dir = -1;
  else if (e.key === 'Home') { e.preventDefault(); goTo(0, 3); return; }
  else if (e.key === 'End') { e.preventDefault(); goTo(STEPS.length - 1, 3); return; }
  if (!dir) return;
  e.preventDefault();
  request(dir);
});

// Step indicator: each number is a button that plays straight to that step
dots.forEach((d, i) => d.addEventListener('click', () => goTo(i, Math.abs(i - Math.max(0, current())) > 1 ? 2.5 : 1)));

// ── Intro: once the film can play, it runs on its own from the first frame to step 1 (the snitch flies out of
// the book). ?step=N (1–5) or ?p=0.41 open the story at that point without the intro (visual checks).
let introDone = false;
function playIntro() {
  introDone = true;
  glide.p = 0; glide.v = 0;
  paint();
  travel(STEPS[0]);
}
const startAt = params.has('step') ? STEPS[Math.min(STEPS.length, Math.max(1, +params.get('step'))) - 1] : params.has('p') ? +params.get('p') : null;
if (startAt !== null && Number.isFinite(startAt)) {
  introDone = true; glide.p = glide.target = startAt; paint(); announce();
} else if (reduced) {
  introDone = true; glide.p = glide.target = STEPS[0]; paint(); announce();
} else {
  paint();
  let started = false;
  const go = () => { if (!started) { started = true; setTimeout(playIntro, 500); } };
  story.el.addEventListener('story:ready', go, { once: true });
  setTimeout(go, 4000); // the stills play the intro if the film is slow to arrive
}

replay.addEventListener('click', () => {
  setSiteOpen(false);
  if (reduced) { glide.p = glide.target = STEPS[0]; paint(); announce(); return; }
  playIntro();
});

// "Skip the story": straight on to the new site
document.querySelectorAll('[data-skip-story]').forEach((a) => a.addEventListener('click', (e) => {
  e.preventDefault();
  story.loadSite();
  introDone = true;
  travel(STEPS[STEPS.length - 1], 4);
}));

// Visual checks drive the story through this handle (scripts/shots.mjs)
window.ibsuStory = {
  steps: STEPS,
  get p() { return glide.p; },
  get busy() { return busy(); },
  get step() { return current() + 1; },
  set(p) { glide.on = false; glide.p = glide.target = p; paint(); },
};

addEventListener('resize', () => paint());
onLangChange(() => { announced = -1; requestAnimationFrame(() => { paint(); announce(); }); });
document.fonts?.ready.then(() => paint());
