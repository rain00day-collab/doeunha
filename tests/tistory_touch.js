const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 760 }, hasTouch: true, isMobile: true });
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort());
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto('http://127.0.0.1:8705/page.html');
  await page.tap('.oc-share'); await page.waitForTimeout(700);
  for (const [label, step, n] of [['slow drag (0.25px/ms)', 4, 10], ['quick flick (1px/ms)', 16, 6]]) {
    const out = await page.evaluate(async ([step, n]) => {
      const box = document.querySelector('.oc-banner-scroll');
      const real = Object.getOwnPropertyDescriptor(Element.prototype, 'scrollTop').get;
      Object.getOwnPropertyDescriptor(Element.prototype, 'scrollTop').set.call(box, 0);
      await new Promise(r => setTimeout(r, 300));
      const r = box.getBoundingClientRect(); const x = r.left + r.width / 2; let y = r.top + r.height - 5;
      const mk = (type, yy) => { const t = new Touch({ identifier: 1, target: box, clientX: x, clientY: yy }); return new TouchEvent(type, { touches: type === 'touchend' ? [] : [t], targetTouches: type === 'touchend' ? [] : [t], changedTouches: [t], bubbles: true, cancelable: true }); };
      const samples = []; const t0 = performance.now();
      (function f() { samples.push([Math.round(performance.now() - t0), Math.round(real.call(box))]); if (performance.now() - t0 < 1500) requestAnimationFrame(f); })();
      box.dispatchEvent(mk('touchstart', y));
      let prevented = 0;
      for (let i = 0; i < n; i++) { await new Promise(r => setTimeout(r, 16)); y -= step; const ev = mk('touchmove', y); box.dispatchEvent(ev); if (ev.defaultPrevented) prevented++; }
      const releasedAt = Math.round(performance.now() - t0), atRelease = Math.round(real.call(box));
      box.dispatchEvent(mk('touchend', y));
      await new Promise(r => setTimeout(r, 1550));
      return { dragged: step * n, prevented, releasedAt, atRelease, end: Math.round(real.call(box)), max: box.scrollHeight - box.clientHeight, timeline: samples.filter((_, i) => i % 6 === 0).map(s => s[0] + ':' + s[1]).join(' ') };
    }, [step, n]);
    console.log(`${label}: finger moved ${out.dragged}px, released at ${out.releasedAt}ms (box at ${out.atRelease}) → stops at ${out.end}px (max ${out.max}) | moves handled ${out.prevented}\n   ${out.timeline}`);
  }
  console.log('errors', errors.length ? errors : 'none');
  await browser.close();
})();
