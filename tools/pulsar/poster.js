/* ===== 포스터: 화면 크기에 맞게 늘리고 줄이기 =====
   세로 화면 → 폰 틀(506 폭)을 폭에 맞추고, 높이는 화면에 맞게 덩어리 사이를 줄여서 스크롤 없이 한 화면에
   가로 화면 → PC 틀(높이 848)을 화면 높이에 맞추고, 화면이 옆으로 길면 남는 폭을 덩어리들 사이에 나눠서 벌려 놓음
   (왼쪽 덩어리는 살짝, 지도는 넓어지고, 오른쪽 덩어리·30 탭은 오른쪽으로 따라감) */
(function(){
  var wrap = document.querySelector('.pm-wrap'), pst = document.querySelector('.pst');
  if (!wrap || !pst) return;
  /* 카톡·트위터 같은 앱 안 브라우저의 '글자 크기'(75%·100%·125% 등)를 바꿔도 늘 100%일 때 모습 그대로:
     안드로이드 앱 안 브라우저는 글자가 든 칸만 골라 글자를 키우거나 줄여서, 글자 든 재기용 칸(폭)과 캔버스로 잰 원래 폭을 비교해 배율(TZ)을 알아냄.
     배율이 바뀌면(보는 중에 바꿔도) 글자 크기를 직접 정한 요소마다 원래 크기 ÷ 배율로 되돌리고 다시 배치. 그림(SVG) 속 글자는 안 바뀌어서 건드리지 않음 */
  var TZ = 1, tzEls = null, tzProbe = null, tzRef = 0;
  function tzMeasure(){
    if (!tzProbe) {
      tzProbe = document.createElement('div');
      tzProbe.style.cssText = 'position:absolute;left:0;top:0;width:3000px;visibility:hidden;pointer-events:none;font:400 100px Arial,sans-serif;letter-spacing:0;';
      tzProbe.innerHTML = '<span>Hamburgefonstiv gallery blue</span> Hamburgefonstiv gallery blue Hamburgefonstiv gallery blue';
      wrap.appendChild(tzProbe);
      try { var cx = document.createElement('canvas').getContext('2d'); cx.font = '400 100px Arial,sans-serif'; tzRef = cx.measureText('Hamburgefonstiv gallery blue').width; } catch (er) { tzRef = 0; }
    }
    var w = tzProbe.firstChild.getBoundingClientRect().width;
    return tzRef > 0 && w > 0 ? w / tzRef : 1;
  }
  function tzApply(z){
    if (!tzEls) {                                  // 처음 한 번: 글자 크기를 직접 정한 요소와 원래 크기 기록
      var rep = parseFloat(getComputedStyle(tzProbe.firstChild).fontSize) / 100;   // 브라우저가 잰 값에 배율이 들어가 있는지
      tzEls = [];
      [wrap].concat([].slice.call(wrap.querySelectorAll('*'))).forEach(function(e){
        if (e === tzProbe || tzProbe.contains(e) || (e.closest && e.closest('svg'))) return;
        var c = parseFloat(getComputedStyle(e).fontSize), pc = e.parentElement ? parseFloat(getComputedStyle(e.parentElement).fontSize) : 0;
        if (c && (e === wrap || Math.abs(c - pc) > .01)) tzEls.push([e, c / (rep > 1.01 || rep < .99 ? rep : 1), e.style.fontSize]);
      });
    }
    tzEls.forEach(function(t){ t[0].style.fontSize = Math.abs(z - 1) < .01 ? t[2] : (t[1] / z) + 'px'; });
    TZ = z;
  }
  (function(){ var z = tzMeasure(); if (Math.abs(z - 1) >= .02) tzApply(z); })();
  setInterval(function(){                          // 보는 중에 글자 크기를 바꿔도 바로 따라 되돌림
    var z = tzMeasure(); if (Math.abs(z - 1) < .02) z = 1;
    if (Math.abs(z - TZ) < .02) return;
    tzApply(z);
    if (window.__pstLayout && pst.classList.contains('is-open')) lay();
  }, 400);
  var cv = pst.querySelector('.pst-c'), sp = pst.querySelector('.pst-sp');
  // [덩어리, 얼마나 따라갈지(남는 폭 비율)]
  var MOVE = [['.p-logo', .1], ['.p-map', .1], ['.p-date', .6], ['.p-hall', .68], ['.p-l1', .6], ['.p-l2', .6],
              ['.p-s1', .6], ['.p-s2', .6], ['.p-s3', .6], ['.p-s4', .6], ['.p-t1', .6], ['.p-tab', 1]];
  var MAP_GROW = .3;
  // 폰: 화면 하나에 스크롤 없이 들어가게. 화면이 짧으면 틀 높이를 줄이고(최소 M_MIN), 줄인 만큼 덩어리들을 위로 당김
  var M_H = 1092, M_MIN = 860;
  var MOVE_M = [['.p-logo', .4], ['.p-intro', .4], ['.p-tab', .45], ['.p-l1', .7], ['.p-l2', .7], ['.p-date', .7], ['.p-hall', .7],
                ['.p-s1', 1], ['.p-s2', 1], ['.p-s3', 1], ['.p-s4', 1], ['.p-t1', 1]];            // 지도가 넓어지는 비율 (소개글 오른쪽 끝도 지도 따라감)
  function q(s){ return cv.querySelector(s); }
  function lay(){
    var W = wrap.clientWidth, H = wrap.clientHeight;
    var m = W < H;
    pst.setAttribute('data-l', m ? 'm' : 'd');
    var ch = m ? M_H : 848, s, cw, ex = 0, sh = 0, pad = 0;
    if (m) {
      cw = 506; s = W / cw;
      ch = H / s;
      if (ch < M_MIN) { ch = M_MIN; s = H / ch; }          // 아주 짧은 화면은 통째로 줄임(양옆 여백)
      if (ch > M_H) { pad = (ch - M_H) / 2; sh = 0; }       // 긴 화면은 가운데
      else sh = M_H - ch;
    }
    else {
      s = Math.min(W / 1200, H / ch);
      cw = Math.max(1200, Math.min(W / s, ch * 2.6));   // 아주 긴 화면은 가운데에 두고 양옆 여백
      ex = cw - 1200;
    }
    cv.style.width = cw + 'px';
    cv.style.height = ch + 'px';
    for (var k = 0; k < MOVE_M.length; k++) { var e2 = q(MOVE_M[k][0]); if (e2) e2.style.marginTop = m ? (pad - sh * MOVE_M[k][1]) + 'px' : ''; }
    // 폰이 짧을수록 표지판 묶음을 오른쪽 아래 기준으로 살짝 줄임(소개글·날짜와 안 겹치게)
    var sf = m ? .88 - .26 * Math.min(1, sh / (M_H - M_MIN)) : 1, ax = 461, ay = 1062 - sh + pad;
    ['.p-s1', '.p-s2', '.p-s3', '.p-s4', '.p-t1'].forEach(function(sel){
      var e3 = q(sel); if (!e3) return;
      if (sf === 1) { e3.style.transform = ''; return; }
      e3.style.transform = ''; e3.style.transformOrigin = '0 0';
      var x0 = e3.offsetLeft, y0 = e3.offsetTop;
      e3.style.transform = 'translate(' + ((ax + (x0 - ax) * sf) - x0) + 'px,' + ((ay + (y0 - ay) * sf) - y0) + 'px) scale(' + sf + ')';
    });
    var mp0 = q('.p-map'); if (mp0) { mp0.style.height = m ? (340 - sh * .4) + 'px' : ''; mp0.style.marginTop = m ? pad + 'px' : ''; }
    for (var i = 0; i < MOVE.length; i++) { var e = q(MOVE[i][0]); if (e) e.style.marginLeft = m ? '' : (ex * MOVE[i][1]) + 'px'; }
    var mp = q('.p-map'), it = q('.p-intro');
    if (mp) mp.style.width = m ? '' : (571 + ex * MAP_GROW) + 'px';
    if (it) it.style.marginRight = m ? '' : (ex * (1 - .1 - MAP_GROW)) + 'px';   // 소개글은 오른쪽 기준이라 틀이 넓어진 만큼 되돌림
    if (!m) {
      // ART HALL 왼쪽 끝을 넷째 줄 표지판 왼쪽 검은 줄에 맞춤 (어떤 화면 폭에서도)
      var hl = q('.p-hall'), s4 = q('.p-s4');
      if (hl && s4) hl.style.marginLeft = (parseFloat(hl.style.marginLeft) || 0) + (s4.offsetLeft - hl.offsetLeft) + 'px';
    }
    if (!m) {
      // 덩어리 묶음 전체(30 탭 빼고)가 어떤 화면 비율에서도 가운데: 맨 왼쪽·맨 오른쪽 여백을 똑같이 (블럭끼리 배치는 그대로)
      var GRP = ['.p-logo', '.p-map', '.p-intro', '.p-date', '.p-hall', '.p-l1', '.p-l2', '.p-s1', '.p-s2', '.p-s3', '.p-s4', '.p-t1'], L = 1e9, R = -1e9;
      GRP.forEach(function(sl){ var e4 = q(sl); if (!e4 || !e4.offsetWidth) return; L = Math.min(L, e4.offsetLeft); R = Math.max(R, e4.offsetLeft + e4.offsetWidth); });
      var shift = L < R ? ((cw - R) - L) / 2 : 0;
      if (shift) GRP.forEach(function(sl){
        var e5 = q(sl); if (!e5) return;
        if (sl === '.p-intro') e5.style.marginRight = (parseFloat(e5.style.marginRight) || 0) - shift + 'px';
        else e5.style.marginLeft = (parseFloat(e5.style.marginLeft) || 0) + shift + 'px';
      });
    }
    cv.style.transform = 'scale(' + s + ')';
    cv.style.left = ((W - cw * s) / 2) + 'px';
    var vsh = 0;
    if (!m) {   // 위아래도 덩어리 묶음 전체가 가운데 (눈으로 보기에)
      var Tt = 1e9, Bb = -1e9;
      ['.p-logo', '.p-map', '.p-intro', '.p-date', '.p-hall', '.p-l1', '.p-l2', '.p-s1', '.p-s2', '.p-s3', '.p-s4', '.p-t1'].forEach(function(sl){ var e6 = q(sl); if (!e6 || !e6.offsetHeight) return; Tt = Math.min(Tt, e6.offsetTop); Bb = Math.max(Bb, e6.offsetTop + e6.offsetHeight); });
      if (Tt < Bb) vsh = ((ch - Bb) + Tt) * .39 - Tt;   // 위쪽은 글 위주라 더 비어 보여서, 눈으로 가운데로 보이게 살짝 위로 (위 여백 : 아래 여백 = 39 : 61)
    }
    cv.style.top = (m ? 0 : (H - ch * s) / 2 + vsh * s) + 'px';
    if (m) {   // 폰: 덩어리 전체가 살짝 위에 붙어 보여서 아주 조금 내림 (위 여백 : 아래 여백 = 56 : 44, 화면 밖으로는 안 나감)
      var wr = wrap.getBoundingClientRect(), T2 = 1e9, B2 = -1e9;
      ['.p-map', '.p-logo', '.p-intro', '.p-tab', '.p-l1', '.p-l2', '.p-date', '.p-hall', '.p-s1', '.p-s2', '.p-s3', '.p-s4', '.p-t1'].forEach(function(sl){ var e7 = q(sl); if (!e7) return; var r7 = e7.getBoundingClientRect(); if (!r7.height) return; T2 = Math.min(T2, r7.top - wr.top); B2 = Math.max(B2, r7.bottom - wr.top); });
      if (T2 < B2) cv.style.top = Math.max(0, (T2 + (H - B2)) * .56 - T2) + 'px';
    }
    sp.style.height = H + 'px';
    pst.classList.toggle('is-scroll', false);
  }
  /* 지도 원: 큰 별 가운데서 세 줄이 살짝씩 차례로 나타나 거의 붙어서 퍼지다가, 시간이 갈수록 줄 사이 간격이 벌어지며 사라짐 → 잠깐 쉬고 다시 (JS로만)
     RING_DELAY: 줄마다 늦게 출발하는 시간(ms), RING_SPREAD: 끝에서 줄 사이 간격 */
  var RING_MS = 2200, RING_DELAY = 170, RING_REST = 200, RING_MAX = 210, RING_MIN = 8, RING_SPREAD = 14;
  var rings = [].slice.call(cv.querySelectorAll('.p-ring')), ringOn = false, ringT0 = 0, ringVis = 1, ringHid = false;
  var mapEl = pst.querySelector('.p-map'), bgm = pst.querySelector('.p-bgm');
  /* 브금 나오는 동안엔 노래 박자에 맞춰 원이 한 줄씩만 나옴: 2박자마다 한 줄이 태어나서 다음 줄 전에 사라짐.
     매번 똑같은 시간·모양으로 일정하게(변화 없이). BEATS: 원이 나올 때(초), beats.py로 찾음 */
  var BEATS = __BEATS__, BEAT_LEN = 1.4, beatK = 0, beatVis = 0;   // BEATS = 원이 나올 때(2박자마다 + 끝부분 센 소리 자리), BEAT_LEN = 한 줄이 퍼지는 시간
  // 노래 시간: 폰은 노래 위치(currentTime)가 띄엄띄엄(0.1~0.25초마다) 바뀌어서 그대로 쓰면 원이 늦게 나옴.
  // 마지막으로 바뀐 순간부터 흐른 시간을 더해서 매끄럽게 따라감 (PC처럼)
  var clkCt = -1, clkAt = 0, clkT = 0;
  function songTime(){
    var ct = bgm.currentTime, now = performance.now();
    if (ct !== clkCt) {
      var est = clkT + (now - clkAt) / 1000 * (bgm.playbackRate || 1);
      // 노래 위치가 새로 바뀐 순간: 바뀐 값이 지금 추정보다 앞서거나 크게 어긋나면(처음·되감기) 그대로 맞춤
      clkT = (clkCt < 0 || ct > est || est - ct > .35) ? ct : est; clkCt = ct; clkAt = now;
      return clkT;
    }
    if (bgm.paused) return ct;
    return Math.min(clkT + (now - clkAt) / 1000 * (bgm.playbackRate || 1), ct + .3);
  }
  function beatRings(){
    var t = songTime();
    if (beatK >= BEATS.length || BEATS[beatK] > t) beatK = 0;             // 노래가 처음으로 돌아가면 다시 찾기
    while (beatK + 1 < BEATS.length && BEATS[beatK + 1] <= t) beatK++;
    for (var i = 1; i < rings.length; i++) rings[i].setAttribute('opacity', '0');
    var el = rings[0], q = BEATS[beatK] <= t ? (t - BEATS[beatK]) / BEAT_LEN : 1;
    if (q >= 1) { el.setAttribute('opacity', '0'); return; }
    el.setAttribute('r', (RING_MIN + (RING_MAX - RING_MIN) * q).toFixed(1));   // 같은 속도로 일정하게 퍼짐
    var a = Math.min(1, q / .08) * (q > .4 ? 1 - (q - .4) / .6 : 1);
    el.setAttribute('opacity', (a * beatVis).toFixed(3));
  }
  function ringStep(now){
    if (!pst.classList.contains('is-open')) { ringOn = false; return; }
    var bgmOn = mapEl && mapEl.classList.contains('p-bgm-on') && bgm && !bgm.paused;
    // 브금 켜면: 평소 원을 0.3초 흐리며 감추고 → 박자 원으로. 끄면: 박자 원 감추고 평소 원을 가운데부터 다시
    if (bgmOn) {
      if (ringVis > 0) { ringVis = Math.max(0, ringVis - 1 / 18); ringHid = ringVis === 0; }
      else { beatVis = Math.min(1, beatVis + 1 / 18); beatRings(); requestAnimationFrame(ringStep); return; }
    } else if (ringHid) {
      if (beatVis > 0) { beatVis = Math.max(0, beatVis - 1 / 18); if (bgm) beatRings(); requestAnimationFrame(ringStep); return; }
      ringHid = false; ringVis = 1; ringT0 = now;
    }
    var cyc = RING_MS + RING_DELAY * (rings.length - 1) + RING_REST, t = (now - ringT0) % cyc;
    for (var i = 0; i < rings.length; i++) {
      var el = rings[i], q = (t - i * RING_DELAY) / RING_MS;             // 줄마다 0.17초씩 늦게 출발하고, 사라지는 것도 같은 박자로 바깥부터 차례로
      if (q <= 0 || q >= 1) { el.setAttribute('opacity', '0'); continue; }
      // 세 줄이 처음엔 거의 붙어 있다가 시간이 갈수록 간격이 벌어짐 (i=0이 바깥 줄, 안쪽 줄은 덜 멀리 가고 더 일찍 느려짐)
      var to = RING_MAX - i * RING_SPREAD, pw = 2.2 * Math.pow((RING_MAX - RING_MIN) / (to - RING_MIN), .55);   // 안쪽 줄도 너무 일찍 멈추지 않게
      var r = RING_MIN + (to - RING_MIN) * (1 - Math.pow(1 - q, pw));
      el.setAttribute('r', Math.max(1, r).toFixed(1));
      var a = Math.min(1, q / .08) * (q > .55 ? 1 - (q - .55) / .45 : 1);
      el.setAttribute('opacity', (a * ringVis).toFixed(3));
    }
    requestAnimationFrame(ringStep);
  }
  function ringStart(){
    if (ringOn || !rings.length || !pst.classList.contains('is-open')) return;
    ringOn = true; ringT0 = performance.now(); requestAnimationFrame(ringStep);
  }
  /* 브금: 지도 가운데 파란 네모를 누르면 켜지고(별 하양) 다시 누르면 꺼짐(별 검정), 켜져 있는 동안 계속 반복 */
  var BGM_VOL = .18;   // 기본 소리 크기 (0~1)
  var bgmHit = pst.querySelector('.p-bgm-hit');
  if (bgm && bgmHit) {
    bgm.volume = BGM_VOL;
    var bgmSet = function(on){ mapEl.classList.toggle('p-bgm-on', on); };
    bgmHit.addEventListener('click', function(e){
      e.preventDefault(); e.stopPropagation();
      if (bgm.paused) {
        bgm.volume = BGM_VOL; bgmSet(true);
        var pr = bgm.play(); if (pr && pr.catch) pr.catch(function(){ bgmSet(false); });
      } else { bgm.pause(); bgmSet(false); }
    });
    bgm.addEventListener('pause', function(){ bgmSet(false); });
    bgm.addEventListener('play', function(){ bgmSet(true); });
  }
  /* ===== All works 줄을 누르면: 짧은 연출 뒤에 저절로 포스터로 돌아옴 (조작할 건 없음, 다시 누르면 또 볼 수 있음) =====
     ① 포스터가 화면 위로 완전히 올라가 흰 바탕만 남음 → 잠깐 쉼 → ② 파란 종이가 한 장 팔랑… 또 한 장 팔랑… 팔랑팔랑 우르르 쌓여 화면을 다 덮음
     → 잠깐 쉼 → ③ 쿠당탕 흔들림(가장자리로 흰색이 비침) → ④ 옆에서 흰 말풍선 → ⑤ 파란 바탕이 말풍선째 위로 걷히며 포스터로 돌아옴
     종이 모양·자리는 매번 같음(SEED). 크기·위치는 화면 짧은 변 기준 비율 */
  var OOPS = { UP_MS0: 1100, WAIT1: 900, GAPS: [2100, 700, 420, 300], GAP_K: .8, GAP_MIN: 40, N: 42, FALL0: 1600, FALL1: 700, FIRST_K: 2.2, FIRST_SW: 2100, SECOND_K: 1.85, SECOND_SW: 1750,
               WAIT2: 700, SHAKE_MS: 650, WAIT3: 1300, BUB_MS: 340, HOLD_MS: 1400, IN_MS: 220, UP_MS: 1200, SEED: 7,
               TEXT: ['Sorry,', 'not open yet!'] };
  var SVGNS = 'http://www.w3.org/2000/svg', BLUE_P = '#4790DD';
  var oops = document.createElement('div');
  oops.className = 'p-oops';
  oops.style.cssText = 'position:absolute;left:0;top:0;right:0;bottom:0;z-index:6;display:none;pointer-events:auto;';
  pst.appendChild(oops);
  var oopsOn = false;
  function ease(p){ return p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; }   // 천천히 출발, 천천히 멈춤
  function easeUp(p){ return 1 - Math.pow(1 - p, 2.6); }   // 걷힐 때: 멈칫 없이 바로 출발해서 부드럽게 멈춤
  function el(tag, at){ var e = document.createElementNS(SVGNS, tag); for (var k in at) e.setAttribute(k, at[k]); return e; }
  function rng(seed){ var s = seed >>> 0; return function(){ s = (s + 0x6D2B79F5) >>> 0; var t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  // 종이 떨어지는 움직임: 왼쪽 찍고 오른쪽 찍고 크게 지그재그(진자). 가운데를 지날 때 빨리 내려가고, 양끝에서 멈칫하며 그쪽으로 기움.
  // 마지막 흔들림의 끝(속도 0인 자리)에서 그대로 내려앉음. 크기 늘었다 줄었다(젤리 느낌) 없음
  function flutter(p, q){
    var Phi = p.__sw * Math.PI * 2, ph0 = Math.PI / 2 - Phi, ph = ph0 + q * Phi, s = Math.sin(ph), c = Math.cos(ph), a = .8;
    // 내려가는 속도 ∝ (a + cos²): 거의 고르게 내려가고 양끝에서만 살짝 느려짐 (훅 내려가는 건 필요 없다고 함. 좌우 위치는 사용자 영상 속 종이처럼)
    var F = (a + .5) * q * Phi + (Math.sin(2 * ph) - Math.sin(2 * ph0)) / 4, Fn = (a + .5) * Phi - Math.sin(2 * ph0) / 4;
    var A = p.__amp * Math.min(1, .6 + q * 1.2);
    return { x: p.__dir * (A * s - p.__amp), y: -p.__fall * (1 - F / Fn), r: -p.__dir * 22 * s * Math.pow(Math.min(1, (1 - q) / .3), 1.5) };   // 그네처럼: 끝에 갈수록 그쪽이 들려 기울고 가운데선 평평 (움직이는 방향으로 기울면 까딱까딱 탱글해 보임). 마지막엔 평평하게 내려앉음
  }
  var COVER = [[.5, .88, .55, .5], [.15, .2, .62, .3], [.85, .8, .62, .2], [.5, .1, .55, .9], [.15, .82, .6, 1.0], [.85, .25, .6, 1.2], [.5, .5, .62, .7]];   // 마지막 큰 종이: 위아래 번갈아
  var CELLS = [], GRID = [1, 1];
  function makeCells(W, H, R){                                           // 화면을 N칸 정도로 고르게 나누고 순서를 섞음
    var n = OOPS.N - 2, cols = Math.max(3, Math.round(Math.sqrt(n * W / H))), rows = Math.max(3, Math.ceil(n / cols));
    GRID = [cols, rows]; CELLS = [];
    for (var y = 0; y < rows; y++) for (var x = 0; x < cols; x++) CELLS.push([x, y]);
    for (var k = CELLS.length - 1; k > 0; k--) { var m = Math.floor(R() * (k + 1)), t = CELLS[k]; CELLS[k] = CELLS[m]; CELLS[m] = t; }
  }
  function paper(W, H, S, i, R){
    var g = i / OOPS.N;
    var sz = S * (.16 + .5 * g) * (.8 + R() * .5), asp = .72 + R() * .7;
    var w = sz * Math.sqrt(asp), h = sz / Math.sqrt(asp);
    var cl = CELLS[(i - 2) % CELLS.length] || [R(), R()];                // 자리는 화면을 고르게 나눈 칸을 섞은 순서로 (아래쪽만 비어 남지 않게)
    var cx = -W * .04 + (cl[0] + .15 + R() * .7) / GRID[0] * W * 1.08, cy = -H * .04 + (cl[1] + .15 + R() * .7) / GRID[1] * H * 1.08, rot = R() * Math.PI;
    if (i >= OOPS.N) { var cv2 = COVER[i - OOPS.N]; cx = W * cv2[0]; cy = H * cv2[1]; w = h = Math.max(W, H) * cv2[2]; rot = cv2[3]; }   // 마지막 몇 장은 큰 종이로 남은 흰 틈을 덮음
    if (i === 0) { cx = W * .34; cy = H * .8; }          // 처음 두 장은 화면 아래쪽까지 떨어짐
    if (i === 1) { cx = W * .7; cy = H * .72; }
    var pts = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(function(c){
      var x = c[0] * w / 2 * (.86 + R() * .28), y = c[1] * h / 2 * (.86 + R() * .28);   // 살짝 비뚤어진 종이 (모서리는 뾰족하게)
      return [cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)];
    });
    var p = el('path', { d: 'M' + pts.map(function(q){ return q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join('L') + 'Z', fill: BLUE_P, opacity: 0 });
    p.__c = [cx, cy]; p.__h = Math.max(w, h) / 2;
    return p;
  }
  function playOops(){
    if (oopsOn) return;
    oopsOn = true;
    var W = pst.clientWidth, H = pst.clientHeight, S = Math.min(W, H), R = rng(OOPS.SEED);
    makeCells(W, H, R);
    oops.innerHTML = ''; oops.style.display = 'block'; oops.style.clipPath = oops.style.webkitClipPath = '';
    var svg = el('svg', { width: '100%', height: '100%', viewBox: '0 0 ' + W + ' ' + H, preserveAspectRatio: 'xMidYMid slice' });   // 도중에 화면 크기가 바뀌어도 꽉 채움
    svg.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;display:block;overflow:hidden;';
    oops.appendChild(svg);
    var shake = el('g', {}); svg.appendChild(shake);                       // 흔들리는 파란 층 (화면 밖으로 안 넘치게 잘라서, 흔들면 가장자리로 흰색이 비침)
    var defs = el('defs', {}); var cp = el('clipPath', { id: 'p-oops-clip' }); cp.appendChild(el('rect', { x: 0, y: 0, width: W, height: H })); defs.appendChild(cp); svg.insertBefore(defs, shake);
    var layer = el('g', { 'clip-path': 'url(#p-oops-clip)' }); shake.appendChild(layer);
    var UP0 = H > W ? OOPS.UP_MS0 * .78 : OOPS.UP_MS0;   // 폰(세로 화면)은 올라가는 게 느려 보여서 조금 빠르게
    var papers = [], t = UP0 + OOPS.WAIT1, tLand = 0;
    for (var i = 0; i < OOPS.N + COVER.length; i++) {
      var p = paper(W, H, S, i, R); p.__t = t; layer.appendChild(p); papers.push(p);
      var g = Math.min(1, i / 24), top = p.__c[1] + p.__h * .9 + S * .06;
      p.__fall = top;
      p.__dur = (OOPS.FALL0 + (OOPS.FALL1 - OOPS.FALL0) * Math.pow(g, .7)) * (.75 + .25 * Math.min(1.4, top / H)) * (i === 0 ? OOPS.FIRST_K : i === 1 ? OOPS.SECOND_K : 1);
      p.__sw = p.__dur / (i === 0 ? OOPS.FIRST_SW : i === 1 ? OOPS.SECOND_SW : 1400) * (.9 + R() * .2);   // 첫 장은 좌우로 넓은 만큼 한 번 왕복도 느리게                          // 지그재그 왕복 횟수: 모든 종이 같은 느린 박자(왕복 약 1.6초). 빠르면 탱글탱글해 보임
      p.__amp = S * (i === 0 ? .21 : .13) * (.85 + R() * .3);   // 첫 장은 좌우로 더 넓게                                // 좌우로 크게 (처음 종이도 다른 종이와 똑같이)
      p.__ph = R(); p.__dir = R() < .5 ? -1 : 1;
      p.__ox = 0;
      if (i === 0 && H > W) { p.__ox = W / 2 - p.__c[0] + p.__dir * p.__amp; }   // 폰: 첫 장은 좌우 흔들림 한가운데가 화면 가운데 (왼쪽에 치우치면 밖으로 나갔다 옴)
      tLand = Math.max(tLand, t + p.__dur);
      var gp = i < OOPS.GAPS.length ? OOPS.GAPS[i] : Math.max(OOPS.GAP_MIN, OOPS.GAPS[OOPS.GAPS.length - 1] * Math.pow(OOPS.GAP_K, i - OOPS.GAPS.length + 1));
      t += gp;
    }
    var fill = el('rect', { x: 0, y: 0, width: W, height: H, fill: BLUE_P, opacity: 0 });
    layer.appendChild(fill);
    var T_FILL = tLand + 60, T_SHAKE = tLand + OOPS.WAIT2, T_BUB = T_SHAKE + OOPS.SHAKE_MS + OOPS.WAIT3, T_IN = T_BUB + OOPS.BUB_MS + OOPS.HOLD_MS, T_UP = T_IN + OOPS.IN_MS * .75, T_END = T_UP + OOPS.UP_MS;
    // 말풍선: 사용자가 준 그림 모양 그대로(둘째 그림, 좌표 1300×910 기준, 그림에서 글자 폭 505). 글자 폭을 재서 그 비율로 크기 정함
    // 말풍선은 따로 한 장(bsvg)에 그려서, 도중에 창 크기가 바뀌면 그 화면에 맞게 다시 자리 잡음
    var bsvg = el('svg', { width: '100%', height: '100%', viewBox: '0 0 ' + W + ' ' + H });
    bsvg.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;display:block;overflow:visible;pointer-events:none;';
    oops.appendChild(bsvg);
    var bub = el('g', { opacity: 0 }); bsvg.appendChild(bub);
    var bpath = el('path', { fill: '#fff', stroke: '#000', 'stroke-linejoin': 'round' }); bub.appendChild(bpath);
    var texts = OOPS.TEXT.map(function(s){
      var tx = el('text', { 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-weight': 500, fill: '#000' });
      tx.style.fontFamily = getComputedStyle(cv).fontFamily; tx.textContent = s; bub.appendChild(tx); return tx;
    });
    var BUB_D = [['M', 243, 657], ['C', 170, 610, 138, 545, 138, 472], ['C', 138, 300, 300, 210, 633, 210], ['C', 960, 210, 1128, 300, 1128, 472],
      ['C', 1128, 640, 960, 735, 633, 735], ['C', 480, 735, 370, 716, 290, 682], ['C', 250, 710, 200, 745, 177, 754],
      ['C', 192, 737, 225, 700, 236, 680], ['C', 242, 668, 245, 660, 243, 657]];
    var k, gx, gy, tipx, tipy, curW = W, curH = H;
    function layoutBub(Wc, Hc){
      var Sc = Math.min(Wc, Hc), fs = Sc * (Hc > Wc ? .0184 : .016);   // 화면 짧은 변에 딱 비례 (화면 배율·앱 글자 크기 설정과 상관없이 늘 같은 비율). 폰은 사용자 크롬 화면에서 보던 크기(폭의 약 22%)
      texts.forEach(function(tx){ tx.setAttribute('font-size', fs.toFixed(2)); });   // 그림(SVG) 속 글자는 앱 글자 크기 설정에 안 바뀜
      var tw = fs * 5.98;                                             // 'not open yet!' 폭 (프리텐다드 500 기준). 재지 않고 계산해서 앱 글자 크기 설정에 안 흔들림
      k = tw / 505; gx = Math.max(Math.min(Wc * .07, 430 * k), 16) - 138 * k; gy = Hc * .56 - 472 * k;   // 벽에서 띄우는 거리는 말풍선 크기에 맞춰 상한 (옆으로 아주 긴 화면에서도 벽 쪽에 붙게).   // 그림(1300×910 기준) 속 말풍선 왼쪽 끝 138, 가운데 높이 472
      function P(x, y){ return (gx + x * k).toFixed(1) + ' ' + (gy + y * k).toFixed(1); }
      bpath.setAttribute('d', BUB_D.map(function(s){ var o = s[0]; for (var n = 1; n < s.length; n += 2) o += (n > 1 ? ' ' : '') + P(s[n], s[n + 1]); return o; }).join(' ') + 'Z');
      bpath.setAttribute('stroke-width', (4.2 * k).toFixed(2));
      texts.forEach(function(tx, n){ tx.setAttribute('x', (gx + 633 * k).toFixed(1)); tx.setAttribute('y', (gy + (n ? 516 : 418) * k).toFixed(1)); });
      tipx = gx + 177 * k; tipy = gy + 754 * k;
      bsvg.setAttribute('viewBox', '0 0 ' + Wc + ' ' + Hc);
    }
    layoutBub(W, H);
    var Y = H + 4, t0 = performance.now();
    function onRs(){ curW = pst.clientWidth; curH = pst.clientHeight; layoutBub(curW, curH); }   // 화면 크기는 바뀔 때만 잼 (매 프레임 재면 버벅임)
    window.addEventListener('resize', onRs);
    sp.style.willChange = 'transform';                                        // 포스터를 통째로 한 장처럼 움직여서 부드럽게
    function step(now){
      var tt = now - t0;
      // 포스터가 화면 위로 완전히 올라갔다가(흰 바탕), 끝에 다시 내려와 제자리로
      Y = curH + 4;
      var y = tt < UP0 ? Y * ease(tt / UP0) : Y;
      if (tt >= T_UP) y = Y * (1 - easeUp(Math.min(1, (tt - T_UP) / OOPS.UP_MS)));
      sp.style.transform = y ? 'translateY(' + (-y).toFixed(1) + 'px)' : '';
      for (var i = 0; i < papers.length; i++) {
        var p = papers[i], q = (tt - p.__t) / p.__dur;
        if (q <= 0) { p.setAttribute('opacity', 0); continue; }
        if (q >= 1) { if (!p.__done) { p.setAttribute('opacity', 1); if (p.__ox) p.setAttribute('transform', 'translate(' + p.__ox.toFixed(1) + ' 0)'); else p.removeAttribute('transform'); p.__done = 1; } continue; }
        var f = flutter(p, q), c = p.__c;
        p.setAttribute('opacity', Math.min(1, q / .12).toFixed(3));
        p.setAttribute('transform', 'translate(' + (c[0] + p.__ox + f.x).toFixed(1) + ' ' + (c[1] + f.y).toFixed(1) + ') rotate(' + f.r.toFixed(2) + ') translate(' + (-c[0]) + ' ' + (-c[1]) + ')');
      }
      if (tt >= T_FILL && !window.__oopsNoFill) fill.setAttribute('opacity', 1);   // 다 덮인 뒤라 바뀌는 게 안 보임(틈새 혹시 남을까 봐)
      // 쿠당탕: 파란 층이 상하좌우로 툭툭 흔들리다 잦아듦 (가장자리로 흰 바탕이 비침)
      if (tt >= T_SHAKE && tt < T_SHAKE + OOPS.SHAKE_MS) {
        // 우당탕: 탁탁 끊기는 흔들림(정해진 순서의 툭툭 위치 사이를 빠르게 오감). 출렁이는 관성(젤리 느낌) 없음
        var u = (tt - T_SHAKE) / OOPS.SHAKE_MS, A = Math.min(curW, curH) * .012 * (u < .75 ? 1 : (1 - u) / .25);   // 지금 화면 크기 기준 (도중에 창 바꿔도 흔들림이 잘리거나 작아지지 않게)
        var JX = [0, .9, -.7, .5, -1, .8, -.4, .7, -.6, .3, 0], JY = [0, -.4, .6, -.8, .3, -.5, .9, -.2, .4, -.6, 0];
        var fk = u * (JX.length - 1), k0 = Math.floor(fk), fr = fk - k0, sm = fr * fr * (3 - 2 * fr), k1 = Math.min(JX.length - 1, k0 + 1);
        var sx = JX[k0] + (JX[k1] - JX[k0]) * sm, sy = JY[k0] + (JY[k1] - JY[k0]) * sm;
        svg.style.transform = 'translate(' + (A * sx).toFixed(1) + 'px,' + (A * .55 * Math.max(1, curH / curW) * sy).toFixed(1) + 'px)';   // 파란 화면 한 장을 통째로 흔들어서 가장자리로 흰 바탕이 비침   // 폰은 화면이 세로로 길어서 상하를 그만큼 키워야 보임
      } else if (svg.style.transform) svg.style.transform = '';
      // 말풍선: 꼬리 쪽에서 쑥 부풀어 나와 살짝 넘쳤다가 말랑하게 자리 잡음
      if (tt >= T_BUB) {
        // 화면 왼쪽 아래 밖에서 대각선으로 스르륵 들어와 멈춤 → 끝날 땐 같은 대각선으로 쏙 들어감
        var b = Math.min(1, (tt - T_BUB) / OOPS.BUB_MS), D = gx + 1135 * k + 24;
        // 곡선 길(사용자 영상): 왼쪽 아래 밖에서 처음엔 옆으로 가다가 끝에서 위로 휘어 들어옴, 아주 살짝 지나쳤다 제자리
        // 나갈 땐 같은 길 거꾸로: 먼저 아래로 떨어지듯 휘었다가 왼쪽 밖으로
        var u = b < 1 ? 1 + 2 * Math.pow(b - 1, 3) + 1 * Math.pow(b - 1, 2) : 1;   // 살짝 넘쳤다 제자리 (너무 딱 멈추지도, 너무 출렁이지도 않게)
        if (tt >= T_IN) { var v = Math.min(1, (tt - T_IN) / OOPS.IN_MS); u = 1 - Math.pow(v, 2.4); }
        var P0x = -D, P0y = ((curH - (gy + 472 * k)) * .55 + 30) * .5,   /* 세로로 움직이는 폭은 절반 (길이 곡선·시간은 그대로) */ out = tt >= T_IN, Cx = P0x * (out ? .4 : .22), Cy = P0y * (out ? .66 : .92), w0 = (1 - u) * (1 - u), w1 = 2 * u * (1 - u);   // 들어올 땐 곡선 조금, 나갈 땐 거의 직선
        var dx = w0 * P0x + w1 * Cx, dy = w0 * P0y + w1 * Cy;
        bub.setAttribute('opacity', 1);
        bub.setAttribute('transform', 'translate(' + dx.toFixed(1) + ' ' + dy.toFixed(1) + ')');
      }
      // 걷히기: 파란 바탕 아래쪽 끝이 위로 올라가며 포스터가 드러남(말풍선도 같이)
      if (tt >= T_UP) {
        var cut = (curH * easeUp(Math.min(1, (tt - T_UP) / OOPS.UP_MS))).toFixed(1);
        oops.style.clipPath = oops.style.webkitClipPath = 'inset(0 0 ' + cut + 'px 0)';
      }
      if (tt < T_END) requestAnimationFrame(step);
      else { window.removeEventListener('resize', onRs); sp.style.willChange = ''; oops.style.display = 'none'; oops.innerHTML = ''; oops.style.clipPath = oops.style.webkitClipPath = ''; sp.style.transform = ''; oopsOn = false; }
    }
    requestAnimationFrame(step);
  }
  var works = cv.querySelector('.p-s1');
  if (works) works.addEventListener('click', function(e){ e.preventDefault(); playOops(); });
  window.__playOops = playOops;
  /* 누를 수 있는 곳 표시: 컴에서는 마우스를 올리면, 폰에서는 누르는 동안 살짝 작아짐 */
  /* 누를 수 있는 곳 표시: 컴에서는 마우스를 올리면, 폰에서는 누르는 동안 살짝 작아짐.
     CSS 움직임 대신 직접 그림: CSS로 움직이면 브라우저가 그 부분을 따로 떼어 그려서 옆 그림까지 미세하게 흔들리고 글자가 흐려짐 */
  function pressable(trigger, targets, opt){
    if (!trigger) return;
    targets = [].concat(targets).filter(Boolean);
    if (!targets.length) return;
    opt = opt || {};
    var MIN = opt.scale || .93, DUR = opt.ms || 300;
    var s = 1, from = 1, to = 1, t0 = 0, raf = 0, box = null;
    targets.forEach(function(t){ t.classList.add('p-press'); });
    function apply(){
      targets.forEach(function(t){
        if (t instanceof SVGGraphicsElement && !(t instanceof SVGSVGElement)) {
          if (!t.__c) { var bb = t.getBBox(); t.__c = [bb.x + bb.width / 2, bb.y + bb.height / 2]; t.__t0 = t.getAttribute('transform') || ''; }
          t.setAttribute('transform', s === 1 ? t.__t0 : (t.__t0 + ' translate(' + t.__c[0] + ' ' + t.__c[1] + ') scale(' + s.toFixed(4) + ') translate(' + (-t.__c[0]) + ' ' + (-t.__c[1]) + ')'));
        } else t.style.transform = s === 1 ? '' : 'scale(' + s.toFixed(4) + ')';
      });
    }
    function tick(now){
      var p = Math.min(1, (now - t0) / DUR), e = 1 - Math.pow(1 - p, 3);
      s = from + (to - from) * e; apply();
      raf = p < 1 ? requestAnimationFrame(tick) : 0;
    }
    function go(v){ if (v === to) return; from = s; to = v; t0 = performance.now(); if (!raf) raf = requestAnimationFrame(tick); }
    function on(){ if (!box) box = trigger.getBoundingClientRect(); targets.forEach(function(t){ t.classList.add('is-hov'); }); go(MIN); }
    function off(){ box = null; document.removeEventListener('pointermove', watch); targets.forEach(function(t){ t.classList.remove('is-hov'); }); go(1); }
    // 작아지면서 마우스가 가장자리에서 벗어났다 들어왔다 반복하면 덜덜 떨림(지진) → 처음 칸 크기 안에 마우스가 있으면 계속 작은 상태
    function watch(e){ if (!box || e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) off(); }
    trigger.addEventListener('pointerenter', function(e){ if (e.pointerType === 'mouse') on(); });
    trigger.addEventListener('pointerleave', function(e){ if (e.pointerType === 'mouse' && box) document.addEventListener('pointermove', watch); else off(); });
    trigger.addEventListener('pointerdown', on);
    trigger.addEventListener('pointerup', function(e){ if (e.pointerType !== 'mouse') off(); });
    trigger.addEventListener('pointercancel', off);
  }
  pressable(cv.querySelector('.p-bgm-hit'), cv.querySelector('.p-star'), { scale: .8, ms: 450 });   // 별: .93은 티 안 나고 .72는 확 작아진다고 함
  pressable(cv.querySelector('.p-view'), cv.querySelector('.p-view .p-view-t'));   // View는 회색 칸은 그대로, 흰 글자만 작아짐
  pressable(cv.querySelector('.p-sel'), cv.querySelector('.p-sel'));
  if (works) pressable(works, works.querySelector('svg > g'));   // All works: 그림 칸 전체(선·칸·화살표·글자)가 작아짐, 옆 View는 안 건드림
  window.__pstLayout = function(){ lay(); ringStart(); };
  window.addEventListener('resize', lay);
  lay();
})();
