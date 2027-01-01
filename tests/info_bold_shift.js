// List·Prompt 이름을 하나씩 눌러 굵게 만들 때 다른 이름(과 copy)이 옆으로 밀리는지 잰다
// 사용법: info_list.js와 같은 폴더 구성에서 node tests/info_bold_shift.js [파일...]
const { chromium } = require('playwright');
const files = process.argv.slice(2).length ? process.argv.slice(2) : ['info.html'];
(async () => {
  const browser = await chromium.launch();
  for (const file of files) for (const mode of [{ name: 'PC', vp: { width: 1280, height: 860 }, touch: false }, { name: 'PHONE', vp: { width: 390, height: 760 }, touch: true }]) {
    const ctx = await browser.newContext({ viewport: mode.vp, hasTouch: mode.touch, isMobile: mode.touch });
    await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort());
    const page = await ctx.newPage();
    const errors = []; page.on('pageerror', e => errors.push(e.message));
    await page.goto('http://127.0.0.1:8705/' + file);
    const click = async sel => { if (mode.touch) await page.tap(sel); else await page.click(sel); };
    await click('.oc-savior'); await page.waitForTimeout(500);
    const out = [];
    for (const panel of ['list', 'prompt']) {
      await click('.oc-menu-btn'); await page.waitForTimeout(250);
      await click(`.oc-menu-item[data-page="${panel}"]`); await page.waitForTimeout(450);   // 칸 페이드(0.3초) 끝난 뒤 재기
      if (panel === "prompt") { await page.keyboard.type("0531"); await page.waitForTimeout(600); }
      const pos = () => page.evaluate(p => [...document.querySelectorAll(`[data-panel="${p}"] .oc-char, [data-panel="${p}"] .oc-copy`)].map(b => { const r = b.getBoundingClientRect(); return [b.textContent, r.left, r.top, r.width]; }), panel);
      const base = await pos();
      let maxShift = 0, worst = '';
      const names = base.filter(b => b[0] !== 'copy').map(b => b[0]);
      for (const n of names) {
        await page.evaluate(([p, n]) => [...document.querySelectorAll(`[data-panel="${p}"] .oc-char`)].find(b => b.textContent === n).click(), [panel, n]);
        await page.waitForTimeout(30);
        const now = await pos();
        now.forEach((b, i) => { const d = Math.max(Math.abs(b[1] - base[i][1]), Math.abs(b[2] - base[i][2]), Math.abs(b[3] - base[i][3])); if (d > maxShift) { maxShift = d; worst = `select ${n} → ${b[0]} moves ${d.toFixed(2)}px`; } });
      }
      await page.evaluate(([p, n]) => [...document.querySelectorAll(`[data-panel="${p}"] .oc-char`)].find(b => b.textContent === n).click(), [panel, names[0]]);
      const rows = [...new Set(base.map(b => Math.round(b[2] * 10) / 10))];
      out.push(`${panel}: biggest move ${maxShift.toFixed(2)}px${worst ? ` (${worst})` : ''} | rows at y ${rows.join(', ')}`);
    }
    console.log(`${file.padEnd(16)} ${mode.name.padEnd(5)} ${out.join(' || ')} | errors ${errors.length ? errors : 'none'}`);
    await ctx.close();
  }
  await browser.close();
})();
