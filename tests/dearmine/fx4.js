const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();
for(const dev of ['m','pc']){
 const c=await b.newContext(dev==='m'?{...devices['iPhone 13']}:{viewport:{width:1280,height:800}});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://127.0.0.1:8705/parent.html?src=page.html&w=full&css=1');await p.waitForTimeout(1200);const fr=p.frames()[1];
 const hit=await fr.evaluate(()=>{const v=[...document.querySelectorAll('svg.pm')].find(s=>getComputedStyle(s).display!=='none');const r=v.querySelector(v.classList.contains('pm-d')?'.hit-d':'.hit-m').getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}});
 await fr.evaluate(()=>{window.__ft=[];let l=0;function t(n){if(l)window.__ft.push(n-l);l=n;requestAnimationFrame(t)}requestAnimationFrame(t)});
 if(dev==='m') await p.touchscreen.tap(hit.x,hit.y); else await p.mouse.click(hit.x,hit.y);
 const t0=Date.now();const shots=[];for(let ms=80;ms<=1880;ms+=120)shots.push(ms);
 for(const ms of shots){const w=ms-(Date.now()-t0);if(w>0)await p.waitForTimeout(w);await p.screenshot({path:`d_${dev}_${ms}.png`});}
 await p.waitForTimeout(1500);await p.screenshot({path:`d_${dev}_end.png`});
 const ft=await fr.evaluate(()=>{const a=window.__ft.slice().sort((x,y)=>x-y);return a[Math.floor(a.length*.99)].toFixed(1)+'/'+a[a.length-1].toFixed(1)});
 const st=await fr.evaluate(()=>({white:document.querySelector('.pm-wrap').classList.contains('is-white'),dot:document.querySelectorAll('.fx-dot circle').length,blob:document.querySelectorAll('.fx-blob *').length}));
 console.log(dev,ft,JSON.stringify(st),errs);
 const py=`from PIL import Image, ImageDraw
ms=${JSON.stringify(shots)};sc=${dev==='m'?3:4}
ims=[Image.open(f'd_${dev}_{m}.png').convert('RGB') for m in ms];ims=[i.resize((i.width//sc,i.height//sc)) for i in ims]
w,h=ims[0].size;o=Image.new('RGB',(8*(w+4),2*(h+16)))
for i,im in enumerate(ims):
  x=(i%8)*(w+4);y=(i//8)*(h+16);o.paste(im,(x,y));ImageDraw.Draw(o).text((x+3,y+h+2),str(ms[i]),fill=(255,255,0))
o.save('d_${dev}_mont.png')`;require('fs').writeFileSync(`mk_${dev}.py`,py);
 await c.close();}
await b.close();})();
