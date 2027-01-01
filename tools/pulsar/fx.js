/* ===== 누르면 물감처럼 하얗게 번지고 → 파란 점 =====
   속도·크기는 여기 숫자만 바꾸면 돼 (ms = 1/1000초) */
(function(){
  var COVER_MS = 2300;   // 하얗게 번지는 속도(클수록 느림) — 다 덮이는 순간 다음으로 넘어감
  var WOBBLE   = 1;      // 테두리 요동 빠르기(1 = 기본, 클수록 빠름)
  var WAVY     = 1;      // 테두리 굴곡 깊이(1 = 기본, 클수록 깊음)
  var DOT_MS   = 750;    // 파란 점이 떠오르는 시간
  var DOT_R    = 5.5;    // 파란 점 반지름(px)
  var BLUE = '#4790DD', WHITE = '#FFFFFF', NS = 'http://www.w3.org/2000/svg';

  var wrap = document.querySelector('.pm-wrap'), fx = document.querySelector('.pm-fx');
  if (!wrap || !fx) return;
  var gBlob = fx.querySelector('.fx-blob'), gDot = fx.querySelector('.fx-dot');
  var state = 'idle', t0 = 0, raf = 0, seed = null, blob, dot, dotHit;

  function el(tag, at, parent){ var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); parent.appendChild(e); return e; }
  function box(){ return wrap.getBoundingClientRect(); }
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
  function rnd(a, b){ return a + Math.random() * (b - a); }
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
  function grow(p){ return .5 * (.5 - .5 * Math.cos(Math.PI * p)) + .5 * (1 - (1 - p) * (1 - p)); }

  /* 테두리 물결: 여러 굵기의 물결이 제각각 다른 속도·방향으로 흐르고, 세기도 계속 바뀜 */
  function newSeed(){
    var s = { w: [] };
    [[2, .16], [3, .14], [4, .11], [5, .09], [6, .07], [8, .05], [11, .032], [15, .02]].forEach(function(k){
      s.w.push({ k: k[0], a: k[1] * rnd(.75, 1.25), ph: rnd(0, 6.283),
                 v: (Math.random() < .5 ? -1 : 1) * rnd(2.2, 4.2) * (1 + k[0] * .06),   // 흐르는 속도
                 m: rnd(3, 6.5), mp: rnd(0, 6.283) });                                   // 세기가 출렁이는 속도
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
    var F = far(c, b), Rmax = F * 1.5, R = Math.max(6, Rmax * grow(p));
    var calm = p < .7 ? 1 : 1 - (p - .7) / .3 * .5;              // 마지막에만 살짝 잔잔하게(빈틈없이 덮으려고)
    var small = Math.min(1, R / (F * .35));                      // 작을 땐 잔굴곡을 줄여서 구름처럼 오돌토돌하지 않게
    var amp = seed.w.map(function(w){ var fine = w.k >= 8 ? small * small : 1;
      return w.a * WAVY * calm * fine * (.45 + .55 * Math.sin(w.m * t + w.mp)); });
    var N = 96, pts = [], minR = 1e9;
    for (var i = 0; i < N; i++) {
      var th = i / N * 6.283;
      var r = R * Math.max(.25, 1 + edge(th, t, amp));
      pts.push([c.x + r * Math.cos(th), c.y + r * Math.sin(th)]);
      if (r < minR) minR = r;
    }
    blob.setAttribute('d', smooth(pts));
    if (p >= 1 || minR > F * 1.03) finishCover(now);             // 화면이 빈틈없이 덮이면 바로 끝
  }
  function finishCover(now){
    wrap.classList.add('is-white');
    while (gBlob.firstChild) gBlob.removeChild(gBlob.firstChild);
    state = 'dot'; t0 = now;
    dot = el('circle', { fill: BLUE, r: 0 }, gDot);
    dotHit = el('circle', { class: 'fx-hit', fill: 'transparent', r: 26 }, gDot);
    dotHit.addEventListener('click', openPoster);
  }

  /* ---- 2. 파란 점 (가만히 떠 있음) ---- */
  function backOut(p){ var s = 1.9; p -= 1; return 1 + p * p * ((s + 1) * p + s); }
  function drawDot(now){
    var c = center(), appear = Math.min(1, (now - t0) / DOT_MS);
    dot.setAttribute('cx', f(c.x)); dot.setAttribute('cy', f(c.y));
    dot.setAttribute('r', Math.max(0, DOT_R * (appear < 1 ? backOut(appear) : 1)).toFixed(2));
    dot.setAttribute('opacity', Math.min(1, appear * 1.6).toFixed(3));
    dotHit.setAttribute('cx', f(c.x)); dotHit.setAttribute('cy', f(c.y));
    if (appear >= 1) { state = 'rest'; stopLoop(); }
  }
  function openPoster(){ /* 다음 단계: 포스터 띄우기 */ }

  function loop(){
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(function tick(now){
      if (state === 'cover') drawCover(now);
      else if (state === 'dot') drawDot(now);
      if (state === 'cover' || state === 'dot') raf = requestAnimationFrame(tick);
    });
  }
  function stopLoop(){ cancelAnimationFrame(raf); }
  /* 화면 크기가 바뀌면 점도 같이 따라감 */
  function sizeFx(){
    var b = box(); fx.setAttribute('viewBox', '0 0 ' + f(b.width) + ' ' + f(b.height));
    if (state === 'rest') { var c = center(); dot.setAttribute('cx', f(c.x)); dot.setAttribute('cy', f(c.y)); dotHit.setAttribute('cx', f(c.x)); dotHit.setAttribute('cy', f(c.y)); }
  }
  sizeFx(); window.addEventListener('resize', sizeFx);
  document.querySelectorAll('.hit-d, .hit-m').forEach(function(h){ h.addEventListener('click', startCover); });
})();
