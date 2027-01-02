/* ===== 포스터: 화면 크기에 맞게 늘리고 줄이기 =====
   세로 화면 → 폰 틀(506 폭)을 폭에 맞추고, 높이는 화면에 맞게 덩어리 사이를 줄여서 스크롤 없이 한 화면에
   가로 화면 → PC 틀(높이 848)을 화면 높이에 맞추고, 화면이 옆으로 길면 남는 폭을 덩어리들 사이에 나눠서 벌려 놓음
   (왼쪽 덩어리는 살짝, 지도는 넓어지고, 오른쪽 덩어리·30 탭은 오른쪽으로 따라감) */
(function(){
  var wrap = document.querySelector('.pm-wrap'), pst = document.querySelector('.pst');
  if (!wrap || !pst) return;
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
    cv.style.transform = 'scale(' + s + ')';
    cv.style.left = ((W - cw * s) / 2) + 'px';
    cv.style.top = (m ? 0 : (H - ch * s) / 2) + 'px';
    sp.style.height = H + 'px';
    pst.classList.toggle('is-scroll', false);
  }
  /* 지도 원: 큰 별 가운데서 세 줄이 살짝씩 차례로 나타나 거의 붙어서 퍼지다가, 시간이 갈수록 줄 사이 간격이 벌어지며 사라짐 → 잠깐 쉬고 다시 (JS로만)
     RING_DELAY: 줄마다 늦게 출발하는 시간(ms), RING_SPREAD: 끝에서 줄 사이 간격 */
  var RING_MS = 2200, RING_DELAY = 170, RING_REST = 200, RING_MAX = 210, RING_MIN = 8, RING_SPREAD = 14;
  var rings = [].slice.call(cv.querySelectorAll('.p-ring')), ringOn = false, ringT0 = 0, ringVis = 1, ringHid = false;
  var mapEl = pst.querySelector('.p-map'), bgm = pst.querySelector('.p-bgm');
  /* 브금 나오는 동안엔 노래 박자에 맞춰 원이 한 줄씩만 나옴: 2박자마다 한 줄이 태어나서 다음 줄 전에 사라짐.
     매번 똑같은 시간·모양으로 일정하게(변화 없이). BEATS: 노래의 박자 자리(초), beats.py로 찾음 */
  var BEATS = __BEATS__, BEAT_EVERY = 2, BEAT_OFF = 1, BEAT_LEN = 1.4, beatK = 0, beatVis = 0;   // 2박자(약 1.4초)마다 한 줄, 사용자 영상 박자
  function beatRings(){
    var t = bgm.currentTime;
    if (beatK >= BEATS.length || BEATS[beatK] > t) beatK = 0;             // 노래가 처음으로 돌아가면 다시 찾기
    while (beatK + 1 < BEATS.length && BEATS[beatK + 1] <= t) beatK++;
    for (var i = 1; i < rings.length; i++) rings[i].setAttribute('opacity', '0');
    var k = beatK - ((beatK - BEAT_OFF) % BEAT_EVERY + BEAT_EVERY) % BEAT_EVERY;   // 2박자마다 (센 박자 쪽에서)
    var el = rings[0], q = k >= 0 && BEATS[k] <= t ? (t - BEATS[k]) / BEAT_LEN : 1;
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
  window.__pstLayout = function(){ lay(); ringStart(); };
  window.addEventListener('resize', lay);
  lay();
})();
