// Snitch vs heads (AIL-322): steps the film frame by frame through the memories (C2) and the swirl into the hall
// (C3) and checks that the flying logo never covers either friend's head. Head boxes: scripts/d/heads-c2c3.json.
//   npm run build && npx vite preview --port 4174 &   then   node scripts/d/snitch-heads-check.mjs [outDir]
// BASE=<url> checks another copy (e.g. the live page). SHOTS=144,280 saves screenshots of those frames.
import { chromium } from 'playwright';
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';

const BASE = process.env.BASE || 'http://127.0.0.1:4174/';
const OUT = process.argv[2] || 'snitch-heads';
const F0 = +(process.env.F0 || 122), F1 = +(process.env.F1 || 365);
const SHOTS = (process.env.SHOTS || '').split(',').filter(Boolean).map(Number);
const SIZES = (process.env.SIZES || '1920x1080,1440x900,1366x768,390x844').split(',');
const LANGS = (process.env.LANGS || 'en,ge').split(',');
const heads = JSON.parse(readFileSync(new URL('./heads-c2c3.json', import.meta.url)));
mkdirSync(OUT, { recursive: true });

const lerp = (a, b, t) => a + (b - a) * t;
const track = (keys, f) => {
  if (f <= keys[0][0]) return keys[0].slice(1);
  for (let i = 1; i < keys.length; i++) {
    const [a, ...pa] = keys[i - 1], [b, ...pb] = keys[i];
    if (f <= b) return pa.map((v, k) => lerp(v, pb[k], (f - a) / (b - a)));
  }
  return keys[keys.length - 1].slice(1);
};

const b = await chromium.launch({ executablePath: process.env.CHROME_PATH });
const report = [];
let failures = 0;
for (const size of SIZES) for (const lang of LANGS) {
  const [w, h] = size.split('x').map(Number);
  const phone = w < 600;
  const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: phone, hasTouch: phone, deviceScaleFactor: 1 });
  await ctx.addInitScript((l) => { try { localStorage.setItem('ibsu-lang', l); } catch {} }, lang);
  // the embedded site's WebGL background runs at ~2 fps without a GPU; it isn't part of this check
  await ctx.route(/marble-bg\.js/, (r) => r.fulfill({ body: '', contentType: 'text/javascript' }));
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(BASE, { waitUntil: 'load' });
  await page.waitForFunction(() => window.ibsuStory?.step === 1 && !window.ibsuStory.busy
    && document.querySelector('.story').classList.contains('has-video')
    && document.querySelector('[data-snitch]').classList.contains('is-ready'), null, { timeout: 60000, polling: 100 });
  // a step travel switches the resting "breath" off; set() then holds the story still on any frame
  await page.keyboard.press('PageDown');
  await page.waitForTimeout(50);
  let hits = 0, minGap = Infinity, minAt = null, shown = 0;
  const rows = [];
  for (let f = F0; f <= F1; f++) {
    const m = await page.evaluate(async (f) => {
      const FILM = 610, VIDEO_END = 0.78, FPS = 24;
      window.ibsuStory.set((f / (FILM - 1)) * VIDEO_END);
      const v = document.querySelector('.story__video');
      const want = (f + 0.5) / FPS;
      const t0 = performance.now();
      while (performance.now() - t0 < 4000) {
        await new Promise((r) => requestAnimationFrame(r));
        if (!v.seeking && v.readyState >= 2 && Math.abs(v.currentTime - want) < 1 / 48) break;
      }
      await new Promise((r) => requestAnimationFrame(r));
      await new Promise((r) => requestAnimationFrame(r));
      const sn = document.querySelector('[data-snitch]');
      const r = sn.getBoundingClientRect();
      const st = document.querySelector('.story__stage');
      const W = st.clientWidth, H = st.clientHeight;
      const fw = Math.max(W, H * 16 / 9), fh = fw / (16 / 9);
      const left = parseFloat(v.style.objectPosition) / 100 || 0;
      return { frame: v.currentTime * FPS - 0.5, op: +getComputedStyle(sn).opacity, box: [r.left, r.top, r.right, r.bottom], fw, fh, ox: -(fw - W) * left, oy: (H - fh) / 2, W, H };
    }, f);
    const visible = m.op > 0.05 && m.box[2] > 0 && m.box[0] < m.W && m.box[3] > 0 && m.box[1] < m.H;
    const row = { f, frame: +m.frame.toFixed(2), op: +m.op.toFixed(2), box: m.box.map((v) => Math.round(v)) };
    if (visible) {
      shown++;
      for (const who of ['boy', 'girl']) {
        const [x0, y0, x1, y1] = track(heads[who], m.frame);
        const hb = [m.ox + x0 * m.fw, m.oy + y0 * m.fh, m.ox + x1 * m.fw, m.oy + y1 * m.fh];
        // gap between the boxes in px (negative = overlap depth)
        const gx = Math.max(hb[0] - m.box[2], m.box[0] - hb[2]);
        const gy = Math.max(hb[1] - m.box[3], m.box[1] - hb[3]);
        const gap = Math.max(gx, gy);
        if (gap < minGap) { minGap = gap; minAt = `${who} @ f${f}`; }
        if (gap < 0) { hits++; row[who] = Math.round(gap); }
      }
    }
    rows.push(row);
    if (SHOTS.includes(f)) await page.screenshot({ path: `${OUT}/${size}-${lang}-f${f}.png` });
  }
  failures += hits + errors.length;
  const line = `${size} ${lang}: frames ${F0}-${F1}, logo visible on ${shown}, head overlaps ${hits}, closest ${Math.round(minGap)} px (${minAt}), console errors ${errors.length}`;
  report.push(line); console.log(line);
  if (errors.length) console.log('  ' + errors.slice(0, 5).join('\n  '));
  writeFileSync(`${OUT}/${size}-${lang}.json`, JSON.stringify(rows));
  await ctx.close();
}
await b.close();
writeFileSync(`${OUT}/report.txt`, report.join('\n') + '\n');
console.log(failures ? `FAIL (${failures})` : 'PASS');
process.exit(failures ? 1 : 0);
