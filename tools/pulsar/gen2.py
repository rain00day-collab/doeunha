import json, os
import poster
os.chdir(os.path.dirname(os.path.abspath(__file__)))
M=json.load(open('model2.json'))
def f(v): return ('%.2f'%v).rstrip('0').rstrip('.')
EXT=40   # 큰 화면에서 두 긴 선을 더 늘리는 길이(사진 좌표)
def f(v): return ('%.2f'%v).rstrip('0').rstrip('.')
def seg(px,py,dx,dy,a,b): return 'M%s %sL%s %s'%(f(px+dx*a),f(py+dy*a),f(px+dx*b),f(py+dy*b))
def tick(px,py,dx,dy,t,h):
  nx,ny=-dy,dx;cx,cy=px+dx*t,py+dy*t
  return 'M%s %sL%s %s'%(f(cx-nx*h),f(cy-ny*h),f(cx+nx*h),f(cy+ny*h))
def grp(lines,ticks,cls=''):
  c=(' class="%s"'%cls) if cls else ''
  out='<g%s>'%c
  if lines: out+='<path class="lw" stroke-width="1.05" d="%s"/>'%''.join(lines)
  if ticks: out+='<path class="tw" stroke-width="0.8" d="%s"/>'%''.join(ticks)
  return out+'</g>'
L=[];T=[];extra=''
mv={}
for m in M:
  px,py=m['p'];dx,dy=m['d'];e=m['e'];i=m['id']
  h=1.4 if i=='301b' else 2.2
  if i=='0.0': e=(3000-px)/dx          # 오른쪽 끝 너머까지
  if i=='185.37': e=(-2400-px)/dx       # 왼쪽 끝 너머까지
  segs=[];a=m['s']
  for j in range(len(m['g'])+1):
    b=m['g'][j][0] if j<len(m['g']) else e
    segs.append((a,b))
    if j<len(m['g']): a=m['g'][j][1]
  if i=='52.88':
    # 안쪽 빈 선(첫 칸) / 눈금 있는 바깥쪽
    a0,b0=segs[0]
    extra+=grp([seg(px,py,dx,dy,a0,b0)],[],'x-s')+grp([seg(px,py,dx,dy,a0,b0+EXT)],[],'x-l')
    extra+='<g class="x-mv x-mv52">'+grp([seg(px,py,dx,dy,a,b) for a,b in segs[1:]],[tick(px,py,dx,dy,t,h) for t in m['k']])+'</g>'
    mv['52']=(dx*EXT,dy*EXT); continue
  if i=='301.62':
    a0,b0=segs[0]
    extra+=grp([seg(px,py,dx,dy,a0,b0)],[],'x-s')+grp([seg(px,py,dx,dy,a0,b0+EXT)],[],'x-l')
    extra+='<g class="x-mv x-mv301">'+grp([],[tick(px,py,dx,dy,t,h) for t in m['k']])+'</g>'
    mv['301']=(dx*EXT,dy*EXT); continue
  if i=='301b':
    extra+='<g class="x-mv x-mv301">'+grp([seg(px,py,dx,dy,a,b) for a,b in segs],[tick(px,py,dx,dy,t,h) for t in m['k']])+'</g>'
    continue
  for a,b in segs: L.append(seg(px,py,dx,dy,a,b))
  for t in m['k']: T.append(tick(px,py,dx,dy,t,h))
art='<g fill="none" stroke="#FFFFFF" stroke-linecap="butt">'+grp(L,T)+extra+'</g>'+'<circle class="hit hit-d" cx="180.32" cy="239.41" r="32" fill="transparent"/><circle class="hit hit-m" cx="180.32" cy="239.41" r="52" fill="transparent"/>'
MVCSS='.x-mv52{transform:translate(%spx,%spx);}.x-mv301{transform:translate(%spx,%spx);}'%(f(mv['52'][0]),f(mv['52'][1]),f(mv['301'][0]),f(mv['301'][1]))
PCSS,PHTML=poster.build()
html='''<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>pulsar</title>
<style>
@import url('https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.css');
html,body{margin:0;padding:0;background:#4790DD;overflow:hidden;overscroll-behavior:none;}
/* 그림 칸: 화면 높이만큼. 그림은 사진 비율 그대로, 위아래 여유를 두고 가운데 (스크립트 없이 브라우저가 바로 늘리고 줄임) */
.pm-wrap{position:relative;display:flex;align-items:center;justify-content:center;width:100%;height:100vh;background:#4790DD;overflow:hidden;touch-action:none;overscroll-behavior:none;}
.pm{display:block;flex:none;height:auto;overflow:visible;}
.pm-d{width:min(100%, calc(78vh * 654 / 490));}
/* PC 그림은 더 커진 만큼 선을 조금 얇게 (화면에서 보이는 굵기는 거의 그대로) */
.pm-d .lw{stroke-width:.9px;}
.pm-d .tw{stroke-width:.7px;}
/* 가로로 긴 화면: 사진 틀을 왼쪽으로 — 별 가운데가 화면 왼쪽에서 29% 자리에 오게 (틀이 화면을 꽉 채우면 0) */
.pm-wrap{justify-content:flex-start;}
.pm-d{margin-left:max(0px, calc(29% - min(100%, calc(78vh * 654 / 490)) * 180.32 / 654));}
.pm-m{margin-left:auto;margin-right:auto;}
/* 큰 화면(마우스 쓰는 1400px 이상): 오른쪽 위 · 오른쪽 아래 긴 선을 조금 더 길게 */
.x-l{display:none;}
@media (hover:hover) and (min-width:1400px){
  .x-s{display:none;}
  .x-l{display:inline;}
  __MV__
}
.pm-m{display:none;width:min(80%, calc(66vh * 490 / 654));}
/* 별 가운데 누르는 칸 (보이지 않음) */
.hit{cursor:pointer;pointer-events:all;}
/* 마우스 커서: 사용자가 준 그림처럼 흰 삼각형(검정 테두리), 누를 수 있는 곳도 똑같이 */
html,body,.pm-wrap,.pm-wrap *{cursor:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='18' height='20' viewBox='0 0 18 20'%3E%3Cpath d='M2.2 1.5 L15.3 12.4 L8.7 17.3 Z' fill='%23fff' stroke='%23000' stroke-width='0.85' stroke-linejoin='round'/%3E%3C/svg%3E") 2 1,auto !important;}
.pm-wrap,.pm-wrap *{-webkit-tap-highlight-color:transparent;outline:none;}
/* 글·그림 선택·끌기·복사 막기 */
html,body,body *{-webkit-text-size-adjust:100% !important;text-size-adjust:100% !important;}
/* 카톡·트위터 '글자 크기' 배율 재기(사용자 다른 페이지에서 카톡으로 확인한 방법): 줄 높이 1lh ÷ 1em = 앱이 키운 배율. 포스터 글자 크기는 이걸로 나눔 */
@property --tz{syntax:"<number>";inherits:true;initial-value:1}
html{font-size:16px !important;line-height:1 !important;--tz:calc(1lh / 1em);}
html body{line-height:normal !important;}
.pm-wrap,.pm-wrap *{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-user-drag:none;}
.pm-d .hit-m,.pm-m .hit-d{display:none;}
/* 하얗게 덮는 층 · 파란 점 · 맥박 원 */
.pm-fx{position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible;pointer-events:none;z-index:3;}
.pm-fx .fx-hit{pointer-events:all;cursor:pointer;}
.pm-wrap.is-white{background:#FFFFFF;}
.pm-wrap.is-white .pm{visibility:hidden;}
.pm-wrap.is-white .hit{pointer-events:none;}
.pm-wrap.is-intro .hit{pointer-events:none;}
/* 폰(터치 화면): 90도 돌린 그림 */
@media (hover:none) and (pointer:coarse){
  .pm-d{display:none;}
  .pm-m{display:block;}
}
__PCSS__</style>
</head>
<body>
<div class="pm-wrap">
<svg class="pm pm-d" viewBox="0 0 654 490" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">__ART__</svg>
<svg class="pm pm-m" viewBox="0 0 490 654" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g transform="translate(490 0) rotate(90)">__ART__</g></svg>
<svg class="pm-fx" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g class="fx-blob"></g><g class="fx-dot"></g></svg>
__PHTML__
</div>
<script>
/* 스크롤 막기: 휠 · 터치로 밀기 · 스크롤 키 */
(function(){
  var o={passive:false};
  /* 글·그림 선택·끌기·복사·오른쪽 클릭 메뉴 막기 */
  ['selectstart','dragstart','copy','cut','contextmenu'].forEach(function(n){ document.addEventListener(n, function(e){ e.preventDefault(); }, true); });
  function stop(e){ var t=e.target; if(t&&t.closest&&t.closest('.pst.is-scroll')) return; if(e.cancelable) e.preventDefault(); }   /* 포스터를 위아래로 볼 때만 허용 */
  ['wheel','mousewheel','DOMMouseScroll','touchmove'].forEach(function(t){
    window.addEventListener(t,stop,o); document.addEventListener(t,stop,o);
  });
  var K={32:1,33:1,34:1,35:1,36:1,37:1,38:1,39:1,40:1};
  window.addEventListener('keydown',function(e){
    var t=e.target&&e.target.tagName;
    if(t==='INPUT'||t==='TEXTAREA'||t==='SELECT'||(e.target&&e.target.isContentEditable)) return;
    if(K[e.keyCode]) e.preventDefault();
  },o);
})();
__INTRO__
__FX__
__PJS__
</script>
</body>
</html>
'''.replace('__INTRO__',open('intro.js').read().strip()).replace('__FX__',open('fx.js').read().strip()).replace('__PJS__',open('poster.js').read().strip().replace('__BEATS__',open('beats.json').read().strip())).replace('__PCSS__',PCSS).replace('__PHTML__',PHTML).replace('__ART__',art).replace('__MV__',MVCSS)
open('../../dearinfo_page.html','w').write(html)
print(len(html))
