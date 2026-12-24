"""인포용 luvinfo_page.html로 티스토리 스킨용 luvinfo_page_tistory.html을 만든다.

두 파일은 거의 같다. 다른 곳은 세 군데뿐:
  1. 겉 틀: 티스토리 스킨에 필요한 <html>/<head>/<body>/<s_t3>와 티스토리 전용 CSS (아래 HEAD/FOOT)
  2. 배너 칸: 인포 홈이 채워주던 빈 자리(data-li-slot) 대신 tistory/banners.html의 배너 목록
  3. 배너 패널 회색 프사: 누르면 새 탭에 내 배너 이미지(MY_BANNER)만 뜨고, 옆에 작은 회색 "My Banner ←←←" 글씨
     (imgur 주소를 바로 열면 imgur가 광고 페이지로 보내서, 내 블로그 주소#mybanner 탭에서 이미지만 보여줌)
  4. 배너 칸 스크롤: PC 휠·폰 손가락 모두 인포처럼 부드럽게 미끄러지게 (FOOT 스크립트)
인포용을 고친 뒤 이 스크립트를 다시 돌리면 티스토리용에도 그대로 반영된다.
"""
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
SLOT = '<div class="oc-banner-slot" data-li-slot="bn"></div>'
AVATAR = '<div class="oc-banner-avatar"></div>'
MY_BANNER = 'https://i.imgur.com/eRklrp4.png'   # 회색 프사를 누르면 열리는 내 배너 (바꾸려면 여기)

HEAD = """<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>[##_title_##]</title>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<style>
/* ===== 티스토리 전용 (인포용엔 없음) — 아래 인포용 CSS보다 먼저 읽혀서, 같은 걸 덮을 땐 앞에 html을 붙임 ===== */
/* 화면 딱 한 장: 바깥 여백·스크롤 없음. 바탕은 카드 뒤 회색과 같은 색 (바꾸려면 여기) */
html, body { margin: 0; padding: 0; overflow: hidden; background: #efeff0; }
html .oc-wrap-outer { box-sizing: border-box; }
@supports (height: 100dvh) { html .oc-wrap-outer { height: 100dvh; } }
/* 티스토리가 오른쪽 위에 붙이는 메뉴바 숨김 (보이게 하려면 이 줄 지우기) */
#menubar { display: none !important; }
/* 배너: 칸 너비에 맞춰 위에서부터 쌓임, 많으면 칸 안에서 스크롤 */
.oc-banner-list { display: flex; flex-direction: column; gap: calc(6px * var(--u, 1)); }
.oc-banner-list .oc-bn { display: block; line-height: 0; }
.oc-banner-list .oc-bn img { display: block; width: 100%; height: auto; }
/* 배너가 페이지 안에 있으니 닫힐 때 먼저 숨길 필요 없음 → 카드랑 같이 사라짐 */
html .oc-banner-frame.is-off .oc-banner-scroll { display: block; }
/* 회색 프사 = 내 배너 링크, 옆에 작은 회색 글씨 "My / Banner / ←←←" (Banner 제목과 같은 색, 9px, 줄끼리 왼쪽 정렬)
   세 줄 덩어리 가운데 = 아랫줄 두 번째 아이콘(메일) 가운데: 여백 14 + 아이콘 50 + 간격 10 + 반 25 = 99
   (프리텐다드로 잰 값) 글자 잉크가 상자보다 0.03em 오른쪽이라 그만큼 왼쪽으로,
   맨 아래 화살표 줄이 가늘어서 덩어리가 위로 떠 보이니 0.1em 아래로 */
html .oc-banner-user { position: relative; }
.oc-my-banner { display: block; width: max-content; border-radius: 50%; }
.oc-my-banner-label { position: absolute; top: 50%; left: calc(99px * var(--u, 1)); transform: translate(calc(-50% - 0.03em), calc(-50% + 0.1em)); text-align: left; white-space: nowrap; color: #8b8b8b; font-size: calc(9px * var(--u, 1)); line-height: 1.3; font-weight: 400; letter-spacing: 0; }
</style>
</head>
<body id="[##_body_id_##]">
<s_t3>
<!-- ===== 여기부터 인포용 HTML과 같음 (배너 칸만 다름) ===== -->
"""

FOOT = """
<!-- ===== 여기까지 ===== -->
<script>
/* ===== 티스토리 전용: 회색 프사(내 배너) =====
   imgur 주소를 바로 열면 imgur가 이미지 대신 광고 페이지로 보내서,
   내 블로그 주소에 #mybanner 를 붙인 새 탭을 열고 그 탭에선 페이지 대신 배너 이미지만 보여줌.
   (주소창은 블로그 주소지만, 이미지를 PC는 우클릭 '이미지 주소 복사', 폰은 꾹 눌러 '링크 주소 복사'하면 imgur 주소)
   ※ 티스토리는 스크립트 안 글자라도 바디·헤드 같은 태그 모양이 있으면 진짜 태그로 읽으니 그런 글자는 쓰지 않음 */
(function() {
  var a = document.querySelector('.oc-my-banner');
  if (!a) return;
  var src = a.href;
  function showViewer(closable) {
    var v = document.createElement('div');
    v.style.cssText = 'position:fixed;top:0;right:0;bottom:0;left:0;z-index:2147483647;background:#0e0e0e;display:flex;align-items:center;justify-content:center';
    var link = document.createElement('a');   // 이미지를 자기 주소 링크로 감싸서 폰에서도 주소 복사 가능
    link.href = src;
    link.style.cssText = 'display:block;max-width:100%';
    link.addEventListener('click', function(ev) { ev.preventDefault(); ev.stopPropagation(); });
    var img = document.createElement('img');
    img.alt = 'My Banner';
    img.style.cssText = 'display:block;max-width:100%;height:auto';
    img.src = src;
    link.appendChild(img);
    v.appendChild(link);
    document.body.appendChild(v);
    if (closable) v.addEventListener('click', function() { v.parentNode.removeChild(v); });
    return v;
  }
  if (location.hash === '#mybanner') {
    // 새 탭: 페이지는 숨기고 이미지만
    var page = document.querySelector('.oc-wrap-outer');
    if (page) page.style.display = 'none';
    document.title = 'My Banner';
    showViewer(false);
    return;
  }
  a.addEventListener('click', function(e) {
    e.preventDefault();
    var w = window.open(location.pathname + location.search + '#mybanner', '_blank');
    if (!w) showViewer(true);   // 새 탭이 막히면 이 화면 위에 띄우고, 바탕 누르면 닫힘
  });
})();
/* ===== 티스토리 전용: 배너 칸 스크롤을 인포처럼 부드럽게 (PC 휠 + 폰 손가락) =====
   인포에선 홈이 칸을 scrollBy로 움직여서 인포용 코드가 그걸 부드럽게 이어주고, 폰은 손 뗀 뒤 관성까지 줬는데,
   티스토리는 브라우저가 칸을 바로 움직여서 그 코드를 안 거침
   → 휠 한 칸·손가락 움직임을 scrollBy로 넘겨서 인포와 같은 부드러움·관성을 씀 */
(function() {
  var box = document.querySelector('.oc-banner-scroll');
  if (!box) return;
  function canScroll() { return box.scrollHeight > box.clientHeight; }
  box.addEventListener('wheel', function(e) {
    if (e.ctrlKey) return;   // 확대·축소는 그대로
    var dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? box.clientHeight : 1);
    if (!dy || !canScroll()) return;
    e.preventDefault();
    box.scrollBy(0, dy);
  }, { passive: false });
  // 폰: 손가락 하나로 끄는 만큼 scrollBy → 손가락을 부드럽게 따라오고, 손 떼면 그 속도로 미끄러지다 멈춤
  var lastY = null;
  box.addEventListener('touchstart', function(e) {
    lastY = e.touches.length === 1 ? e.touches[0].clientY : null;
  }, { passive: true });
  box.addEventListener('touchmove', function(e) {
    if (lastY === null || e.touches.length !== 1 || !canScroll()) return;
    var y = e.touches[0].clientY, dy = lastY - y;
    lastY = y;
    e.preventDefault();
    if (dy) box.scrollBy(0, dy);
  }, { passive: false });
  box.addEventListener('touchend', function() { lastY = null; }, { passive: true });
  box.addEventListener('touchcancel', function() { lastY = null; }, { passive: true });
})();
</script>
</s_t3>
</body>
</html>
"""


def main():
    page = (ROOT / 'luvinfo_page.html').read_text(encoding='utf-8')
    banners = (ROOT / 'tistory' / 'banners.html').read_text(encoding='utf-8')
    assert page.count(SLOT) == 1, '인포용에서 배너 자리를 못 찾음'
    assert page.count(AVATAR) == 1, '인포용에서 회색 프사를 못 찾음'
    lines = page.split('\n')
    i = next(n for n, line in enumerate(lines) if SLOT in line)
    indent = lines[i][:len(lines[i]) - len(lines[i].lstrip())]
    block = [indent + '<div class="oc-banner-list">']
    block += [indent + '  ' + b if b.strip() else b for b in banners.rstrip('\n').split('\n')]
    block += [indent + '</div>']
    lines[i:i + 1] = block
    j = next(n for n, line in enumerate(lines) if AVATAR in line)
    indent = lines[j][:len(lines[j]) - len(lines[j].lstrip())]
    lines[j:j + 1] = [
        indent + '<a class="oc-my-banner" href="' + MY_BANNER + '" target="_blank" rel="noopener noreferrer" aria-label="My Banner">' + AVATAR + '</a>',
        indent + '<span class="oc-my-banner-label">My<br>Banner<br>←←←</span>',
    ]
    out = HEAD + '\n'.join(lines).rstrip('\n') + FOOT
    # 티스토리는 뼈대 태그 모양을 글자 그대로 찾아 읽으니 하나씩만 있어야 함 (스크립트 안에 있으면 페이지가 깨짐)
    for tag in ('<!DOCTYPE', '<html', '</html>', '<head>', '</head>', '<body', '</body>', '<title>'):
        assert out.count(tag) == 1, '티스토리를 깨뜨리는 태그 모양이 여러 번 있음: ' + tag
    (ROOT / 'luvinfo_page_tistory.html').write_text(out, encoding='utf-8')


if __name__ == '__main__':
    main()
