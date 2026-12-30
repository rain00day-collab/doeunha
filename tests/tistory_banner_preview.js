const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 400, height: 900 }, deviceScaleFactor: 2 });
  await page.goto('http://127.0.0.1:8705/page.html');
  // 배너 칸이랑 같은 너비(272px)·간격(6px)·바탕(#f8f8f8)으로 전체 펼친 모습
  await page.evaluate(() => {
    const list = document.querySelector('.oc-banner-list').cloneNode(true);
    const wrap = document.createElement('div');
    wrap.id = 'shot';
    wrap.style.cssText = 'position:fixed;left:0;top:0;z-index:99999;background:#f8f8f8;padding:14px;width:272px;box-sizing:content-box;';
    list.style.cssText = 'display:flex;flex-direction:column;gap:6px;';
    list.querySelectorAll('img').forEach(i => { i.style.cssText = 'display:block;width:100%;height:auto;'; });
    list.querySelectorAll('a').forEach(a => { a.style.cssText = 'display:block;line-height:0;'; });
    wrap.appendChild(list); document.body.appendChild(wrap);
  });
  await page.waitForFunction(() => [...document.querySelectorAll('#shot img')].every(i => i.complete && i.naturalWidth > 0));
  await page.locator('#shot').screenshot({ path: process.argv[2] || 'banner_order_preview.png' });
  await browser.close();
})();
