/* ===== 누르면 물감처럼 하얗게 번지고 → 파란 점 =====
   속도·크기는 여기 숫자만 바꾸면 돼 (ms = 1/1000초) */
(function(){
  var COVER_MS = 2000;   // 하얗게 번지는 속도(클수록 느림) — 다 덮이는 순간 다음으로 넘어감
  var WOBBLE   = 1;      // 테두리 요동 빠르기(1 = 기본, 클수록 빠름)
  var WAVY     = 1;      // 테두리 굴곡 깊이(1 = 기본, 클수록 깊음)
  var DOT_WAIT = 100;    // 하얘진 뒤 흰 화면으로 머무는 시간 → 그다음 파란 점
  var DOT_MS   = 400;    // 파란 점이 또렷해지는 시간
  var DOT_K    = 3 / 860 * .75 * .9;   // 파란 점 반지름 = 화면 짧은 변 × 이 비율 (PC 2.03px: 2.25px은 크고 1.8px은 PC에서 작다고 해서 사이)
  var DOT_K_M  = .0038;
  var DROP_K   = .87 / .75;   // (비율)     // 떨어지는 방울: 점 너비에서 출발해 점의 0.87배까지 살짝만 가늘어짐 (0.75배면 점보다 좁아 핀 같고, 점 그대로면 굵게 떨어지는 것 같다고 함) // 파란 점 반지름 = 방울 머리(.75)와 평균 굵기(.525) 사이 (PC 860 높이에서 1.73px. 3px은 방울보다 넓어서 핀처럼 보였음). px로 고정하면 앱 안 브라우저(화면 폭 411)에서 크롬보다 2배 커 보였음
  var BLINK_MS = 1900;   // 또렷해진 뒤 깜빡이는 한 번(사라졌다 나타남) 시간
  var BLINK_LOW = 0;     // 깜빡일 때 제일 흐려지는 정도(0 = 완전히 사라짐)
  var BLINK_WAIT = 0;    // (안 씀)
  var BLINK_FIRST = 1000;// 또렷해진 뒤 첫 깜빡임까지 파랗게 있는 시간
  var SHAPE    = 3;      // 번지는 모양 번호(고정). 다른 숫자로 바꾸면 다른 모양
  var BLUE = '#4790DD', WHITE = '#FFFFFF', NS = 'http://www.w3.org/2000/svg';

  var wrap = document.querySelector('.pm-wrap'), fx = document.querySelector('.pm-fx');
  if (!wrap || !fx) return;
  var gBlob = fx.querySelector('.fx-blob'), gDot = fx.querySelector('.fx-dot');
  var state = 'idle', t0 = 0, raf = 0, seed = null, blob, dot, dotHit;

  function el(tag, at, parent){ var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); parent.appendChild(e); return e; }
  function box(){ return wrap.getBoundingClientRect(); }
  function dotK(W, H){ return H > W ? DOT_K_M : DOT_K; }   // 폰(세로 화면)은 점이 너무 작아 안 보여서 따로: 사용자 폰 크롬에서 괜찮던 크기(화면 폭의 약 0.76%)
  function dotR(){ var b = box(); return Math.min(b.width, b.height) * dotK(b.width, b.height); }
  /* 별 가운데 = 지금 보이는 그림의 누르는 칸 가운데 */
  function center(){
    var svgs = document.querySelectorAll('svg.pm'), b = box();
    for (var i = 0; i < svgs.length; i++) {
      if (getComputedStyle(svgs[i]).display === 'none') continue;
      var h = svgs[i].querySelector(svgs[i].classList.contains('pm-d') ? '.hit-d' : '.hit-m');
      var r = h.getBoundingClientRect();
      return { x: r.left + r.width / 2 - b.left, y: r.top + r.height / 2 - b.top };
    }
    return { x: b.width / 2, y: b.height / 2 };
  }
  function far(c, b){ return Math.max(Math.hypot(c.x, c.y), Math.hypot(b.width - c.x, c.y), Math.hypot(c.x, b.height - c.y), Math.hypot(b.width - c.x, b.height - c.y)); }
  function f(v){ return Math.round(v * 10) / 10; }
  /* 매번 같은 모양이 나오도록 정해진 순서의 숫자를 씀 */
  var rs = 1;
  function seedRnd(n){ rs = (n * 2654435761) >>> 0 || 1; }
  function rand(){ rs |= 0; rs = rs + 0x6D2B79F5 | 0; var x = Math.imul(rs ^ rs >>> 15, 1 | rs); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }
  function rnd(a, b){ return a + rand() * (b - a); }
  /* 점들을 지나는 부드러운 닫힌 곡선 */
  function smooth(pts){
    var n = pts.length, d = 'M' + f(pts[0][0]) + ' ' + f(pts[0][1]);
    for (var i = 0; i < n; i++) {
      var p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      d += 'C' + f(p1[0] + (p2[0] - p0[0]) / 6) + ' ' + f(p1[1] + (p2[1] - p0[1]) / 6) + ' ' +
                 f(p2[0] - (p3[0] - p1[0]) / 6) + ' ' + f(p2[1] - (p3[1] - p1[1]) / 6) + ' ' + f(p2[0]) + ' ' + f(p2[1]);
    }
    return d + 'Z';
  }
  /* 번지는 빠르기: 처음 톡 퍼지고, 가운데 시원하게, 끝은 살짝 늦춤 */
  function grow(p){ var a = 1 - Math.pow(1 - p, 2.6), b = .5 - .5 * Math.cos(Math.PI * p); return a * (.55 + .45 * p) + b * (.45 - .45 * p); }   // 부드럽게 시작 → 물처럼 스르르 퍼지다가 → 천천히 멈춤

  /* 테두리 물결: 여러 굵기의 물결이 제각각 다른 속도·방향으로 흐르고, 세기도 계속 바뀜 */
  function newSeed(){
    seedRnd(window.__pmShape || SHAPE);
    var s = { w: [] };
    /* 크고 부드러운 굴곡만: 큰 물결(2~4)로 전체가 크게 찌그러진 모양
       잔물결은 울퉁불퉁해 보여서 안 씀, 5 이상은 구름처럼 혹이 생겨서 아주 조금만 */
    [[2, .14], [3, .13], [4, .11], [5, .025]].forEach(function(k){
      s.w.push({ k: k[0], a: k[1] * rnd(.75, 1.25), ph: rnd(0, 6.283),
                 v: (rand() < .5 ? -1 : 1) * (k[0] < 10 ? rnd(1.1, 1.9) : rnd(2, 3.4)),   // 흐르는 속도(느긋하게)
                 m: rnd(1.2, 2.4), mp: rnd(0, 6.283) });                                         // 세기가 출렁이는 속도
    });
    return s;
  }
  function edge(th, t, amp){
    var v = 0;
    for (var j = 0; j < seed.w.length; j++) { var w = seed.w[j]; v += amp[j] * Math.sin(w.k * th + w.ph + w.v * t); }
    return v;
  }

  /* ---- 1. 하얗게 번지기 ---- */
  function startCover(){
    if (state !== 'idle') return;
    state = 'cover'; seed = newSeed(); t0 = performance.now();
    blob = el('path', { fill: WHITE }, gBlob);
    loop();
  }
  function drawCover(now){
    var p = Math.min(1, (now - t0) / COVER_MS), b = box(), c = center(), t = (now - t0) / 1000 * WOBBLE;
    var F = far(c, b), Rmax = F * 1.32, R = Math.max(6, Rmax * grow(p));
    var e = Math.min(1, p / .6), calm = .18 + 1.37 * (1 - e * e * (3 - 2 * e));   // 시작은 크게 요동, 뒤로 갈수록 잔잔하게
    var depth = .25 + .3 * e;                                      // 초반엔 물결이 약해지는 순간 없이 늘 크게
    var amp = seed.w.map(function(w){ var fine = w.k >= 10 ? .6 + .4 * calm : 1;   // 잔물결은 후반에도 조금 남김
      return w.a * WAVY * calm * fine * (1 - depth + depth * Math.sin(w.m * t + w.mp)); });
    var N = 64, pts = [], minR = 1e9;
    for (var i = 0; i < N; i++) {
      var th = i / N * 6.283;
      var r = R * Math.max(.3, 1 + edge(th, t, amp));
      pts.push([c.x + r * Math.cos(th), c.y + r * Math.sin(th)]);
      if (r < minR) minR = r;
    }
    blob.setAttribute('d', smooth(pts));
    edgeBg(pts, b);
    if (p >= 1 || minR > F * 1.03) finishCover(now);             // 화면이 빈틈없이 덮이면 바로 끝
  }
  /* 폰 브라우저의 위(상태바)·아래(주소창) 띠는 페이지 바탕색이 비침 → 흰 물감이 화면 위·아래 끝을 덮어가는 만큼 바탕색도 같이 하얘지게 (다 덮인 뒤 뚝 바뀌지 않게) */
  var bgCov = 0;
  function inPoly(x, y, P){ var c = false; for (var i = 0, j = P.length - 1; i < P.length; j = i++) { if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; } return c; }
  function edgeBg(P, b){
    var n = 0, k = 0;
    for (var i = 0; i <= 20; i++) { var x = b.width * i / 20; n += 2; if (inPoly(x, 1, P)) k++; if (inPoly(x, b.height - 1, P)) k++; }
    var v = k / n; if (v <= bgCov) return; bgCov = v;
    var m = function(a, w){ return Math.round(a + (255 - a) * w); }, col = 'rgb(' + m(0x47, v) + ',' + m(0x90, v) + ',' + m(0xDD, v) + ')';
    document.documentElement.style.background = document.body.style.background = col;
  }
  function finishCover(now){
    wrap.classList.add('is-white');
    document.documentElement.style.background = document.body.style.background = '#FFFFFF';   // 흰 화면부터는 페이지 바탕도 흰색 (창 크기 바꿀 때 파랑이 비치지 않게)
    while (gBlob.firstChild) gBlob.removeChild(gBlob.firstChild);
    state = 'dot'; t0 = now;
    dot = el('circle', { fill: BLUE, r: 0 }, gDot);
    dotHit = el('circle', { class: 'fx-hit', fill: 'transparent', r: 26 }, gDot);
    dotHit.addEventListener('click', openPoster);
  }

  /* ---- 2. 파란 점 (가만히 떠 있음) ---- */
  function drawDot(now){
    var c = center(), appear = Math.max(0, Math.min(1, (now - t0 - DOT_WAIT) / DOT_MS));
    var g = 1 - Math.pow(1 - appear, 3);                                   // 천천히 스며들듯 커짐
    dot.setAttribute('cx', f(c.x)); dot.setAttribute('cy', f(c.y));
    dot.setAttribute('r', (dotR() * (.35 + .65 * g)).toFixed(2));
    dot.setAttribute('opacity', (appear * appear * (3 - 2 * appear)).toFixed(3));
    dotHit.setAttribute('cx', f(c.x)); dotHit.setAttribute('cy', f(c.y));
    if (appear >= 1) { state = 'rest'; restT = now; }
  }
  /* 또렷해진 뒤: 부드럽게 사라졌다 나타났다 깜빡깜빡 */
  var restT = 0;
  function drawRest(now){
    var tt = now - restT - BLINK_WAIT;
    if (tt < 0) { dot.setAttribute('opacity', '1'); return; }
    // 멈추는 구간 없이 계속 부드럽게: 파랑 → 천천히 사라짐 → 천천히 나타남 (사인 곡선 하나)
    var k = ((tt - BLINK_FIRST) % BLINK_MS + BLINK_MS) % BLINK_MS / BLINK_MS;
    var v = tt < BLINK_FIRST ? 1 : .5 + .5 * Math.cos(k * Math.PI * 2);
    dot.setAttribute('opacity', (BLINK_LOW + (1 - BLINK_LOW) * v).toFixed(3));
  }
  /* ---- 3. 파란 점 누르면: 물감 방울처럼 또륵 떨어져 → 바닥에 선으로 쫙 → 잠깐 머물다 → 휙 올라가며 포스터 ---- */
  var ST_MS    = 200;    // 점이 아래로 늘어나는 시간
  var FALL_MS  = 360;    // 떨어지는 시간
  var GAP_MS   = 850;    // 점이 화면 밖으로 나간 뒤 선이 올라오기 전 흰 화면 시간
  var SPL_MS   = 300;    // 바닥에 닿아 퍼지는 시간
  var HOLD_MS  = 1000;   // 바닥에 선으로 머무는 시간
  var RISE_MS  = 1200;   // 선이 위로 올라가는 시간
  var LINE_W   = 1.4;    // 떨어지는 선 굵기(px)
  var FLOOR_W  = LINE_W; // 바닥 선 처음 굵기 = 떨어진 선 굵기 그대로
  var THIN_W   = .6;     // 바닥에 머무는 동안 더 얇아져서 달라붙어 있는 굵기(px)
  var WAVE_A = .022;     // 물결 높이(화면 짧은 변 기준)
  var EDGE_WAIT = 300;   // 선이 올라가기 시작하고 0.3초면 원래 색도 아래에서 바로 따라 차오름 (0.65·0.95초는 늦다고 함)
  var EDGE_MS = 2600;    // 원래 색이 차오르는 시간 (점점 느려짐. 3.2초보다 살짝 빠르게)
  var drip, pool, floor, pst, dropC, tint;
  function riseY(t, T4, H){                      // 선 위치 (예전 그대로: 천천히 출발 → 휙 → 살짝 늦춤)
    var q5 = Math.max(0, Math.min(1, (t - T4) / RISE_MS)), e5 = q5 < .5 ? 4 * q5 * q5 * q5 : 1 - Math.pow(-2 * q5 + 2, 3) / 2;
    return H - (H + LINE_W + 2) * e5;
  }
  /* 파랑 한 색 덮개: 파란색을 '스크린'으로 겹치면 흰색은 흰색 그대로, 나머지는 전부 같은 파랑 */
  /* 원래 색이 물 컵에 따르듯 차오름: 경계가 곧은 선 대신 길고 잔잔한 물결(울퉁불퉁 없이 큰 굴곡 하나 정도가 천천히 출렁) */
  function waveAt(x, W, A, s){
    return A * (.72 * Math.sin(Math.PI * 2 * x / (W * 1.7) + s * 2.1) + .28 * Math.sin(Math.PI * 2 * x / (W * .85) - s * 1.6 + 1.3));
  }
  function tintAt(top, base, W, H, s){
    /* 포스터를 한 장 복사해서 그 복사본의 색을 흰색 빼고 전부 우리 파랑 한 색으로 칠함(명암 없이) → 물결 모양으로 잘라 위에 얹음.
       (예전엔 필터(backdrop-filter → filter+스크린 겹침)로 바꿨는데 아이폰에서 하얗게 깨지거나 진한 보라색이 돼서, 필터 없이 색을 직접 바꿈) */
    if (tint && (tint.W !== W || tint.H !== H)) { tint.el.parentNode.removeChild(tint.el); tint = null; }   // 창 크기 바뀌면 새로 복사
    if (!tint) {
      var wrapT = document.createElement('div'), cl = pst.cloneNode(true);
      var src = [pst].concat([].slice.call(pst.querySelectorAll('*'))), dst = [cl].concat([].slice.call(cl.querySelectorAll('*')));
      var isPaint = function(v){                  // 칠해진 색인지 (흰색·투명·없음이면 그대로 둠)
        if (!v || v === 'none' || v === 'transparent') return false;
        var m = v.match(/rgba?\(([^)]+)\)/); if (!m) return v.indexOf('url(') < 0;
        var c = m[1].split(/[ ,\/]+/).map(parseFloat);
        if (c.length > 3 && c[3] === 0) return false;
        return !(c[0] >= 250 && c[1] >= 250 && c[2] >= 250);
      };
      for (var i = 0; i < src.length && i < dst.length; i++) {
        var cs = getComputedStyle(src[i]), st = dst[i].style, tg = src[i].tagName;
        if (tg === 'AUDIO' || tg === 'VIDEO') { dst[i].parentNode && dst[i].parentNode.removeChild(dst[i]); continue; }
        if (isPaint(cs.color)) st.setProperty('color', BLUE, 'important');
        if (isPaint(cs.backgroundColor)) st.setProperty('background-color', BLUE, 'important');
        ['Top', 'Right', 'Bottom', 'Left'].forEach(function(k){ if (parseFloat(cs['border' + k + 'Width']) > 0 && isPaint(cs['border' + k + 'Color'])) st.setProperty('border-' + k.toLowerCase() + '-color', BLUE, 'important'); });
        if (isPaint(cs.fill)) { st.setProperty('fill', BLUE, 'important'); st.setProperty('fill-opacity', '1', 'important'); }
        if (isPaint(cs.stroke)) { st.setProperty('stroke', BLUE, 'important'); st.setProperty('stroke-opacity', '1', 'important'); }
        if (src[i] !== pst && parseFloat(cs.opacity) > .02 && parseFloat(cs.opacity) < 1) st.setProperty('opacity', '1', 'important');   // 흐린 회색도 같은 파랑으로(명암 없이)
        if (cs.boxShadow && cs.boxShadow !== 'none') st.setProperty('box-shadow', 'none', 'important');
      }
      cl.style.clipPath = ''; cl.style.webkitClipPath = '';
      cl.setAttribute('aria-hidden', 'true');
      wrapT.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;z-index:3;pointer-events:none;overflow:hidden;';
      wrapT.appendChild(cl); pst.parentNode.appendChild(wrapT);
      tint = { el: wrapT, W: W, H: H };
    }
    top = Math.max(0, top);
    var A = Math.min(W, H) * WAVE_A, pts = ['0px ' + top.toFixed(1) + 'px', W.toFixed(1) + 'px ' + top.toFixed(1) + 'px'];
    for (var i = 32; i >= 0; i--) { var x = W * i / 32; pts.push(x.toFixed(1) + 'px ' + Math.max(top, base + waveAt(x, W, A, s)).toFixed(1) + 'px'); }
    var cp = 'polygon(' + pts.join(',') + ')';
    tint.el.style.clipPath = cp; tint.el.style.webkitClipPath = cp;
  }
  function edgeY(t, T4, H, W){                   // 물결 경계 가운데 높이: 빠르게 출발해 갈수록 느려짐, 선보다 앞서지는 않음(선 바로 뒤에 붙어 따라감)
    var A = Math.min(W, H) * WAVE_A, q = Math.max(0, Math.min(1, (t - T4 - EDGE_WAIT) / EDGE_MS)), e = 1 - Math.pow(1 - q, 1.7);
    var y = H + A - (H + 2 * A + LINE_W + 2) * e;
    return Math.max(y, riseY(t, T4, H) + LINE_W + A + 3);
  }

  function teardrop(x, yTop, yBot, r){   // 위는 둥글고 아래로 가늘어지는 물감 줄기
    var yc = yTop + r, L = Math.max(0, yBot - yc);
    return 'M' + f(x - r) + ' ' + f(yc) + 'A' + f(r) + ' ' + f(r) + ' 0 0 1 ' + f(x + r) + ' ' + f(yc) +
      'C' + f(x + r) + ' ' + f(yc + L * .28) + ' ' + f(x + .35) + ' ' + f(yc + L * .7) + ' ' + f(x) + ' ' + f(yBot) +
      'C' + f(x - .35) + ' ' + f(yc + L * .7) + ' ' + f(x - r) + ' ' + f(yc + L * .28) + ' ' + f(x - r) + ' ' + f(yc) + 'Z';
  }
  function bell(x, H, hw, h){           // 바닥에 닿아 고이는 종 모양
    if (h < .3 || hw < .3) return '';
    var s = hw / 5.5, d = 'M' + f(x - hw) + ' ' + f(H);
    for (var i = 0; i <= 28; i++) { var u = -hw + 2 * hw * i / 28; d += 'L' + f(x + u) + ' ' + f(H - h * (1 / (1 + (u / s) * (u / s)) - 1 / (1 + 30.25))); }
    return d + 'L' + f(x + hw) + ' ' + f(H) + 'Z';
  }
  function setClip(y){ var v = 'inset(' + Math.max(0, y).toFixed(1) + 'px 0 0 0)'; pst.style.clipPath = v; pst.style.webkitClipPath = v; }
  function openPoster(){
    if (state !== 'rest') return;
    pst = document.querySelector('.pst'); if (!pst) return;
    dropC = center();
    dot.parentNode.removeChild(dot); dotHit.parentNode.removeChild(dotHit);
    drip = el('path', { fill: BLUE }, gDot); pool = el('path', { fill: BLUE }, gDot);
    floor = el('rect', { fill: BLUE, x: 0, y: 0, width: 0, height: LINE_W }, gDot);
    setClip(1e5); pst.classList.add('is-open'); wrap.classList.add('is-poster');
    if (window.__pstLayout) window.__pstLayout();
    state = 'drop'; t0 = performance.now(); loop();
  }
  function drawDrop(now){
    var b = box(), Wd = b.width, H = b.height, x = dropC.x, y0 = dropC.y, t = now - t0;
    var ease = function(q){ return q * q * (3 - 2 * q); };
    // 늘어남 → 또륵 떨어져서 바닥 밖으로 빠져나감 → 잠깐 흰 화면 → 아래에서 선이 휙 올라오며 포스터
    var T1 = ST_MS, T2 = T1 + FALL_MS, T4 = T2 + GAP_MS, T5 = T4 + RISE_MS;
    var tail0 = y0 + H * .2, rD = Math.min(Wd, H) * dotK(Wd, H), DOT_R = rD * DROP_K;   // 방울 크기·모양은 예전 그대로 (점만 작아짐)
    if (t < T1) {                                      // 늘어남
      var q = t / T1;
      drip.setAttribute('d', teardrop(x, y0 - rD, y0 + (tail0 - y0) * ease(q), rD + (DOT_R * .75 - rD) * ease(q)));
    } else if (t < T2) {                               // 또륵 떨어져 화면 아래로 빠져나감 (점점 빨라짐)
      var q2 = (t - T1) / FALL_MS, e2 = q2 * q2;
      var top = (y0 - rD) + (H + 4 - (y0 - rD)) * e2, bot = tail0 + (H * 1.45 - tail0) * e2;
      drip.setAttribute('d', teardrop(x, top, bot, Math.max(LINE_W / 2, DOT_R * .75 * (1 - q2))));
    } else if (t < T4) {                               // 잠깐 흰 화면
      drip.setAttribute('d', ''); pool.setAttribute('d', '');
      floor.setAttribute('width', 0);
      if (!tint && t > T2 + 120) tintAt(0, -1e4, Wd, H, 0);   // 파랑 복사본을 흰 화면 동안 미리 만들어 둠 (선이 올라가기 시작할 때 버벅이지 않게). 높이 0으로 잘라서 안 보임
    } else if (t < T5) {                               // 아래 밖에서 선이 관성처럼 출발 → 휙 → 위에서 살짝 늦춤
      var y = riseY(t, T4, H);
      tintAt(y + LINE_W, edgeY(t, T4, H, Wd), Wd, H, (t - T4) / 1000);
      floor.setAttribute('x', 0); floor.setAttribute('width', f(Wd)); floor.setAttribute('y', f(y)); floor.setAttribute('height', f(LINE_W));
      setClip(y + LINE_W);
    } else if (t < T4 + EDGE_WAIT + EDGE_MS) {                  // 선은 다 올라감, 원래 색 경계만 마저 따라 올라옴
      if (gDot.firstChild) { setClip(0); pst.style.clipPath = ''; pst.style.webkitClipPath = ''; while (gDot.firstChild) gDot.removeChild(gDot.firstChild); }
      tintAt(0, edgeY(t, T4, H, Wd), Wd, H, (t - T4) / 1000);
    } else {
      setClip(0); pst.style.clipPath = ''; pst.style.webkitClipPath = '';
      if (tint) { tint.el.parentNode.removeChild(tint.el); tint = null; }
      while (gDot.firstChild) gDot.removeChild(gDot.firstChild);
      state = 'poster'; stopLoop();
    }
  }

  function loop(){
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(function tick(now){
      if (state === 'cover') drawCover(now);
      else if (state === 'dot') drawDot(now);
      else if (state === 'rest') drawRest(now);
      else if (state === 'drop') drawDrop(now);
      if (state === 'cover' || state === 'dot' || state === 'rest' || state === 'drop') raf = requestAnimationFrame(tick);
    });
  }
  function stopLoop(){ cancelAnimationFrame(raf); }
  /* 화면 크기가 바뀌면 점도 같이 따라감 */
  function sizeFx(){
    var b = box(); fx.setAttribute('viewBox', '0 0 ' + f(b.width) + ' ' + f(b.height));
    if (state === 'rest') { var c = center(); dot.setAttribute('cx', f(c.x)); dot.setAttribute('cy', f(c.y)); dot.setAttribute('r', dotR().toFixed(2)); dotHit.setAttribute('cx', f(c.x)); dotHit.setAttribute('cy', f(c.y)); }
  }
  sizeFx(); window.addEventListener('resize', sizeFx);
  document.querySelectorAll('.hit-d, .hit-m').forEach(function(h){ h.addEventListener('click', startCover); });
})();
