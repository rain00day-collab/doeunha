/* 포스터 글자 자리 얼리기: 진짜 프리텐다드로 포스터를 열어서(PC·폰 배치 둘 다) 글자 한 단어씩 자리·크기·색을 재서 JSON으로 저장.
   poster.py가 이걸로 글자를 그림(SVG) 글자로 바꿈 → 카톡·트위터 '글자 크기' 설정에 안 흔들림 (표지판 글자처럼).
   글(소개글·목록·날짜 등)이나 글자 크기·위치 CSS를 바꾸면 tools/pulsar/freeze.sh 로 다시 얼려야 함.
   쓰는 법: (HTML 글자 버전 페이지와 fonts/Pretendard-*.woff2 가 있는 폴더에서 http.server 8705) node freeze_text.js 페이지.html 출력.json */
const {chromium}=require('playwright');
const FCSS=[300,400,500,600,700,800].map((w,i)=>`@font-face{font-family:'Pretendard';font-weight:${w};src:url(http://127.0.0.1:8705/fonts/Pretendard-${['Light','Regular','Medium','SemiBold','Bold','ExtraBold'][i]}.woff2) format('woff2');}`).join('\n');
(async()=>{const b=await chromium.launch();const out={};
for(const [L,W,H,mob] of [['d',1280,860,false],['m',411,686,true]]){
const c=await b.newContext({viewport:{width:W,height:H},isMobile:mob,hasTouch:mob});const p=await c.newPage();
await p.route('https://cdn.jsdelivr.net/**',r=>r.fulfill({contentType:'text/css',body:FCSS}));
await p.goto('http://127.0.0.1:8705/'+process.argv[2]);await p.waitForTimeout(1500);
out[L]=await p.evaluate(async()=>{
  await document.fonts.ready;
  const pst=document.querySelector('.pst');pst.classList.add('is-open');window.__pstLayout&&window.__pstLayout();
  await new Promise(r=>setTimeout(r,400));
  const cv=pst.querySelector('.pst-c');const cr=cv.getBoundingClientRect();const s=cr.width/cv.offsetWidth;
  const P=(x,y)=>[(x-cr.left)/s,(y-cr.top)/s];
  const cx=document.createElement('canvas').getContext('2d');
  const blocks={logo:'.p-logo-t',intro:'.p-intro',date:'.p-date',hall:'.p-hall',l1:'.p-l1',l2:'.p-l2',tab:'.p-tab span'};
  const res={};
  for(const [k,q] of Object.entries(blocks)){
    const el=cv.querySelector(q);const keep=el.style.transform;el.style.transform='none';
    const br=el.getBoundingClientRect();const [bx,by]=P(br.left,br.top);
    const words=[];const tw=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let n;
    while((n=tw.nextNode())){
      if(n.parentElement.closest('.p-sel'))continue;
      const cs=getComputedStyle(n.parentElement);const fs=parseFloat(cs.fontSize);
      cx.font=cs.fontWeight+' '+fs+'px Pretendard';const mm=cx.measureText('Hg');const ar=mm.fontBoundingBoxAscent/(mm.fontBoundingBoxAscent+mm.fontBoundingBoxDescent);
      const re=/\S+/g;let m;
      while((m=re.exec(n.data))){
        const rg=document.createRange();rg.setStart(n,m.index);rg.setEnd(n,m.index+m[0].length);
        const r=rg.getClientRects()[0];if(!r)continue;
        const [x,y]=P(r.left,r.top);const h=r.height/s;
        words.push({t:m[0],x:+(x-bx).toFixed(2),y:+(y-by+h*ar).toFixed(2),fs,fw:cs.fontWeight,c:cs.color,ls:+(parseFloat(cs.letterSpacing)||0).toFixed(3)});
      }
    }
    let sr=null;const se=el.querySelector('.p-sel');
    if(se){const r=se.getBoundingClientRect();const [x,y]=P(r.left,r.top);sr={x:+(x-bx).toFixed(2),y:+(y-by).toFixed(2)};}
    res[k]={w:+(br.width/s).toFixed(2),h:+(br.height/s).toFixed(2),words,sel:sr};
    el.style.transform=keep;
  }
  return res;
});
await c.close();}
require('fs').writeFileSync(process.argv[3],JSON.stringify(out));console.log('saved',Object.keys(out.d).map(k=>k+':'+out.d[k].words.length).join(' '));await b.close();})();
