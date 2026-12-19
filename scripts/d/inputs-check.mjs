// Input check: wheel (incl. a long trackpad-like stream), touch swipes, keys back, skip, replay, reduced motion.
import { chromium } from 'playwright';
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH });
const out = [];
const wait = (page) => page.waitForFunction(() => !window.ibsuStory.busy, null, { timeout: 30000, polling: 50 });
const st = (page) => page.evaluate(() => window.ibsuStory.step);
// BASE=<url> checks another copy (default: vite preview on 4174); NO_MARBLE=1 skips the site's WebGL background,
// which runs at ~2 fps in GPU-less headless Chromium and stalls the last step
const BASE = process.env.BASE || 'http://127.0.0.1:4174/';
const guard = (target) => process.env.NO_MARBLE && target.route(/marble-bg\.js/, (r) => r.fulfill({ body: '', contentType: 'text/javascript' }));
{
  const page = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await guard(page);
  await page.goto(BASE, { waitUntil: 'load' });
  await page.waitForFunction(() => window.ibsuStory.step === 1, null, { timeout: 30000 });
  await wait(page);
  await page.mouse.move(700, 400);
  // one long trackpad-like gesture: 60 wheel events 16 ms apart → exactly one step
  let t0 = Date.now();
  await page.evaluate(() => new Promise((res) => {
    let i = 0;
    const id = setInterval(() => {
      dispatchEvent(new WheelEvent('wheel', { deltaY: 30 - i * 0.4, cancelable: true, bubbles: true }));
      if (++i >= 60) { clearInterval(id); res(); }
    }, 16);
  }));
  await wait(page);
  out.push(`wheel stream -> step ${await st(page)} (want 2) in ${Date.now() - t0} ms`);
  // travel timing per step
  for (const k of [3, 4, 5]) {
    t0 = Date.now(); await page.waitForTimeout(200); await page.mouse.wheel(0, 120);
    await page.waitForFunction(() => window.ibsuStory.busy, null, { timeout: 2000 }).catch(() => {});
    await page.waitForFunction(() => !window.ibsuStory.busy, null, { timeout: 30000, polling: 50 });
    out.push(`wheel -> step ${await st(page)} (want ${k}), ${Date.now() - t0} ms incl. hold`);
  }
  out.push('site open: ' + await page.evaluate(() => document.documentElement.classList.contains('site-open')));
  await page.click('[data-replay]');
  await page.waitForFunction(() => window.ibsuStory.step === 1 && !window.ibsuStory.busy, null, { timeout: 30000 });
  out.push('replay -> step ' + await st(page) + ', site-open ' + await page.evaluate(() => document.documentElement.classList.contains('site-open')));
  await page.keyboard.press('PageDown'); await wait(page);
  await page.keyboard.press('Space'); await wait(page);
  out.push('PageDown + Space -> step ' + await st(page) + ' (want 3)');
  await page.keyboard.press('ArrowUp'); await wait(page);
  out.push('ArrowUp -> step ' + await st(page) + ' (want 2)');
  out.push('step indicator present: ' + await page.evaluate(() => !!document.querySelector('.stepper, [data-step]')) + ' (want false)');
  await page.keyboard.press('Home'); await wait(page);
  out.push('Home -> step ' + await st(page) + ' (want 1)');
  await page.click('.nav__skip'); await wait(page);
  out.push('Skip -> step ' + await st(page) + ' (want 5), site-open ' + await page.evaluate(() => document.documentElement.classList.contains('site-open')));
  await page.close();
}
{
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  await guard(ctx);
  const page = await ctx.newPage();
  await page.goto(BASE, { waitUntil: 'load' });
  await page.waitForFunction(() => window.ibsuStory.step === 1, null, { timeout: 30000 });
  await wait(page);
  const cdp = await ctx.newCDPSession(page);
  const swipe = async (dy) => {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 200, y: 500 }] });
    for (let i = 1; i <= 8; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 200, y: 500 - (dy * i) / 8 }] }); await page.waitForTimeout(16); }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  };
  await swipe(200); await page.waitForTimeout(100); await swipe(200); // second swipe while travelling: absorbed
  await wait(page);
  out.push('touch swipe up x2 (2nd while moving) -> step ' + await st(page) + ' (want 2)');
  await swipe(-200); await wait(page);
  out.push('touch swipe down -> step ' + await st(page) + ' (want 1)');
  out.push('scrollY stays 0: ' + await page.evaluate(() => scrollY));
  await ctx.close();
}
{
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  await guard(ctx);
  const page = await ctx.newPage();
  await page.goto(BASE, { waitUntil: 'load' });
  await page.waitForTimeout(800);
  out.push('reduced: start step ' + await st(page));
  await page.keyboard.press('ArrowDown'); await page.waitForTimeout(600);
  out.push('reduced: ArrowDown -> step ' + await st(page) + ' p ' + await page.evaluate(() => window.ibsuStory.p));
  for (let i = 0; i < 3; i++) { await page.keyboard.press('ArrowDown'); await page.waitForTimeout(600); }
  out.push('reduced: end step ' + await st(page) + ', site-open ' + await page.evaluate(() => document.documentElement.classList.contains('site-open')));
  await page.screenshot({ path: process.argv[2] + '/reduced-5.png' });
  await ctx.close();
}
console.log(out.join('\n'));
await b.close();