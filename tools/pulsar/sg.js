const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:860},deviceScaleFactor:2});
await p.route('https://cdn.jsdelivr.net/**',r=>r.fulfill({contentType:'text/css',body:''}));
await p.goto('http://127.0.0.1:8705/tpage.html');await p.waitForTimeout(2500);
const h=await p.evaluate(()=>{const r=document.querySelector('.pm-d .hit-d').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}});
await p.mouse.click(h.x,h.y);await p.waitForTimeout(2600);await p.mouse.click(h.x,h.y);await p.waitForTimeout(3500);
const r=await p.evaluate(()=>{const a=document.querySelector('.p-s1').getBoundingClientRect(),b=document.querySelector('.p-t1').getBoundingClientRect(),c=document.querySelector('.p-s4').getBoundingClientRect();return {x:a.left-10,y:c.top-10,width:b.right-a.left+20,height:a.bottom-c.top+20}});
await p.screenshot({path:'sg.png',clip:r});await b.close();})();
