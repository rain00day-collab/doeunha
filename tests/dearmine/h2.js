const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();
for(const [n,dev,css] of [['fpc','pc','1'],['fm','m','1'],['fpc_nocss','pc','']]){
 const opt=dev==='m'?{...devices['iPhone 13']}:{viewport:{width:1280,height:860}};
 const c=await b.newContext(opt);const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto(`http://127.0.0.1:8705/parent.html?src=page.html&w=full&css=${css}`);await p.waitForTimeout(1500);
 await p.screenshot({path:n+'.png'});
 const fr=p.frames()[1];
 if(dev==='pc'){await p.mouse.move(640,400);await p.mouse.wheel(0,600);await p.waitForTimeout(300);await p.keyboard.press('PageDown');await p.waitForTimeout(300);}
 else {await p.touchscreen.tap(200,400);}
 const r=await p.evaluate(()=>({sy:scrollY,sh:document.documentElement.scrollHeight,ih:innerHeight,fh:document.querySelector('iframe').getBoundingClientRect().height}));
 const svg=await fr.evaluate(()=>{const v=[...document.querySelectorAll('svg.pm')].find(s=>getComputedStyle(s).display!=='none');const r=v.getBoundingClientRect();return [Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)]});
 console.log(n,JSON.stringify(r),'svg',svg,errs);await c.close();}
await b.close();})();
