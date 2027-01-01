const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();
for(const dev of ['m','pc'])for(let sd=1;sd<=8;sd++){
 const c=await b.newContext(dev==='m'?{...devices['iPhone 13']}:{viewport:{width:1280,height:800}});const p=await c.newPage();
 await p.goto('http://127.0.0.1:8705/tpage.html');await p.waitForTimeout(300);
 await p.evaluate(s=>window.__pmShape=s,sd);
 const h=await p.evaluate(()=>{const v=[...document.querySelectorAll('svg.pm')].find(s=>getComputedStyle(s).display!=='none');const r=v.querySelector(v.classList.contains('pm-d')?'.hit-d':'.hit-m').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}});
 if(dev==='m')await p.touchscreen.tap(h.x,h.y);else await p.mouse.click(h.x,h.y);
 const t0=Date.now();for(const ms of [120,260,400,560,720]){const w=ms-(Date.now()-t0);if(w>0)await p.waitForTimeout(w);await p.screenshot({path:`s_${dev}_${sd}_${ms}.png`});}
 await c.close();}
await b.close();})();
