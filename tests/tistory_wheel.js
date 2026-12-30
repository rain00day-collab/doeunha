const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  for (const file of ['before.html', 'page.html']) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 860 } });
    const errors = []; page.on('pageerror', e => errors.push(e.message));
    await page.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort());
    await page.goto('http://127.0.0.1:8705/' + file);
    await page.click('.oc-share'); await page.waitForTimeout(700);
    const b = await page.evaluate(() => { const r = document.querySelector('.oc-banner-scroll').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
    await page.mouse.move(b.x, b.y);
    await page.evaluate(() => { window.__t = []; const box = document.querySelector('.oc-banner-scroll'); const real = Object.getOwnPropertyDescriptor(Element.prototype, 'scrollTop').get; const t0 = performance.now(); (function f() { window.__t.push([Math.round(performance.now() - t0), Math.round(real.call(box))]); if (performance.now() - t0 < 700) requestAnimationFrame(f); })(); });
    await page.mouse.wheel(0, 100);
    await page.waitForTimeout(800);
    const t = await page.evaluate(() => window.__t.filter((_, i) => i % 4 === 0).map(x => x[0] + 'ms:' + x[1]).join(' '));
    // 두 번 빠르게
    await page.evaluate(() => { document.querySelector('.oc-banner-scroll').scrollTop = 0; });
    await page.waitForTimeout(700);
    await page.mouse.wheel(0, 100); await page.waitForTimeout(60); await page.mouse.wheel(0, 100);
    await page.waitForTimeout(900);
    const two = await page.evaluate(() => Math.round(Object.getOwnPropertyDescriptor(Element.prototype, 'scrollTop').get.call(document.querySelector('.oc-banner-scroll'))));
    console.log(`${file === 'page.html' ? 'AFTER ' : 'BEFORE'}: one notch → ${t}\n        two quick notches end at ${two}px | errors ${errors.length ? errors : 'none'}`);
    await page.close();
  }
  await browser.close();
})();
