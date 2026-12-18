// Visual check: screenshots of every story resting point at desktop (1440×900) and mobile (390×844).
//   npm run build && npm run preview -- --port 4174 --strictPort
//   node scripts/shots.mjs <output-dir> [base-url] [extra query, e.g. &lang=ka]
// CHROME_PATH picks the browser binary (default /opt/pw-browsers/chromium).
import { chromium } from 'playwright';

const SNAP_POINTS = [0, 0.07, 0.156, 0.225, 0.312, 0.41, 0.49, 0.6, 0.72, 0.78, 0.85, 1]; // = SNAP_POINTS in src/story.js
const [SP, BASE = 'http://localhost:4174/', EXTRA = ''] = process.argv.slice(2);
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/opt/pw-browsers/chromium', args: ['--autoplay-policy=no-user-gesture-required'] });
const errors = [];
for (const [name, vp] of [['d', { width: 1440, height: 900 }], ['m', { width: 390, height: 844 }]]) {
  const page = await browser.newPage({ viewport: vp });
  page.on('pageerror', (e) => errors.push(name + ': ' + e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(name + ' console: ' + m.text()));
  await page.goto(`${BASE}?snap=0${EXTRA}`, { waitUntil: 'load' });
  await page.waitForFunction(() => document.querySelector('.story')?.classList.contains('has-video'), null, { timeout: 30000 })
    .catch(() => errors.push(name + ': video did not load (keyframe fallback shown)'));
  const storyH = await page.evaluate(() => document.querySelector('.story').offsetHeight - innerHeight);
  for (const p of SNAP_POINTS) {
    await page.evaluate((y) => window.scrollTo(0, y), Math.round(storyH * p));
    await page.waitForTimeout(p > 0.78 ? 2600 : 1600);
    await page.screenshot({ path: `${SP}/${name}-story-${String(p).replace('.', '_')}.png` });
  }
  // At the end the new site is open (full view, live) and the intro can be replayed
  const open = await page.evaluate(() => document.documentElement.classList.contains('site-open') && !document.querySelector('[data-replay]').hidden);
  if (!open) errors.push(name + ': the site did not open at the end');
  await page.close();
}
console.log(errors.join('\n') || 'no errors');
await browser.close();
