// Visual check of the four sticky steps at desktop (1440×900) and mobile (390×844), driven like a visitor:
// the intro plays on its own to step 1, then each ArrowDown press must play exactly one step and rest there.
//   npm run build && npm run preview -- --port 4174 --strictPort
//   node scripts/shots.mjs <output-dir> [base-url] [extra query, e.g. &lang=ka]
// CHROME_PATH picks the browser binary (default /opt/pw-browsers/chromium). NO_MARBLE=1 on a server without a GPU.
import { chromium } from 'playwright';

let STEPS = []; // = STEPS in src/story.js, read from the page
const [SP, BASE = 'http://localhost:4174/', EXTRA = ''] = process.argv.slice(2);
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/opt/pw-browsers/chromium', args: ['--autoplay-policy=no-user-gesture-required'] });
const errors = [];
const rest = (page) => page.waitForFunction(() => window.ibsuStory && !window.ibsuStory.busy, null, { timeout: 30000, polling: 100 });
for (const [name, vp] of [['d', { width: 1440, height: 900 }], ['m', { width: 390, height: 844, hasTouch: true, isMobile: true }]]) {
  const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height }, hasTouch: vp.hasTouch, isMobile: vp.isMobile });
  page.on('pageerror', (e) => errors.push(name + ': ' + e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(name + ' console: ' + m.text()));
  // NO_MARBLE=1: skip the site's WebGL marble background, which runs at ~2 fps in GPU-less headless Chromium
  if (process.env.NO_MARBLE) await page.route(/marble-bg\.js/, (r) => r.fulfill({ body: '', contentType: 'text/javascript' }));
  await page.goto(`${BASE}?x=1${EXTRA}`, { waitUntil: 'load' });
  await page.waitForFunction(() => document.querySelector('.story')?.classList.contains('has-video'), null, { timeout: 30000 })
    .catch(() => errors.push(name + ': video did not load (keyframe fallback shown)'));
  // the intro plays by itself to step 1
  await page.waitForFunction(() => window.ibsuStory?.step === 1, null, { timeout: 30000 }).catch(() => errors.push(name + ': the intro did not reach step 1'));
  STEPS = await page.evaluate(() => window.ibsuStory.steps);
  for (let i = 0; i < STEPS.length; i++) {
    await rest(page);
    await page.waitForTimeout(i >= STEPS.length - 1 ? 2200 : 1200);
    const st = await page.evaluate(() => ({ p: window.ibsuStory.p, step: window.ibsuStory.step }));
    if (st.step !== i + 1 || Math.abs(st.p - STEPS[i]) > 1e-3) errors.push(`${name}: expected step ${i + 1} at ${STEPS[i]}, got ${JSON.stringify(st)}`);
    await page.screenshot({ path: `${SP}/${name}-step-${i + 1}.png`, timeout: 120000 }); // the open site is heavy to paint
    if (i < STEPS.length - 1) {
      // a second press while travelling must be absorbed (one gesture = one step)
      await page.keyboard.press('ArrowDown');
      await page.waitForTimeout(300);
      await page.keyboard.press('ArrowDown');
      await page.waitForTimeout(1900); // mid-act: the film plays at its real speed
      await page.screenshot({ path: `${SP}/${name}-travel-${i + 1}-${i + 2}.png` });
    }
  }
  // At the end the new site is open (full view, live) and the intro can be replayed
  const open = await page.evaluate(() => document.documentElement.classList.contains('site-open') && !document.querySelector('[data-replay]').hidden);
  if (!open) errors.push(name + ': the site did not open at the end');
  // the IBSU home page (SITE_URL in src/story.js) is loaded in the frame and its headline is on screen
  const hero = await page.frameLocator('[data-site]').locator('h1').first().isVisible().catch(() => false);
  if (!hero) errors.push(name + ': the IBSU home page headline is not visible in the frame');
  await page.close();
}
console.log(errors.join('\n') || 'no errors');
await browser.close();
