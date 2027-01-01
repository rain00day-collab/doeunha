/* ===== 누르면 하얗게 덮이고 → 파란 점 + 맥박 원 =====
   속도·크기는 여기 숫자만 바꾸면 돼 (ms = 1/1000초) */
(function(){
  var COVER_MS = 2300;   // 하얗게 번지는 속도(클수록 느림) — 다 덮이는 순간 다음으로 넘어감
  var DOT_MS   = 750;    // 파란 점이 떠오르는 시간
  var DOT_R    = 5.5;    // 파란 점 반지름(px)
  var IDLE_MS  = 3500;   // 이만큼 아무것도 안 건드리면 원이 퍼지기 시작
  var BEAT_MS  = 2600;   // 원이 하나씩 나오는 간격
  var RING_MS  = 7500;   // 원 하나가 퍼져나가는 시간
  var RING_W   = 1;      // 원 선 굵기(px) — 전부 같음
  var BLUE = '#4790DD', WHITE = '#FFFFFF', NS = 'http://www.w3.org/2000/svg';

  var wrap = document.querySelector('.pm-wrap'), fx = document.querySelector('.pm-fx');
  if (!wrap || !fx) return;
  var gBlob = fx.querySelector('.fx-blob'), gRing = fx.querySelector('.fx-rings'), gDot = fx.querySelector('.fx-dot');
  var lastTouch = -1e9, state = 'idle', t0 = 0, raf = 0, seed = null, rings = [], lastBeat = -1;
  var dot, dotHit, blob, arms = [], drops = [];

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
  function sineInOut(p){ return 0.5 - 0.5 * Math.cos(Math.PI * p); }
  function rnd(a, b){ return a + Math.random() * (b - a); }

  function newSeed(){
    var s = { h: [], arms: [], drops: [] };
    [[2, .07], [3, .08], [4, .06], [5, .05], [6, .035], [8, .02]].forEach(function(k){
      var dir = Math.random() < .5 ? -1 : 1;
      s.h.push({ k: k[0], a: k[1] * rnd(.7, 1.3), ph: rnd(0, 6.283),
                 w: dir * rnd(1.2, 2.6) / Math.sqrt(k[0] / 2),   // 물결이 가장자리를 따라 흘러감
                 m: rnd(1.5, 3.2), mp: rnd(0, 6.283) });          // 물결 세기도 계속 커졌다 작아졌다
    });
    s.rip = [];   // 가장자리 잔물결(화면 크기 기준) — 커져도 S자로 출렁임이 남음
    [[7, .045], [10, .03], [14, .018]].forEach(function(k){
      s.rip.push({ n: k[0] + Math.round(rnd(-1, 1)), b: k[1] * rnd(.8, 1.2), ph: rnd(0, 6.283),
                   w: (Math.random() < .5 ? -1 : 1) * rnd(2.5, 4.5), m: rnd(1.8, 3.4), mp: rnd(0, 6.283) });
    });
    var base = rnd(0, 6.283);
    for (var i = 0; i < 3; i++) s.arms.push({ ang: base + i * 2.094 + rnd(-.5, .5), len: rnd(1.3, 1.6), w: rnd(.85, 1.2), bend: rnd(-.35, .35), wob: rnd(0, 6.283) });
    for (var j = 0; j < 2; j++) s.drops.push({ ang: base + 1.05 + j * 3.14 + rnd(-.4, .4), d: rnd(1.3, 1.5), r: rnd(.045, .07), at: rnd(.15, .3) });
    return s;
  }

  /* ---- 1. 하얗게 덮기 ---- */
  function startCover(){
    if (state !== 'idle') return;
    state = 'cover'; seed = newSeed(); t0 = performance.now();
    blob = el('path', { fill: WHITE }, gBlob);
    seed.arms.forEach(function(){ arms.push(el('path', { fill: WHITE }, gBlob)); });
    seed.drops.forEach(function(){ drops.push(el('circle', { fill: WHITE, r: 0 }, gBlob)); });
    loop();
  }
  function drawCover(now){
    var p = Math.min(1, (now - t0) / COVER_MS), b = box(), c = center();
    var D = Math.hypot(b.width, b.height), F = far(c, b);
    var ripSum = 0; seed.rip.forEach(function(q){ ripSum += q.b; });
    var Rmax = F * 1.18 + ripSum * D * .5, R = Rmax * sineInOut(p), t = (now - t0) / 1000;
    var A = p < .6 ? 1 : 1 - (p - .6) / .4 * .75;             // 끝에 가까울수록 잔잔해지면서 빈틈없이 덮음
    var ripK = Math.pow(Math.min(1, R / (D * .45)), 1.6) * (p < .7 ? 1 : 1 - (p - .7) / .3 * .8);   // 작을 땐 잔물결도 작게, 끝엔 잔잔하게
    var ra = seed.rip.map(function(q){ return q.b * D * ripK * (.5 + .5 * Math.sin(q.m * t + q.mp)); });
    var N = 72, pts = [], minR = 1e9;
    var amp = seed.h.map(function(h){ return h.a * (.55 + .45 * Math.sin(h.m * t + h.mp)); });
    for (var i = 0; i < N; i++) {
      var th = i / N * 6.283, v = 0;
      seed.h.forEach(function(h, j){ v += amp[j] * Math.sin(h.k * th + h.ph + h.w * t); });
      var r = R * (1 + A * v);
      seed.rip.forEach(function(q, j){ r += ra[j] * Math.sin(q.n * th + q.ph + q.w * t); });
      pts.push([c.x + r * Math.cos(th), c.y + r * Math.sin(th)]);
      if (r < minR) minR = r;
    }
    blob.setAttribute('d', smooth(pts));
    /* 가늘게 튀어나가는 물줄기 — 점점 몸통에 삼켜짐 */
    var armOn = p < .9;
    seed.arms.forEach(function(a, i){
      if (!armOn) { arms[i].setAttribute('d', ''); return; }
      var grow = Math.min(1, p / .4), L = R * (1 + (a.len - 1) * sineInOut(grow)) + R * .05 * Math.sin(t * 2.2 + a.wob);
      var ang = a.ang + .18 * Math.sin(t * 2.4 + a.wob), ux = Math.cos(ang), uy = Math.sin(ang), nx = -uy, ny = ux, w = R * .06 * a.w, tr = R * .07 * a.w, d0 = R * .6;
      function P(d, s){ var k = (d - d0) / (L - d0), o = (a.bend + .25 * Math.sin(t * 3.1 + a.wob + k * 2)) * R * k * k * .5; return [c.x + ux * d + nx * (s + o), c.y + uy * d + ny * (s + o)]; }
      var tc = L - tr, side = [], other = [];
      // 몸통에서 나와 가늘어지는 줄기
      [[d0, 2.4], [R * .92, 1.15], [R * .92 + (tc - R * .92) * .5, .62], [tc - tr * .9, .5]].forEach(function(q){ side.push(P(q[0], w * q[1])); other.unshift(P(q[0], -w * q[1])); });
      // 끝은 둥근 물방울
      var tip = [];
      for (var j = 0; j <= 6; j++) { var an = Math.PI / 2 - j * Math.PI / 6; tip.push(P(tc + Math.sin(an) * 0 + Math.cos(an) * tr, Math.sin(an) * tr)); }
      arms[i].setAttribute('d', smooth(side.concat(tip, other)));
    });
    seed.drops.forEach(function(d, i){
      var q = Math.max(0, Math.min(1, (p - d.at) / .25));
      drops[i].setAttribute('r', f(R * d.r * sineInOut(q)));
      drops[i].setAttribute('cx', f(c.x + Math.cos(d.ang) * R * d.d));
      drops[i].setAttribute('cy', f(c.y + Math.sin(d.ang) * R * d.d));
    });
    if (p >= 1 || minR > F * 1.03) finishCover(now);   // 화면이 빈틈없이 덮이면 바로 끝
  }
  function finishCover(now){
    wrap.classList.add('is-white');
    while (gBlob.firstChild) gBlob.removeChild(gBlob.firstChild);
    arms = []; drops = [];
    state = 'dot'; t0 = now; lastBeat = -1;
    dot = el('circle', { fill: BLUE, r: 0 }, gDot);
    dotHit = el('circle', { class: 'fx-hit', fill: 'transparent', r: 26 }, gDot);
    dotHit.addEventListener('click', openPoster);
  }

  /* ---- 2. 파란 점 + 맥박 원 ---- */
  function backOut(p){ var s = 1.9; p -= 1; return 1 + p * p * ((s + 1) * p + s); }
  function drawDot(now){
    var b = box(), c = center(), age = now - t0, appear = Math.min(1, age / DOT_MS);
    var r = DOT_R * (appear < 1 ? backOut(appear) : 1);
    if (appear >= 1) {
      var quiet = now - Math.max(t0 + DOT_MS, lastTouch);          // 마지막으로 건드린 뒤 지난 시간
      if (quiet >= IDLE_MS) {
        var n = Math.floor((quiet - IDLE_MS) / BEAT_MS);
        if (n !== lastBeat) { lastBeat = n; rings.push({ t: now, el: el('circle', { fill: 'none', stroke: BLUE, 'stroke-width': RING_W, r: DOT_R }, gRing) }); }
      } else lastBeat = -1;
    }
    dot.setAttribute('cx', f(c.x)); dot.setAttribute('cy', f(c.y)); dot.setAttribute('r', Math.max(0, r).toFixed(2));
    dot.setAttribute('opacity', Math.min(1, appear * 1.6).toFixed(3));
    dotHit.setAttribute('cx', f(c.x)); dotHit.setAttribute('cy', f(c.y));
    var Rr = far(c, b) * 1.08;
    rings = rings.filter(function(o){
      var q = (now - o.t) / RING_MS;
      if (q >= 1) { o.el.parentNode.removeChild(o.el); return false; }
      var e = 1 - Math.pow(1 - q, 1.5);                            // 천천히 퍼지고, 멀리 갈수록 더 천천히
      var op = Math.min(1, q / .08) * Math.pow(1 - q, 1.2);   // 살짝 떠올랐다가 퍼지면서 사라짐
      o.el.setAttribute('cx', f(c.x)); o.el.setAttribute('cy', f(c.y));
      o.el.setAttribute('r', f(DOT_R + (Rr - DOT_R) * e));
      o.el.setAttribute('opacity', op.toFixed(3));
      return true;
    });
  }
  function openPoster(){ /* 다음 단계: 포스터 띄우기 */ }

  function loop(){
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(function tick(now){
      if (state === 'cover') drawCover(now);
      else if (state === 'dot') drawDot(now);
      raf = requestAnimationFrame(tick);
    });
  }
  function sizeFx(){ var b = box(); fx.setAttribute('viewBox', '0 0 ' + f(b.width) + ' ' + f(b.height)); }
  sizeFx(); window.addEventListener('resize', sizeFx);
  /* 화면을 건드리면(움직이기·누르기·휠) 새 원은 잠깐 멈춤 — 나와 있던 원은 자연스럽게 사라짐 */
  ['pointerdown', 'pointermove', 'touchstart', 'touchmove', 'wheel', 'keydown'].forEach(function(ev){
    window.addEventListener(ev, function(){ lastTouch = performance.now(); }, { passive: true });
  });
  document.querySelectorAll('.hit-d, .hit-m').forEach(function(h){ h.addEventListener('click', startCover); });
})();
