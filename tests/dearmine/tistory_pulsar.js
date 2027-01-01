const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();
for(const [n,w,h] of [['t2000',2000,1088],['t1280',1280,860],['tphone',0,0]]){
 const opt=w?{viewport:{width:w,height:h}}:{...devices['iPhone 13']};
 const c=await b.newContext(opt);const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://127.0.0.1:8705/tpage.html');await p.waitForTimeout(500);
 // 가짜 메뉴바 + 긴 내용 넣어서 숨김·스크롤 막힘 확인
 await p.evaluate(()=>{const m=document.createElement('div');m.id='menubar';m.textContent='MENU';document.body.appendChild(m);const x=document.createElement('div');x.style.height='3000px';document.body.appendChild(x);});
 await p.screenshot({path:n+'.png'});
 if(w){await p.mouse.move(w/2,h/2);await p.mouse.wheel(0,800);await p.keyboard.press('PageDown');await p.keyboard.press('Space');}
 else{const s=await c.newCDPSession(p);const tp=(type,y)=>s.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:200,y}]});await tp('touchStart',600);for(let y=580;y>100;y-=40){await tp('touchMove',y);await p.waitForTimeout(16);}await tp('touchEnd');}
 await p.waitForTimeout(500);
 const r=await p.evaluate(()=>{const v=[...document.querySelectorAll('svg.pm')].find(s=>getComputedStyle(s).display!=='none');const r=v.getBoundingClientRect();return {svg:[Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height),Math.round(r.x+r.width*(v.classList.contains('pm-d')?180.32/654:0.5))],scrollY,menubar:getComputedStyle(document.getElementById('menubar')).display}});
 console.log(n,JSON.stringify(r),errs);await c.close();}
await b.close();})();
