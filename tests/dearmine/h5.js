const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();
for(const [n,w,h] of [['b2000',2000,1088],['b1280',1280,860],['b1000',1000,700],['bm',0,0]]){
 const opt=w?{viewport:{width:w,height:h}}:{...devices['iPhone 13']};
 const c=await b.newContext(opt);const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://127.0.0.1:8705/parent.html?src=page.html&w=full&css=1');await p.waitForTimeout(1500);
 await p.screenshot({path:n+'.png'});
 const fr=p.frames()[1];
 const r=await fr.evaluate(()=>{const v=[...document.querySelectorAll('svg.pm')].find(s=>getComputedStyle(s).display!=='none');const r=v.getBoundingClientRect();return [Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height),Math.round(r.x+r.width*180.32/654)]});
 console.log(n,'svg x,y,w,h,starX',r,errs);await c.close();}
await b.close();})();
