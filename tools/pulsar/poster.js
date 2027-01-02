/* ===== 포스터: 화면 크기에 맞게 통째로 늘리고 줄이기 =====
   가로 화면 → PC 틀(1200x848)을 화면 안에 꽉 차게, 세로 화면 → 폰 틀(506x1092)을 폭에 맞추고 남으면 위아래로 밀어서 봄 */
(function(){
  var wrap = document.querySelector('.pm-wrap'), pst = document.querySelector('.pst');
  if (!wrap || !pst) return;
  var cv = pst.querySelector('.pst-c'), sp = pst.querySelector('.pst-sp');
  function lay(){
    var W = wrap.clientWidth, H = wrap.clientHeight;
    var m = W < H;
    pst.setAttribute('data-l', m ? 'm' : 'd');
    var cw = m ? 506 : 1200, ch = m ? 1092 : 848;
    var s = m ? W / cw : Math.min(W / cw, H / ch);
    cv.style.transform = 'scale(' + s + ')';
    cv.style.left = ((W - cw * s) / 2) + 'px';
    cv.style.top = (m ? 0 : (H - ch * s) / 2) + 'px';
    sp.style.height = (m ? Math.max(H, ch * s) : H) + 'px';
    pst.classList.toggle('is-scroll', m && ch * s > H + 1);
  }
  window.__pstLayout = lay;
  window.addEventListener('resize', lay);
  lay();
})();
