/* ===== 들어오자마자: 파란 바탕에서 선들이 가운데(별 중심)에서 바깥으로 죽죽 그어지는 시작 모션 =====
   모든 선이 동시에 출발하고, 끝나는 시간만 조금씩 다름. 제일 긴 오른쪽 가로선이 제일 늦게 완성됨.
   CSS 애니메이션 없이 JS로만. 끝나도 그어진 조각을 그대로 둠(바꿔 끼우면 선이 뚝 얇아져 보임) */
(function(){
  var DUR_MIN = 1100, DUR_MAX = 1700;   // 선마다 그어지는 시간(이 사이에서 선마다 다르게)
  var LAST_MS = 1700;                    // 제일 긴 오른쪽 가로선이 완성되는 시간(다른 선들 끝나는 때와 같이)
  var wrap = document.querySelector('.pm-wrap');
  if (!wrap) return;
  var svgs = [].slice.call(document.querySelectorAll('svg.pm'));
  var CX = 180.32, CY = 239.41;
  var seed = 11; function rnd(){ seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  var pieces = [], originals = [];
  var NS = 'http://www.w3.org/2000/svg';
  svgs.forEach(function(svg){
    [].slice.call(svg.querySelectorAll('path.lw, path.tw')).forEach(function(p){
      var d = p.getAttribute('d'), re = /M\s*(-?[\d.]+)[ ,](-?[\d.]+)\s*L\s*(-?[\d.]+)[ ,](-?[\d.]+)/g, m;
      var frag = document.createDocumentFragment();
      while ((m = re.exec(d))) {
        var x1 = +m[1], y1 = +m[2], x2 = +m[3], y2 = +m[4];
        var d1 = Math.hypot(x1 - CX, y1 - CY), d2 = Math.hypot(x2 - CX, y2 - CY);
        if (d2 < d1) { var t; t = x1; x1 = x2; x2 = t; t = y1; y1 = y2; y2 = t; t = d1; d1 = d2; d2 = t; }
        var mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
        var ang = Math.atan2(my - CY, mx - CX);
        var e = document.createElementNS(NS, 'path');
        e.setAttribute('d', 'M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2);
        e.setAttribute('stroke-width', p.getAttribute('stroke-width'));
        var len = Math.hypot(x2 - x1, y2 - y1);
        e.setAttribute('stroke-dasharray', len + ' ' + (len + 1));
        e.setAttribute('stroke-dashoffset', len);
        frag.appendChild(e);
        pieces.push({ e: e, a: d1, b: d2, len: len, ang: ang, center: d1 < 1 && len > 8 });
      }
      p.parentNode.insertBefore(frag, p);
      p.style.display = 'none';
      originals.push(p);
    });
  });
  // 가운데에서 나가는 선들 = 방향 목록. 나머지 조각(끊긴 선·눈금)은 제일 가까운 방향에 붙임
  var dirs = [];
  function adiff(a, b){ var d = Math.abs(a - b) % (2 * Math.PI); return d > Math.PI ? 2 * Math.PI - d : d; }
  pieces.forEach(function(pc){
    if (!pc.center) return;
    for (var i = 0; i < dirs.length; i++) if (adiff(dirs[i].ang, pc.ang) < .004) return;
    dirs.push({ ang: pc.ang, far: 0 });
  });
  dirs.sort(function(a, b){ return a.ang - b.ang; });
  dirs.forEach(function(r){ r.dur = DUR_MIN + (DUR_MAX - DUR_MIN) * rnd(); });
  var right = null; dirs.forEach(function(r){ if (!right || adiff(r.ang, 0) < adiff(right.ang, 0)) right = r; });
  if (right) right.dur = LAST_MS;                                       // 오른쪽 가로선도 다른 선들과 비슷하게 끝남
  pieces.forEach(function(pc){
    var best = dirs[0];
    dirs.forEach(function(r){ if (adiff(r.ang, pc.ang) < adiff(best.ang, pc.ang)) best = r; });
    pc.ray = best; best.far = Math.max(best.far, pc.b);
  });
  wrap.classList.add('is-intro');
  // 화면에 보이는 네모(그림 좌표로 바꾼 네 꼭짓점)에서 각 선이 화면 밖으로 나가는 거리
  function screenQuad(){
    var v = svgs.filter(function(s){ return s.getBoundingClientRect().width > 0; })[0];
    if (!v) return null;
    var ctm = v.querySelector('path').getScreenCTM(); if (!ctm) return null;
    var inv = ctm.inverse(), W = innerWidth, H = innerHeight;
    return [[0, 0], [W, 0], [W, H], [0, H]].map(function(c){
      var pt = v.createSVGPoint(); pt.x = c[0]; pt.y = c[1]; pt = pt.matrixTransform(inv); return [pt.x, pt.y];
    });
  }
  function exitDist(q, ang){
    if (!q) return 900;
    var dx = Math.cos(ang), dy = Math.sin(ang), best = 0;
    for (var i = 0; i < 4; i++) {
      var p1 = q[i], p2 = q[(i + 1) % 4], ex = p2[0] - p1[0], ey = p2[1] - p1[1];
      var den = dx * ey - dy * ex; if (Math.abs(den) < 1e-9) continue;
      var t = ((p1[0] - CX) * ey - (p1[1] - CY) * ex) / den, u = ((p1[0] - CX) * dy - (p1[1] - CY) * dx) / den;
      if (t > 0 && u >= 0 && u <= 1) best = Math.max(best, t);
    }
    return best + 6;
  }
  var Q = screenQuad();
  dirs.forEach(function(r){ r.reach = Math.min(r.far, exitDist(Q, r.ang)); r.base = 0; r.e0 = 0; });
  var t0 = performance.now(), running = true;
  function ease(p){ return 1 - Math.pow(1 - p, 2.4); }                  // 가운데서 빠르게 출발해 끝에서 살짝 느려짐
  function tipR(r, p){ var e = ease(p); return r.e0 >= 1 ? r.reach : r.base + (r.reach - r.base) * (e - r.e0) / (1 - r.e0); }
  // 그어지는 도중에 창 크기가 바뀌면: 새 화면 끝까지 닿도록 남은 거리를 다시 재서, 지금 선 끝에서 끊김 없이 이어서 그음
  window.addEventListener('resize', function(){
    if (!running) return;
    var q = screenQuad(), p0 = performance.now() - t0;
    dirs.forEach(function(r){
      var p = Math.min(1, p0 / r.dur), cur = tipR(r, p);
      r.base = cur; r.e0 = ease(p); r.reach = Math.max(cur, Math.min(r.far, exitDist(q, r.ang)));
    });
  });
  function step(now){
    var t = now - t0, done = true;
    for (var i = 0; i < pieces.length; i++) {
      var pc = pieces[i], r = pc.ray, p = Math.min(1, t / r.dur);
      if (p < 1) done = false;
      var R = tipR(r, p);
      var shown = Math.max(0, Math.min(pc.len, R - pc.a));
      if (p >= 1) shown = pc.len;
      pc.e.setAttribute('stroke-dashoffset', (pc.len - shown).toFixed(2));
    }
    if (!done) { requestAnimationFrame(step); return; }
    // 원래 선으로 바꿔 끼우면 PC에서 선이 '뚝' 얇아져 보여서, 그어진 조각들을 그대로 둠
    running = false;
    pieces.forEach(function(pc){ pc.e.setAttribute('stroke-dashoffset', '0'); });
    wrap.classList.remove('is-intro');
  }
  requestAnimationFrame(step);
})();
