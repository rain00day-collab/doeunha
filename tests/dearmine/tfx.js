const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();
for(const dev of ['pc','m']){const c=await b.newContext(dev==='m'?{...devices['iPhone 13']}:{viewport:{width:1280,height:860}});const p=await c.newPage();const e=[];p.on('pageerror',x=>e.push(x.message));
await p.goto('http://127.0.0.1:8705/tpage.html');await p.waitForTimeout(400);
const h=await p.evaluate(()=>{const v=[...document.querySelectorAll('svg.pm')].find(s=>getComputedStyle(s).display!=='none');const r=v.querySelector(v.classList.contains('pm-d')?'.hit-d':'.hit-m').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}});
if(dev==='m')await p.touchscreen.tap(h.x,h.y);else await p.mouse.click(h.x,h.y);await p.waitForTimeout(7500);
const st=await p.evaluate(()=>{const d=document.querySelector('.fx-dot circle');return {white:document.querySelector('.pm-wrap').classList.contains('is-white'),dot:[+d.getAttribute('cx'),+d.getAttribute('cy')],rings:document.querySelectorAll('.fx-rings circle').length}});
console.log(dev,h,JSON.stringify(st),e);await c.close();}await b.close();})();
