const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();
const cases=process.argv.slice(2);
for(const cs of cases){const [n,src,w,dev]=cs.split(':');
 const opt=dev==='m'?{...devices['iPhone 13']}:{viewport:{width:1280,height:860}};
 const c=await b.newContext(opt);const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto(`http://127.0.0.1:8705/parent.html?src=${src}&w=${w||''}`);await p.waitForTimeout(1500);
 await p.screenshot({path:n+'.png'});
 const info=await p.evaluate(()=>{const f=document.querySelector('iframe');const r=f.getBoundingClientRect();return [Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)]});
 console.log(n,info,errs);await c.close();}
await b.close();})();
