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
     매번 똑같은 시간·모양으로 일정하게(변화 없이). BEATS: 원이 나올 때(초), beats.py로 찾음 */
  var BEATS = __BEATS__, BEAT_LEN = 1.4, beatK = 0, beatVis = 0;   // BEATS = 원이 나올 때(2박자마다 + 끝부분 센 소리 자리), BEAT_LEN = 한 줄이 퍼지는 시간
  function beatRings(){
    var t = bgm.currentTime;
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
     ① 화면이 아래로 부드럽게 내려감(진짜 스크롤 아님) → ② 파란 종이가 한 장, 또 한 장… 점점 빠르게 촤라락 쌓여 화면을 덮음
     → ③ 쿠당탕 흔들림 → ④ 옆에서 흰 말풍선 "Sorry, 오픈 전입니다!" → ⑤ 파란 바탕이 말풍선째 위로 걷히며 포스터로 돌아옴
     크기·위치는 전부 화면 짧은 변 기준 비율이라 어느 화면에서나 같은 느낌 */
  var OOPS = { DOWN_MS: 900, DOWN: .45, GAP0: 520, GAP_K: .82, GAP_MIN: 24, N: 52, FALL0: 1900, FALL1: 650, FILL_MS: 200,
               SHAKE_MS: 520, BUB_MS: 420, HOLD_MS: 1500, UP_MS: 1200, TEXT: ['Sorry,', '오픈 전입니다!'] };
  var SVGNS = 'http://www.w3.org/2000/svg';
  var oops = document.createElement('div');
  oops.className = 'p-oops';
  oops.style.cssText = 'position:absolute;left:0;top:0;right:0;bottom:0;z-index:6;display:none;pointer-events:auto;';
  pst.appendChild(oops);
  var oopsOn = false;
  function ease(p){ return p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; }   // 천천히 출발, 천천히 멈춤
  function easeOut(p){ return 1 - Math.pow(1 - p, 3); }
  // 낙엽처럼 떨어지는 움직임: 좌우 진자(흔들릴 때 기울고, 끝에서 살짝 떠오름), 종이가 기울면 납작해 보임. 끝으로 갈수록 잦아들어 제자리(변형 없음)에 딱 맞게 멈춤
  function flutter(p, q){
    var e = 1 - Math.pow(1 - q, 1.7);                       // 공기 저항처럼 처음엔 쭉, 끝엔 사뿐
    var calm = Math.pow(1 - q, 1.3);                          // 흔들림이 점점 잦아듦
    var ph = p.__ph + q * p.__sw * Math.PI * 2;
    var s = Math.sin(ph), c = Math.cos(ph);
    return {
      x: p.__dir * p.__amp * s * calm,
      y: -p.__fall * (1 - e) - p.__amp * .22 * s * s * calm,   // 좌우 끝에서 살짝 떠오름
      r: p.__dir * 24 * c * calm,                            // 흔들리는 방향으로 기울기
      sx: 1 - .18 * Math.abs(c) * calm,
      sy: 1 - .32 * Math.abs(s) * calm                        // 기울어질 때 종이가 납작하게 보임
    };
  }
  function el(tag, at){ var e = document.createElementNS(SVGNS, tag); for (var k in at) e.setAttribute(k, at[k]); return e; }
  function paper(W, H, S, i){
    var g = i / OOPS.N;
    var sz = S * (.16 + .5 * g) * (.75 + Math.random() * .6), asp = .7 + Math.random() * .8;
    var w = sz * Math.sqrt(asp), h = sz / Math.sqrt(asp);
    var cx = -W * .05 + Math.random() * W * 1.1, cy = -H * .05 + Math.random() * H * 1.1, rot = Math.random() * Math.PI;
    var pts = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(function(c){
      var x = c[0] * w / 2 * (.85 + Math.random() * .3), y = c[1] * h / 2 * (.85 + Math.random() * .3);   // 살짝 비뚤어진 종이
      return [cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)];
    });
    var d = 'M' + pts.map(function(p){ return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('L') + 'Z';
    var p = el('path', { d: d, fill: BLUE_P, stroke: BLUE_P, 'stroke-width': (S * .02).toFixed(1), 'stroke-linejoin': 'round', opacity: 0 });
    p.__c = [cx, cy]; p.__h = Math.max(w, h) / 2;
    return p;
  }
  var BLUE_P = '#4790DD';
  function playOops(){
    if (oopsOn) return;
    oopsOn = true;
    var W = pst.clientWidth, H = pst.clientHeight, S = Math.min(W, H);
    oops.innerHTML = ''; oops.style.display = 'block'; oops.style.transform = ''; oops.style.clipPath = oops.style.webkitClipPath = '';
    var svg = el('svg', { width: W, height: H, viewBox: '0 0 ' + W + ' ' + H });
    svg.style.cssText = 'position:absolute;left:0;top:0;display:block;overflow:visible;';
    oops.appendChild(svg);
    var papers = [], t = OOPS.DOWN_MS * .85, gap = OOPS.GAP0;
    var tLand = 0;
    for (var i = 0; i < OOPS.N; i++) {
      var p = paper(W, H, S, i); p.__t = t; svg.appendChild(p); papers.push(p);
      // 떨어지는 거리: 화면 위 밖에서 제자리까지. 처음 한두 장은 천천히 길게 팔랑, 갈수록 빨라짐
      var g = Math.min(1, i / 14), top = p.__c[1] + p.__h * .9 + S * .06;
      p.__fall = top;
      p.__dur = (OOPS.FALL0 + (OOPS.FALL1 - OOPS.FALL0) * Math.pow(g, .7)) * (.75 + .25 * Math.min(1.4, top / H));
      p.__sw = (i < 2 ? 2.2 : 1.6 - .8 * g) * (.85 + Math.random() * .3);   // 좌우로 몇 번 흔들릴지
      p.__amp = S * (i < 2 ? .11 : .08 - .04 * g) * (.8 + Math.random() * .4);
      p.__ph = Math.random() * Math.PI * 2; p.__dir = Math.random() < .5 ? -1 : 1;
      tLand = Math.max(tLand, t + p.__dur);
      t += gap; gap = Math.max(OOPS.GAP_MIN, gap * OOPS.GAP_K);
    }
    t = tLand;
    var fill = el('rect', { x: -W * .1, y: -H * .1, width: W * 1.2, height: H * 1.2, fill: BLUE_P, opacity: 0 });
    svg.appendChild(fill);
    var T_FILL = t, T_SHAKE = T_FILL + OOPS.FILL_MS, T_BUB = T_SHAKE + OOPS.SHAKE_MS * .55, T_UP = T_BUB + OOPS.BUB_MS + OOPS.HOLD_MS, T_END = T_UP + OOPS.UP_MS;
    // 말풍선 (화면 왼쪽, 가운데보다 살짝 아래)
    var bw = Math.max(190, Math.min(S * .62, 340)), bh = bw * .52, bx = Math.max(W * .06, 14), by = H * .56 - bh / 2;
    var bub = el('g', { opacity: 0 });
    var rx = bw / 2, ry = bh / 2, ecx = bx + rx, ecy = by + ry;
    var A1 = 124 * Math.PI / 180, A2 = 150 * Math.PI / 180, tipx = ecx - rx * 1.08, tipy = ecy + ry * 1.22;
    var ax = ecx + rx * Math.cos(A1), ay = ecy + ry * Math.sin(A1), bx2 = ecx + rx * Math.cos(A2), by2 = ecy + ry * Math.sin(A2);
    bub.appendChild(el('path', { d: 'M' + ax.toFixed(1) + ' ' + ay.toFixed(1) +
      ' Q' + (ecx - rx * .78).toFixed(1) + ' ' + (ecy + ry * 1.12).toFixed(1) + ' ' + tipx.toFixed(1) + ' ' + tipy.toFixed(1) +
      ' Q' + (ecx - rx * .86).toFixed(1) + ' ' + (ecy + ry * .92).toFixed(1) + ' ' + bx2.toFixed(1) + ' ' + by2.toFixed(1) +
      ' A' + rx.toFixed(1) + ' ' + ry.toFixed(1) + ' 0 1 1 ' + ax.toFixed(1) + ' ' + ay.toFixed(1) + 'Z',
      fill: '#fff', stroke: '#222', 'stroke-width': 1, 'stroke-linejoin': 'round' }));
    var fs = bw * .105;
    OOPS.TEXT.forEach(function(s, k){
      var tx = el('text', { x: ecx, y: ecy + (k - .5) * fs * 1.15 + fs * .36, 'text-anchor': 'middle', 'font-size': fs.toFixed(1), 'font-weight': 600, fill: '#111' });
      tx.style.fontFamily = getComputedStyle(cv).fontFamily; tx.textContent = s; bub.appendChild(tx);
    });
    svg.appendChild(bub);
    var Y = H * OOPS.DOWN, t0 = performance.now(), ox = tipx, oy = tipy;
    function step(now){
      var tt = now - t0;
      // 화면 내려가기 / 돌아오기 (포스터만 움직임)
      var y = tt < OOPS.DOWN_MS ? Y * ease(tt / OOPS.DOWN_MS) : Y;
      if (tt >= T_UP) y = Y * (1 - ease(Math.min(1, (tt - T_UP) / OOPS.UP_MS)));
      sp.style.transform = y ? 'translateY(' + (-y).toFixed(1) + 'px)' : '';
      // 종이: 화면 위에서 낙엽처럼 팔랑팔랑 좌우로 흔들리며 내려와 제자리에 사뿐히 놓임
      for (var i = 0; i < papers.length; i++) {
        var p = papers[i], q = (tt - p.__t) / p.__dur;
        if (q <= 0) { p.setAttribute('opacity', 0); continue; }
        if (q >= 1) { if (!p.__done) { p.setAttribute('opacity', 1); p.removeAttribute('transform'); p.__done = 1; } continue; }
        var f = flutter(p, q), c = p.__c;
        p.setAttribute('opacity', Math.min(1, q / .12).toFixed(3));
        p.setAttribute('transform', 'translate(' + (c[0] + f.x).toFixed(1) + ' ' + (c[1] + f.y).toFixed(1) + ') rotate(' + f.r.toFixed(2) + ') scale(' + f.sx.toFixed(4) + ' ' + f.sy.toFixed(4) + ') translate(' + (-c[0]) + ' ' + (-c[1]) + ')');
      }
      if (tt >= T_FILL) fill.setAttribute('opacity', Math.min(1, (tt - T_FILL) / OOPS.FILL_MS).toFixed(3));
      // 쿠당탕: 파란 화면 전체가 빠르게 흔들리다 잦아듦 (가장자리로 흰색이 살짝 보임)
      if (tt >= T_SHAKE && tt < T_SHAKE + OOPS.SHAKE_MS) {
        var u = (tt - T_SHAKE) / 1000, damp = Math.exp(-u * 7), A = S * .028 * damp;
        oops.style.transform = 'translate(' + (A * Math.sin(u * 2 * Math.PI * 15)).toFixed(1) + 'px,' + (A * .8 * Math.sin(u * 2 * Math.PI * 11 + 1.3)).toFixed(1) + 'px)';
      } else oops.style.transform = '';
      // 말풍선: 꼬리 쪽에서 톡 부풀어 나옴
      if (tt >= T_BUB) {
        var b = Math.min(1, (tt - T_BUB) / OOPS.BUB_MS), bs = b < 1 ? .55 + .45 * (1 + 2.2 * Math.pow(b - 1, 3) + 1.2 * Math.pow(b - 1, 2)) : 1;
        bub.setAttribute('opacity', Math.min(1, b * 2.5).toFixed(3));
        bub.setAttribute('transform', 'translate(' + ox + ' ' + oy + ') scale(' + bs.toFixed(4) + ') translate(' + (-ox) + ' ' + (-oy) + ')');
      }
      // 걷히기: 파란 바탕 아래쪽 끝이 위로 올라가며 포스터가 드러남(말풍선도 같이)
      if (tt >= T_UP) {
        var k2 = ease(Math.min(1, (tt - T_UP) / OOPS.UP_MS)), cut = (H * k2).toFixed(1);
        oops.style.clipPath = oops.style.webkitClipPath = 'inset(0 0 ' + cut + 'px 0)';
      }
      if (tt < T_END) requestAnimationFrame(step);
      else { oops.style.display = 'none'; oops.innerHTML = ''; oops.style.clipPath = oops.style.webkitClipPath = ''; sp.style.transform = ''; oopsOn = false; }
    }
    requestAnimationFrame(step);
  }
  var works = cv.querySelector('.p-s1');
  if (works) { works.style.cursor = 'pointer'; works.addEventListener('click', function(e){ e.preventDefault(); playOops(); }); }
  window.__playOops = playOops;
  window.__pstLayout = function(){ lay(); ringStart(); };
  window.addEventListener('resize', lay);
  lay();
})();
