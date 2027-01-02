"""디어인포용 dearinfo_page.html(펄서 지도)로 티스토리 스킨용 dearinfo_page_tistory.html을 만든다.

다른 곳은 겉 틀뿐이야:
  - 티스토리 스킨 틀(<s_t3>, [##_title_##], body id)
  - 티스토리 전용 CSS: 오른쪽 위 메뉴바 숨김, 폰 주소창까지 맞춘 화면 높이(100dvh)
그림·크기·위치·스크롤 막기는 디어인포용과 똑같아. 디어인포용을 고친 뒤 이 스크립트를 다시 돌리면 그대로 반영돼.
(티스토리는 스크립트 안 글자라도 바디·헤드 같은 태그 모양이 있으면 진짜 태그로 읽으니, 그런 글자가 있으면 멈춰)
"""
import pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
src = (ROOT / 'dearinfo_page.html').read_text(encoding='utf-8')
style = re.search(r'<style>([\s\S]*?)</style>', src).group(1)
body = re.search(r'<body>([\s\S]*?)</body>', src).group(1)

# 글꼴 불러오기(@import)는 CSS 맨 앞에 있어야 해서 티스토리 전용 CSS보다 먼저 둠
imports = ''.join(re.findall(r'@import[^;]+;\n?', style))
style = re.sub(r'@import[^;]+;\n?', '', style)

for s in (style, body):
    if re.search(r'</?(html|head|body)\b', s, re.I):
        sys.exit('본문에 html/head/body 태그 모양이 있어서 티스토리에서 깨져요')

HEAD = """<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>[##_title_##]</title>
<style>
__IMPORTS__/* ===== 티스토리 전용 ===== */
/* 티스토리가 오른쪽 위에 붙이는 메뉴바 숨김 (보이게 하려면 이 줄 지우기) */
#menubar { display: none !important; }
/* ===== 여기부터 디어인포용과 같음 ===== */
""" 

MID = """
/* ===== 티스토리 전용: 폰 주소창이 있어도 화면 높이에 딱 맞게 ===== */
@supports (height: 100dvh) { html .pm-wrap { height: 100dvh; } }
</style>
</head>
<body id="[##_body_id_##]">
<s_t3>
"""

FOOT = """</s_t3>
</body>
</html>
"""

out = HEAD.replace('__IMPORTS__', imports) + style.strip('\n') + MID + body.strip('\n') + '\n' + FOOT
(ROOT / 'dearinfo_page_tistory.html').write_text(out, encoding='utf-8')
print('만듦:', ROOT / 'dearinfo_page_tistory.html', len(out))
