const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  for (const mode of [{ name: 'PC', vp: { width: 1280, height: 860 }, touch: false }, { name: 'PHONE', vp: { width: 390, height: 760 }, touch: true }]) {
    const ctx = await browser.newContext({ viewport: mode.vp, hasTouch: mode.touch, isMobile: mode.touch, deviceScaleFactor: 2 });
    await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort());
    const page = await ctx.newPage();
    const errors = []; page.on('pageerror', e => errors.push(e.message));
    await page.goto('http://127.0.0.1:8705/page.html');
    if (mode.touch) await page.tap('.oc-share'); else await page.click('.oc-share');
    await page.waitForTimeout(800);
    const r = await page.evaluate(() => {
      const box = document.querySelector('.oc-banner-scroll');
      return { banners: [...document.querySelectorAll('.oc-bn')].map(a => { const i = a.querySelector('img'); return decodeURIComponent(i.src.split('/').pop()) + (i.complete && i.naturalWidth > 0 ? ' ✓' : ' ✗') + ' → ' + a.href; }), boxH: Math.round(box.clientHeight), contentH: box.scrollHeight, imgW: Math.round(document.querySelector('.oc-bn img').getBoundingClientRect().width) };
    });
    const bx = await page.evaluate(() => { const b = document.querySelector('.oc-banner-scroll').getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; });
    if (!mode.touch) { await page.mouse.move(bx.x, bx.y); await page.mouse.wheel(0, 400); await page.waitForTimeout(800); }
    const st = await page.evaluate(() => Math.round(document.querySelector('.oc-banner-scroll').scrollTop));
    console.log(`=== ${mode.name}`); r.banners.forEach((b, i) => console.log(`  ${i + 1}. ${b}`));
    console.log(`  box ${r.boxH}px tall, all banners ${r.contentH}px, banner width ${r.imgW}px${mode.touch ? '' : ` | wheel scroll → ${st}px`} | errors ${errors.length ? errors : 'none'}`);
    await ctx.close();
  }
  await browser.close();
})();
