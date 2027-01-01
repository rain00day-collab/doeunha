const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();
for(const dev of ['pc','m']){
 const c=await b.newContext(dev==='m'?{...devices['iPhone 13']}:{viewport:{width:1280,height:800}});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://127.0.0.1:8705/parent.html?src=page.html&w=full&css=1');await p.waitForTimeout(1500);
 const fr=p.frames()[1];
 const hit=await fr.evaluate(()=>{const v=[...document.querySelectorAll('svg.pm')].find(s=>getComputedStyle(s).display!=='none');const r=v.querySelector(v.classList.contains('pm-d')?'.hit-d':'.hit-m').getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}});
 await fr.evaluate(()=>{window.__ft=[];let l=0;function t(n){if(l)window.__ft.push(n-l);l=n;requestAnimationFrame(t)}requestAnimationFrame(t)});
 if(dev==='m') await p.touchscreen.tap(hit.x,hit.y); else await p.mouse.click(hit.x,hit.y);
 const t0=Date.now();const shots=[150,400,650,900,1100,1300,1500,1650,1800,1950];
 for(const ms of shots){const w=ms-(Date.now()-t0);if(w>0)await p.waitForTimeout(w);await p.screenshot({path:`c_${dev}_${ms}.png`});}
 const ringAt=async()=>fr.evaluate(()=>document.querySelectorAll('.fx-rings circle').length);
 const log=[];for(const ms of [3000,5000,6500,8000]){const w=ms-(Date.now()-t0);if(w>0)await p.waitForTimeout(w);log.push(ms+':'+await ringAt());}
 // 건드리면 새 원 멈춤
 if(dev==='pc'){await p.mouse.move(10,10);await p.waitForTimeout(2800);const a=await ringAt();await p.mouse.move(20,20);await p.waitForTimeout(3000);log.push('touched:'+a+'→'+await ringAt());}
 await p.screenshot({path:`c_${dev}_ring.png`});
 const ft=await fr.evaluate(()=>{const a=window.__ft.slice().sort((x,y)=>x-y);return a[Math.floor(a.length*.99)].toFixed(1)+'/'+a[a.length-1].toFixed(1)});
 const dr=await fr.evaluate(()=>document.querySelector('.fx-dot circle').getAttribute('r'));
 console.log(dev,log.join(' '),'frame99/max',ft,'dot r',dr,errs);await c.close();}
await b.close();})();
