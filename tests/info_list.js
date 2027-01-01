// List 칸(이름 버튼 + 이름마다 내용 칸)과 Prompt 칸이 같은 모양으로, 서로 안 건드리고 동작하는지
// 사용법: 같은 폴더에 info.html(인포용)·page.html(티스토리용)·card.png(빈 카드)를 두고 8705 포트로 띄운 뒤 node tests/info_list.js [파일]
const { chromium } = require('playwright');
const FILE = process.argv[2] || 'info.html';
(async () => {
  const browser = await chromium.launch();
  let fail = 0;
  const ok = (cond, msg) => { if (!cond) fail++; console.log(`  ${cond ? 'ok ' : 'XX '} ${msg}`); };
  for (const mode of [{ name: 'PC', vp: { width: 1280, height: 860 }, touch: false }, { name: 'PHONE', vp: { width: 390, height: 760 }, touch: true }]) {
    const ctx = await browser.newContext({ viewport: mode.vp, hasTouch: mode.touch, isMobile: mode.touch });
    await ctx.route(/i\.imgur\.com\/lb6UyMI/, r => r.fulfill({ path: require('path').join(process.cwd(), 'card.png') }).catch(() => r.abort()));
    await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort());
    const page = await ctx.newPage();
    const errors = []; page.on('pageerror', e => errors.push(e.message));
    await page.goto('http://127.0.0.1:8705/' + FILE);
    const click = async sel => { if (mode.touch) await page.tap(sel); else await page.click(sel); };
    console.log(`=== ${mode.name} (${FILE})`);
    await click('.oc-savior'); await page.waitForTimeout(500);
    await click('.oc-menu-btn'); await page.waitForTimeout(300);
    await click('.oc-menu-item[data-page="list"]'); await page.waitForTimeout(500);
    const info = await page.evaluate(() => {
      const L = document.querySelector('[data-panel="list"]'), P = document.querySelector('[data-panel="prompt"]');
      const rows = {}; [...L.querySelectorAll('.oc-char')].forEach(b => { const r = b.getBoundingClientRect(); const k = Math.round(r.top); (rows[k] = rows[k] || []).push({ t: b.textContent, x: Math.round(r.left * 10) / 10, r: r.right }); });
      const rowList = Object.keys(rows).map(Number).sort((a, b) => a - b).map(k => rows[k]);
      const fs = el => getComputedStyle(el).fontSize;
      return {
        rows: rowList.map(r => r.map(b => b.t).join('  ')), colX: [0, 1, 2].map(i => [...new Set(rowList.filter(r => r[i]).map(r => r[i].x))]),
        rowGap: rowList.length > 1 ? Math.round((Object.keys(rows).map(Number).sort((a, b) => a - b)[1] - Object.keys(rows).map(Number).sort((a, b) => a - b)[0]) * 10) / 10 : 0,
        colGap: Math.round((Math.min(...rowList.filter(r => r[1]).map(r => r[1].x)) - Math.max(...rowList.map(r => r[0].r))) * 10) / 10,
        listBtnFs: fs(L.querySelector('.oc-char')), promptBtnFs: fs(P.querySelector('.oc-char')),
        listGrid: getComputedStyle(L.querySelector('.oc-char-select')).cssText || ['display', 'gridTemplateColumns', 'columnGap', 'rowGap', 'marginBottom'].map(k => getComputedStyle(L.querySelector('.oc-char-select'))[k]).join(' | '),
        promptGrid: ['display', 'gridTemplateColumns', 'columnGap', 'rowGap', 'marginBottom'].map(k => getComputedStyle(P.querySelector('.oc-char-select'))[k]).join(' | '),
        selected: [...L.querySelectorAll('.oc-char.is-selected')].map(b => b.textContent), shown: [...L.querySelectorAll('.oc-pr.is-shown')].map(b => b.dataset.pr),
        listShadow: !!L.shadowRoot, listBlockShadow: [...L.querySelectorAll('.oc-pr')].every(b => !!b.shadowRoot), aboutShadow: !!document.querySelector('[data-panel="about"]').shadowRoot,
      };
    });
    info.rows.forEach((r, i) => console.log(`  row ${i + 1}: ${r}`));
    ok(JSON.stringify(info.rows) === JSON.stringify(['@  ohnyu  zzazang', 'kit  hearts  seraphix', 'eoc  fulcrum  bluefairy', 'arch  ashpole  aftermess', 'atlas  fearless']), 'order read down each column, 3 per row');
    ok(info.colX.every(c => c.length === 1), `columns line up (x: ${info.colX.map(c => c.join('/')).join(', ')})`);
    ok(info.listBtnFs === info.promptBtnFs, `name font size same as Prompt (${info.listBtnFs} vs ${info.promptBtnFs})`);
    const lg = await page.evaluate(() => ['display', 'gridTemplateColumns', 'columnGap', 'rowGap', 'marginBottom'].map(k => getComputedStyle(document.querySelector('[data-panel="list"] .oc-char-select'))[k]).join(' | '));
    console.log(`  list grid:   ${lg}\n  prompt grid: ${info.promptGrid}  | column gap measured ${info.colGap}px`);
    ok(Math.abs(info.colGap - 10) < 0.2, 'gap between columns 10px like Prompt');
    ok(JSON.stringify(info.selected) === '["@"]' && JSON.stringify(info.shown) === '["@"]', 'starts on @');
    if (mode.touch) ok(!info.listShadow && info.listBlockShadow && info.aboutShadow, 'phone: each List content box isolated like Prompt, buttons stay clickable');
    // 칸에 글을 넣어보고 Prompt 글과 같은 크기인지
    await page.evaluate(() => { const b = document.querySelector('[data-pr="atlas"]'); (b.shadowRoot || b).querySelector('p').innerHTML = '네모, 아퀼라<br>테스트 줄'; });
    await click('[data-panel="list"] .oc-char[data-char="atlas"]'); await page.waitForTimeout(400);
    const after = await page.evaluate(() => {
      const L = document.querySelector('[data-panel="list"]'), P = document.querySelector('[data-panel="prompt"]');
      const b = L.querySelector('[data-pr="atlas"]'), p = (b.shadowRoot || b).querySelector('p');
      const pp = (P.querySelector('[data-pr="eunha"]').shadowRoot || P.querySelector('[data-pr="eunha"]')).querySelector('p');
      return { sel: [...L.querySelectorAll('.oc-char.is-selected')].map(x => x.textContent), shown: [...L.querySelectorAll('.oc-pr.is-shown')].map(x => x.dataset.pr),
        visible: p.getBoundingClientRect().height > 0, text: p.innerText, fs: getComputedStyle(p).fontSize, lh: getComputedStyle(p).lineHeight, pfs: getComputedStyle(pp).fontSize, plh: getComputedStyle(pp).lineHeight,
        promptSel: [...P.querySelectorAll('.oc-char.is-selected')].map(x => x.textContent), promptShown: [...P.querySelectorAll('.oc-pr.is-shown')].map(x => x.dataset.pr) };
    });
    ok(JSON.stringify(after.sel) === '["atlas"]' && JSON.stringify(after.shown) === '["atlas"]' && after.visible, `tap atlas → atlas box shows ("${after.text.replace('\n', ' / ')}")`);
    ok(after.fs === after.pfs && after.lh === after.plh, `content text same size as Prompt (${after.fs}/${after.lh})`);
    ok(JSON.stringify(after.promptSel) === '["eunha"]' && JSON.stringify(after.promptShown) === '["eunha"]', 'Prompt selection untouched');
    // Prompt: 잠금 풀고 yeoneun 고른 뒤 copy → Prompt 글이 복사되는지, List는 그대로인지
    await click('.oc-menu-btn'); await page.waitForTimeout(300);
    await click('.oc-menu-item[data-page="prompt"]'); await page.waitForTimeout(200);
    await page.keyboard.type('0531'); await page.waitForTimeout(500);
    const onPrompt = await page.evaluate(() => document.querySelector('.oc-wrap').dataset.page);
    ok(onPrompt === 'prompt', 'Prompt unlocks with 0531');
    await click('[data-panel="prompt"] .oc-char[data-char="yeoneun"]'); await page.waitForTimeout(300);
    await page.evaluate(() => { const orig = document.execCommand.bind(document); document.execCommand = c => { if (c === 'copy') window.__copied = document.activeElement && document.activeElement.value; return orig(c); }; });
    await click('.oc-copy'); await page.waitForTimeout(200);
    const cp = await page.evaluate(() => ({ copied: window.__copied || '', listSel: [...document.querySelectorAll('[data-panel="list"] .oc-char.is-selected')].map(x => x.textContent) }));
    ok(cp.copied.startsWith('girl, slender, pale skin, teen, cute, dark grey hair'), `copy copies the yeoneun prompt (${cp.copied.slice(0, 40)}…)`);
    ok(JSON.stringify(cp.listSel) === '["atlas"]', 'List selection untouched by Prompt');
    // 다시 List로 → 위에서부터
    await click('.oc-menu-btn'); await page.waitForTimeout(300);
    await click('.oc-menu-item[data-page="list"]'); await page.waitForTimeout(400);
    const back = await page.evaluate(() => ({ page: document.querySelector('.oc-wrap').dataset.page, top: document.querySelector('.oc-content').scrollTop }));
    ok(back.page === 'list' && back.top === 0, 'back to List from the top');
    ok(errors.length === 0, `no errors ${errors.length ? errors : ''}`);
    if (mode.name === 'PC') await page.locator('.oc-modal-wrap').screenshot({ path: process.env.SHOT || 'list_pc.png' });
    await ctx.close();
  }
  await browser.close();
  console.log(fail ? `FAILED ${fail}` : 'ALL OK');
})();
