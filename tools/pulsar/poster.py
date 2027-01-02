import re
"""파란 점을 누르면 나오는 포스터(흰 바탕)의 HTML·CSS를 만든다.
PC 틀 1200 x 848 (참고 사진 16), 폰 틀 506 x 1092 (참고 사진 17).
틀 안 위치는 전부 틀 기준 숫자고, 화면 크기에 맞게 통째로 늘리고 줄여(poster.js).
"""
import math
import make_map
import json, os
_TL = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'text_layout.json')
TL = json.load(open(_TL)) if os.path.exists(_TL) and os.environ.get('FREEZE') != '0' else None   # 글자를 그림(SVG) 글자로 얼린 자리 (freeze.sh로 만듦)
SEL_FS = 8.45   # 소개글 글자 크기 = 선택 모양 링크 크기 기준

BLUE = '#4790DD'
SIGN_BLUE = '#4790DD'
FONT = "'Pretendard','Pretendard Variable',-apple-system,BlinkMacSystemFont,sans-serif"
SFONT = FONT.replace("'", '&quot;')   # 표지판 그림 안 글자도 프리텐다드

# ---------------- 글 ----------------
LOGO = ('BLINDLY', 'PURENH')
HEADING = 'A Blindly Pure Blue'
INTRO = [
    "This season the gallery turns almost entirely to blue: distant shores, quiet harbours and the pale hour before the sun decides to rise. Each landscape is built from delicate, patient __SEL__ held together by an eye so pure it borders on reckless.",
    "The rooms move from sensation to stillness and ask you to linger rather than pass. Find us in the transparent glass building in front of Void Company; follow the blue line from the gate, and the light will show you the rest.",
]
DATE = ('11.30.2026 1PM', 'GALLERY MPH')
HALL = 'ART HALL'
LIST1 = ['90482 Orcus', 'Pablo Paulus', 'Orb Space', 'Pijinweol/Soroeun', 'Heavyvi/Serenade', 'Buyer Chance', 'Strawberry weekend', 'Canvas Collection']
LIST2 = ['Nocturne Oils', 'Contemoporary BRB', 'Paid Off Abstract', 'Sunrise Serenade', 'Perspective Blue ist']
TAB = '30'
# 소개글 속 '선택된 것처럼' 보이는 글 (아이폰 글 선택 모양, 누르면 링크)
BGM_SRC = 'https://raw.githubusercontent.com/rain00day-collab/doeunha/claude/oc-pair-intro-page-me3cjz/assets/sunrise-serenade.mp3'   # 지도 가운데 네모 누르면 나오는 브금
VIEW_LINK = 'https://youtu.be/hGqYdubpcCM?si=8OkSQi_m4EgmZEFh'
SEL_TEXT = 'layers of pigment,'
SEL_LINK = 'https://x.com/orcuspace?s=20'


def sel_svg(s, ls=.027, font='fonts/Pretendard-Regular.woff2'):
    # 선택 글자를 선 모양(path)으로: 글자로 두면 작아질 때 브라우저가 글자 자리를 다시 맞추며 블록 안에서 찔끔 올라감
    # 크기는 em 단위라 소개글 글자 크기를 그대로 따라감 (자간 .027em도 똑같이)
    from fontTools.ttLib import TTFont
    from fontTools.pens.svgPathPen import SVGPathPen
    from fontTools.pens.transformPen import TransformPen
    import os
    ft = TTFont(os.path.join(os.path.dirname(os.path.abspath(__file__)), font))
    gs, cmap, U = ft.getGlyphSet(), ft.getBestCmap(), ft['head'].unitsPerEm
    asc, desc = ft['hhea'].ascent, -ft['hhea'].descent
    pen, cx = SVGPathPen(gs, lambda v: '%g' % round(v, 1)), 0
    for ch in s:
        g = cmap[ord(ch)]
        gs[g].draw(TransformPen(pen, (1, 0, 0, -1, cx, asc)))
        cx += ft['hmtx'][g][0] + ls * U
    W, H = cx, asc + desc
    if TL:   # 얼린 글자 모드: px로 고정 (글자 크기 설정에 안 흔들리게)
        return ('<svg class="p-sel-t" viewBox="0 0 %g %g" style="width:%.3fpx;height:%.3fpx;vertical-align:%.3fpx" aria-hidden="true">'
                '<path fill="currentColor" d="%s"/></svg>') % (W, H, W / U * SEL_FS, H / U * SEL_FS, -desc / U * SEL_FS, pen.getCommands())
    return ('<svg class="p-sel-t" viewBox="0 0 %g %g" style="width:calc(%.4fem * var(--tz));height:calc(%.4fem * var(--tz));vertical-align:calc(%.4fem * var(--tz))" aria-hidden="true">'
            '<path fill="currentColor" d="%s"/></svg>') % (W, H, W / U, H / U, -desc / U, pen.getCommands())


SEL_HTML = ('<a class="p-sel" href="%s" target="_blank" rel="noopener" aria-label="%s">'
            '<i class="p-sel-h p-sel-a"></i>%s<i class="p-sel-h p-sel-b"></i></a>') % (SEL_LINK.replace('&', '&amp;'), SEL_TEXT, sel_svg(SEL_TEXT))
TINY = [
    ['Blue Landscape Series, oil on linen, 2026', 'Courtesy of the artist and Gallery MPH', 'Page 30'],
    ['Perspective Blue ist, installation view', 'Void Company glass hall, ground floor', 'Photography permitted without flash'],
    ['Orb Space, works on paper', 'Pablo Paulus, selected drawings'],
    ['Gallery MPH Art Hall', 'Seoul, 2026'],
]


def text_path(s, size, x, y, font='fonts/Pretendard-Bold.woff2'):
    # 글자를 선 모양(path)으로 바꿈: 작아지는 움직임 동안 글자가 부들부들 떨지 않게 (글자로 두면 크기마다 글꼴이 맞춰지며 떨려 보임)
    from fontTools.ttLib import TTFont
    from fontTools.pens.svgPathPen import SVGPathPen
    from fontTools.pens.transformPen import TransformPen
    import os
    ft = TTFont(os.path.join(os.path.dirname(os.path.abspath(__file__)), font))
    gs, cmap, k = ft.getGlyphSet(), ft.getBestCmap(), size / ft['head'].unitsPerEm
    pen, cx = SVGPathPen(gs, lambda v: '%g' % round(v, 2)), x
    for ch in s:
        g = cmap[ord(ch)]
        gs[g].draw(TransformPen(pen, (k, 0, 0, -k, cx, y)))
        cx += ft['hmtx'][g][0] * k
    return pen.getCommands()


def f(v):
    return ('%.2f' % v).rstrip('0').rstrip('.')


# ---------------- 표지판 ----------------
T = 44      # 칸 두께
BAR = 4     # 검은 띠


def arrow(cx, cy, ang):
    """가운데 (cx,cy), 오른쪽(0도) 기준 화살표를 ang만큼 돌림"""
    shape = [(-14, -3.6), (3, -3.6), (3, -11), (15, 0), (3, 11), (3, 3.6), (-14, 3.6)]
    a = math.radians(ang); ca, sa = math.cos(a), math.sin(a)
    p = ['%s %s' % (f(cx + x * ca - y * sa), f(cy + x * sa + y * ca)) for x, y in shape]
    return '<path fill="%s" d="M%sZ"/>' % (SIGN_BLUE, 'L'.join(p))


def strip(cells):
    """cells: (종류, 값, 폭). 가로로 그린 뒤 -90도 돌려서 세로 표지판으로 (첫 칸이 맨 아래)"""
    L = sum(c[2] for c in cells)
    g = ['<rect x="0" y="0" width="%d" height="%d" fill="#111"/>' % (L, BAR)]
    x = 0
    y0 = BAR
    for kind, val, w in cells:
        cy = y0 + T / 2
        if kind == 'exit':
            g.append('<a class="p-view" href="%s" target="_blank" rel="noopener">' % VIEW_LINK)   # View 칸 누르면 유튜브 새 창
            g.append('<rect x="%d" y="%d" width="%d" height="%d" fill="#A8A8A8"/>' % (x, y0, w, T))
            g.append('<path class="p-view-t" fill="#FFFFFF" d="%s"/>' % text_path(val, 33, x + 5, y0 + 35))   # View 글자 (선 모양)
            g.append('</a>')
        else:
            g.append('<rect x="%d" y="%d" width="%d" height="%d" fill="#FFFFFF" stroke="#B3B3B3" stroke-width=".8"/>' % (x, y0, w, T))
        if kind == 'arrow':
            g.append(arrow(x + w / 2, cy, {'l': 180, 'r': 0, 'u': -90, 'ul': -135}[val]))
        elif kind == 'circle':
            fs = 15 if len(val) > 1 else 17
            g.append('<circle cx="%s" cy="%s" r="17.5" fill="%s"/>' % (f(x + w / 2), f(cy), SIGN_BLUE))
            g.append('<text x="%s" y="%s" font-size="%d" font-weight="700" fill="#fff" text-anchor="middle" font-family="%s">%s</text>' % (f(x + w / 2), f(cy + fs * .36), fs, SFONT, val))
        elif kind == 'text':
            if val == WORKS_TXT:   # 누르면 작아지는 글자라 선 모양으로 (글자면 작아질 때 떨림)
                g.append('<svg x="%d" y="%d" width="%d" height="%d"><path class="p-works-t" fill="#111" d="%s"/></svg>' % (x, y0, w, T, text_path(val, 22, 4, 30)))
            else:
                g.append('<svg x="%d" y="%d" width="%d" height="%d"><text x="4" y="30" font-size="22" font-weight="700" fill="#111" font-family="%s">%s</text></svg>' % (x, y0, w, T, SFONT, val))
        elif kind == 'text2':
            a, b = val
            g.append('<svg x="%d" y="%d" width="%d" height="%d"><text font-size="18" font-weight="700" fill="#111" font-family="%s"><tspan x="4" y="19">%s</tspan><tspan x="4" y="38">%s</tspan></text></svg>' % (x, y0, w, T, SFONT, a, b.replace('&', '&amp;')))
        x += w
    W = BAR + T
    svg = '<svg viewBox="0 0 %d %d" width="%d" height="%d" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g transform="translate(0 %d) rotate(-90)">%s</g></svg>' % (W, L, W, L, L, ''.join(g))
    return svg, W, L


WORKS_TXT = 'Preview'   # 첫째 줄 표지판 글자 (예전 All works)
# 셋째 줄: Downtown 칸을 정사각 두 개만큼 길게 (위쪽 빈 곳과 Downtown 사이 선도 없이 한 칸)
SIGNS = [
    [('arrow', 'l', T), ('text', WORKS_TXT, 94)],   # 칸 길이는 글자에 맞춤 (둘째 줄보다는 짧게)
    [('arrow', 'l', T), ('arrow', 'r', T), ('exit', 'View', 90)],
    [('arrow', 'ul', T), ('text2', ('Downtown', '& Kyrksjön'), 112 + 2 * T), ('circle', '1', T), ('circle', '1', T), ('circle', '3', T)],
    [('arrow', 'u', T), ('circle', 'OR', T), ('circle', 'B', T), ('circle', 'PA', T), ('circle', 'VN', T), ('blank', '', T), ('arrow', 'r', T), ('circle', '2', T), ('blank', '', T), ('arrow', 'r', T), ('circle', '6', T)],
]


def tiny_col(L):
    """표지판 옆 다섯째 줄: 흰 네모 두 장(테두리 없음, 글과 안쪽 세로줄만)(위 짧은 것, 아래 긴 것) 안에 아주 작은 영어 글
    L = 4번째 표지판 길이(세로). 아래 끝을 표지판과 맞춤"""
    Wc = 22
    up_h = 3 * T                      # 위 종이: 표지판 맨 위 세 칸 높이
    gap = 8
    lo_y = up_h + gap
    lo_h = L - lo_y
    def block(x, y, lines):           # 아래에서 위로 읽히게 돌린 작은 글 묶음
        t = ''.join('<tspan x="0" dy="%s">%s</tspan>' % ('0' if i == 0 else '4.8', s_) for i, s_ in enumerate(lines))
        return '<g transform="translate(%s %s) rotate(-90)"><text font-size="3.9" fill="#7E7E7E" font-family="%s">%s</text></g>' % (f(x), f(y), SFONT, t)
    g = []
    for y, h in ((0, up_h), (lo_y, lo_h)):
        g.append('<rect x="0" y="%s" width="%d" height="%s" fill="#FFFFFF"/>' % (f(y), Wc, f(h)))
        g.append('<path d="M%d %sV%s" stroke="#5A5A5A" stroke-width=".7"/>' % (Wc - 6, f(y + 5), f(y + h - 5)))
    g.append(block(5, up_h - 8, TINY[0]))
    g.append(block(5, lo_y + lo_h * .42, TINY[1]))
    g.append(block(5, lo_y + lo_h * .66, TINY[2]))
    g.append(block(5, L - 8, TINY[3]))
    return '<svg viewBox="0 0 %d %d" width="%d" height="%d" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">%s</svg>' % (Wc, L, Wc, L, ''.join(g))


# ---------------- 위치 (PC / 폰) ----------------
# 표지판: 왼쪽 x, 아래 끝 y
SIGN_X_D = [778, 856, 934, 1012]   # 표지판 줄 사이 간격 똑같이 78 (3·4 사이에 맞춤)
SIGN_BOTTOM_D = 775
SIGN_X_M = [144, 222, 300, 378]   # 폰도 줄 사이 78로 똑같이
SIGN_BOTTOM_M = 1062




def esc(t):
    return t.replace('&', '&amp;').replace('<', '&lt;')


def tx_svgs(key):
    # 얼린 자리대로 그림(SVG) 글자: PC·폰 배치 두 장 (data-l로 하나만 보임). 그림 속 글자는 앱 '글자 크기' 설정에 안 바뀜
    out = []
    for L in ('d', 'm'):
        b = TL[L][key]
        ws = ''.join('<text x="%g" y="%g" font-size="%g" font-weight="%s" fill="%s"%s>%s</text>' % (
            w['x'], w['y'], w['fs'], w['fw'], w['c'], (' style="letter-spacing:%gpx"' % w['ls']) if w['ls'] else '', esc(w['t'])) for w in b['words'])
        out.append('<svg class="p-tx p-tx-%s" width="%g" height="%g" viewBox="0 0 %g %g" aria-hidden="true">%s</svg>' % (L, b['w'], b['h'], b['w'], b['h'], ws))
    return ''.join(out)


def tz_css(s):
    # 카톡·트위터 앱 안 브라우저 '글자 크기'(75%·125% 등)에 안 흔들리게: 글자 크기는 ÷ --tz, em 길이는 × --tz (--tz는 gen2.py CSS에서 브라우저가 키운 배율을 잼)
    s = re.sub(r'font-size:(\d*\.?\d+)px', r'font-size:calc(\1px / var(--tz))', s)
    s = re.sub(r'(?<![\w.#-])(-?\d*\.?\d+)em\b', r'calc(\1em * var(--tz))', s)
    return s


def build():
    signs = [strip(c) for c in SIGNS]
    parts = []
    css = []

    if TL:
        parts.append('<div class="p p-logo" aria-label="%s %s"><span class="p-logo-t">%s</span><span class="p-dots"><i></i><i></i><i></i></span></div>' % (LOGO + (tx_svgs('logo'),)))
    else:
      parts.append('<div class="p p-logo"><span class="p-logo-t">%s<br>%s</span><span class="p-dots"><i></i><i></i><i></i></span></div>' % LOGO)
    if TL:
        parts.append('<div class="p p-intro">%s%s</div>' % (tx_svgs('intro'), SEL_HTML))
    else:
        parts.append('<div class="p p-intro"><h3>%s</h3>%s</div>' % (HEADING, ''.join('<p>%s</p>' % s.replace('__SEL__', SEL_HTML) for s in INTRO)))
    parts.append('<div class="p p-map">%s</div>' % make_map.build())
    parts.append('<audio class="p-bgm" loop preload="none" src="%s"></audio>' % BGM_SRC)
    if TL:
        parts.append('<div class="p p-date">%s</div>' % tx_svgs('date'))
        parts.append('<div class="p p-hall">%s</div>' % tx_svgs('hall'))
    else:
        parts.append('<div class="p p-date">%s<br>%s</div>' % DATE)
        parts.append('<div class="p p-hall">%s</div>' % HALL)
    li = lambda items, start: ''.join('<li><b>%d -</b> %s</li>' % (start + i, s) for i, s in enumerate(items))
    if TL:
        parts.append('<div class="p p-list p-l1">%s</div>' % tx_svgs('l1'))
        parts.append('<div class="p p-list p-l2">%s</div>' % tx_svgs('l2'))
        parts.append('<div class="p p-tab"><span>%s</span></div>' % tx_svgs('tab'))
    else:
        parts.append('<ol class="p p-list p-l1">%s</ol>' % li(LIST1, 1))
        parts.append('<ol class="p p-list p-l2">%s</ol>' % li(LIST2, 9))
        parts.append('<div class="p p-tab"><span>%s</span></div>' % TAB)
    for i, (svg, w, L) in enumerate(signs):
        parts.append('<div class="p p-s p-s%d">%s</div>' % (i + 1, svg))
    parts.append('<div class="p p-tiny p-t1">%s</div>' % tiny_col(signs[3][2]))

    # PC
    D = '.pst[data-l=d] '
    css.append(D + '.p-logo{left:86px;top:50px;}')
    css.append(D + '.p-intro{right:543px;top:104px;width:250px;}')
    css.append(D + '.p-map{left:86px;top:268px;width:571px;height:507px;}')
    css.append(D + '.p-date{left:762px;top:104px;}')
    css.append(D + '.p-hall{left:1004px;top:127px;}')   # GALLERY MPH 줄과 같은 높이 (줄 간격 25→23)
    css.append(D + '.p-l1{left:765px;top:200px;}')
    css.append(D + '.p-l2{left:765px;top:318px;}')
    css.append(D + '.p-tab{left:1182px;top:36px;}')
    for i, (svg, w, L) in enumerate(signs):
        css.append(D + '.p-s%d{left:%dpx;top:%dpx;}' % (i + 1, SIGN_X_D[i], SIGN_BOTTOM_D - L))
    top4 = SIGN_BOTTOM_D - signs[3][2]
    css.append(D + '.p-t1{left:1070px;top:%dpx;}' % top4)
    # 폰
    M = '.pst[data-l=m] '
    css.append(M + '.p-map{left:45px;top:26px;width:416px;height:340px;}')
    css.append(M + '.p-logo{left:45px;top:420px;}')
    css.append(M + '.p-intro{right:45px;top:423px;width:236px;}')
    css.append(M + '.p-tab{left:45px;top:492px;}')
    css.append(M + '.p-l1{left:45px;top:652px;}')
    css.append(M + '.p-l2{left:45px;top:753px;}')
    css.append(M + '.p-date{left:44px;top:826px;}')
    css.append(M + '.p-hall{left:44px;top:872px;}')   # 날짜 두 줄 바로 아래 셋째 줄 (줄 간격 23)
    for i, (svg, w, L) in enumerate(signs):
        css.append(M + '.p-s%d{left:%dpx;top:%dpx;}' % (i + 1, SIGN_X_M[i], SIGN_BOTTOM_M - L))
    top4m = SIGN_BOTTOM_M - signs[3][2]
    css.append(M + '.p-t1{left:436px;top:%dpx;}' % top4m)

    base = '''
/* ===== 포스터 (파란 점 누르면 아래에서 위로 드러남) ===== */
.pst{position:absolute;left:0;top:0;right:0;bottom:0;z-index:2;background:#FFFFFF;display:none;overflow:hidden;}
.pst.is-open{display:block;}
.pst.is-scroll{overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;touch-action:pan-y;-webkit-overflow-scrolling:touch;}
.pm-wrap.is-poster{touch-action:auto;}
.pst-sp{position:relative;width:100%;}
.pst-c{position:absolute;left:0;top:0;width:1200px;height:848px;transform-origin:0 0;font-family:__FONT__;color:#111;}
.pst[data-l=m] .pst-c{width:506px;height:1092px;}
.pst .p{position:absolute;margin:0;padding:0;}
.p-logo{display:flex;align-items:center;gap:5px;color:#BDBDBD;font-weight:800;font-size:18.4px;line-height:17px;letter-spacing:.02em;}
.p-logo-t{display:block;transform:scale(1.04,.84);transform-origin:left center;margin-right:3px;}   /* 굵게, 위아래로 눌러 가로로 납작하게, 자간 살짝 좁게 */
.p-dots{display:flex;flex-direction:column;gap:2.9px;}
.p-dots i{display:block;width:4.3px;height:4.3px;border-radius:50%;background:#BDBDBD;}
.p-intro{text-align:right;}
.p-intro h3{margin:0 0 8px;font-size:13.4px;line-height:16px;font-weight:600;letter-spacing:0;}
.p-intro p{margin:0 0 11px;font-size:8.45px;line-height:11.3px;font-weight:400;letter-spacing:.027em;color:#222;}
/* 아이폰 글 선택 모양: 연한 파랑 칠 + 양끝 세로 막대(시작은 위에 동그라미, 끝은 아래에 동그라미) */
.p-sel{position:relative;display:inline;white-space:nowrap;color:inherit;text-decoration:none;background:rgba(71,144,221,.26);cursor:pointer;padding:.08em 0;}
.p-intro p{position:relative;z-index:0;}
.p-sel-t{display:inline-block;overflow:visible;}
.p-sel-h{position:absolute;z-index:-1;top:.02em;bottom:.02em;width:.11em;background:__BLUE__;border-radius:.07em;pointer-events:none;}
.p-sel-a{left:-.07em;}
.p-sel-b{right:-.07em;}
.p-sel-h::after{content:"";position:absolute;left:50%;width:.4em;height:.4em;margin-left:-.2em;border-radius:50%;background:__BLUE__;}
.p-sel-a::after{top:-.32em;}
.p-sel-b::after{bottom:-.32em;}
.p-map{overflow:hidden;background:#D3D3D3;}
.p-map svg{display:block;width:100%;height:100%;}
.p-ring,.p-star{pointer-events:none;}
/* 누를 수 있는 곳(.p-press)의 작아지는 움직임은 poster.js pressable이 직접 그림 (CSS 움직임은 옆 선까지 미세하게 움찔하고 글자가 흐려져서) */
.p-sel.p-press{display:inline-block;line-height:1.19;padding:0;vertical-align:baseline;box-shadow:0 .08em 0 0 rgba(71,144,221,.26),0 -.08em 0 0 rgba(71,144,221,.26);}   /* 작아질 수 있게 inline-block, 줄 간격은 그대로 */
.p-s1{cursor:pointer;}
.p-view{cursor:pointer;-webkit-tap-highlight-color:transparent;}
.p-bgm-hit{cursor:pointer;-webkit-tap-highlight-color:transparent;}
.p-star{transition:fill .45s cubic-bezier(.45,0,.55,1);}   /* 하양↔검정 천천히 부드럽게 */
.p-bgm-on .p-star{fill:#fff;}
.p-date,.p-hall{font-size:21.5px;line-height:23px;font-weight:800;letter-spacing:-.04em;white-space:nowrap;}
.p-list{list-style:none;font-size:9.4px;line-height:10.6px;font-weight:300;letter-spacing:.04em;color:#C4C4C4;white-space:nowrap;}
.p-list b{font-weight:400;color:#A8A8A8;}
.p-tab{width:17px;height:70px;background:__BLUE__;display:flex;align-items:center;justify-content:center;}
.p-tab span{display:block;transform:translateX(1px) rotate(90deg);color:#fff;font-size:9px;font-weight:600;letter-spacing:1.05em;padding-left:1.05em;}
.pst[data-l=m] .p-tab span{transform:translateX(0px) rotate(-90deg);}   /* 폰만 반대로 (아래에서 위로 읽힘). 글자를 그림으로 얼린 뒤 세로 화면에서 +1px은 오른쪽, -1px은 왼쪽으로 보인다고 해서 그 사이 0 (가로는 1px 오른쪽 그대로) */
.pst[data-l=m] .p-tab{width:14px;height:68px;}
.p-s > svg,.p-tiny > svg{display:block;overflow:visible;}
'''.replace('__FONT__', FONT).replace('__BLUE__', BLUE)
    if TL:   # 얼린 글자: 선택 모양 링크는 글자 크기(em) 대신 px로 고정하고 소개글 안 제자리에 놓음
        base = '\n'.join(re.sub(r'(?<![\w.#-])(-?\d*\.?\d+)em\b', lambda m: '%.3fpx' % (float(m.group(1)) * SEL_FS), ln) if '.p-sel' in ln else ln for ln in base.split('\n'))
        base = base.replace('.p-sel.p-press{display:inline-block;line-height:1.19;', '.p-sel.p-press{display:inline-block;line-height:%.3fpx;' % (1.19 * SEL_FS))
        base += '.p-tx{display:block;overflow:visible;}\n.pst[data-l=d] .p-tx-m,.pst[data-l=m] .p-tx-d{display:none;}\n.p-tab span{padding-left:0;letter-spacing:0;}\n.pst .p-intro .p-sel{position:absolute;line-height:0;font-size:0;}.pst .p-intro .p-sel .p-sel-t{display:block;}\n'
        for L in ('d', 'm'):
            pre = '.pst[data-l=%s] ' % L
            base += pre + '.p-intro{height:%gpx;}\n' % TL[L]['intro']['h']
            s = TL[L]['intro']['sel']
            base += pre + '.p-intro .p-sel{left:%gpx;top:%gpx;}\n' % (s['x'], s['y'])
    base = tz_css(base)
    html = '<div class="pst" data-l="d" aria-hidden="true"><div class="pst-sp"><div class="pst-c">%s</div></div></div>' % ''.join(parts)
    return base + '\n'.join(css) + '\n', html


if __name__ == '__main__':
    c, h = build()
    print(len(c), len(h))
