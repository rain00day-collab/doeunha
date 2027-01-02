"""포스터 지도(회색 도시 지도 + 파란 구역·선·원 + ✶) SVG를 만든다.
정해진 순서의 숫자(SEED)로 만들어서 매번 같은 지도가 나와. 모양을 바꾸려면 SEED만 바꿔.
좌표 틀: 600 x 520
"""
import math, random

SEED = 7
W, H = 600, 520
BLUE = '#4790DD'      # 구역·선
BLUE_C = '#4790DD'    # 퍼지는 원


def f(v):
    return ('%.1f' % v).rstrip('0').rstrip('.')


def inside(pt, poly):
    x, y = pt; c = False; n = len(poly)
    for i in range(n):
        x1, y1 = poly[i]; x2, y2 = poly[(i + 1) % n]
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1:
            c = not c
    return c


def seg_dist(p, a, b):
    px, py = p; ax, ay = a; bx, by = b
    dx, dy = bx - ax, by - ay
    t = max(0, min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)))
    return math.hypot(px - ax - t * dx, py - ay - t * dy)


def pts(poly):
    return ' '.join('%s,%s' % (f(x), f(y)) for x, y in poly)


def build():
    R = random.Random(SEED)
    # 큰 길 (선, 굵기)
    major = [
        ([(-10, 318), (210, 222), (420, 128), (610, 46)], 13),
        ([(112, -10), (170, 190), (232, 400), (262, 530)], 10),
        ([(-10, 128), (250, 208), (610, 318)], 8),
        ([(356, -10), (372, 200), (392, 530)], 7),
        ([(-10, 448), (160, 470), (380, 530)], 8),
        ([(440, -10), (500, 150), (610, 212)], 6),
    ]
    major_segs = [(a, b, w) for line, w in major for a, b in zip(line, line[1:])]

    water = [(-5, 402), (52, 392), (84, 420), (104, 530), (-5, 530)]
    field = [(448, 530), (610, 372), (610, 530)]
    rail_a, rail_b = (420, 530), (610, 348)

    # 구역별 작은 길 격자: (영역, 각도, 칸 가로, 칸 세로, 작은 길 굵기, 건물 방식)
    regions = [
        ([(-5, -5), (250, -5), (300, 160), (170, 240), (-5, 300)], 24, 30, 24, 4.0, 'old'),
        ([(-5, 300), (170, 240), (240, 330), (230, 470), (60, 400), (-5, 402)], -12, 15, 24, 2.6, 'row'),
        ([(170, 240), (300, 160), (372, 180), (392, 440), (236, 420), (240, 330)], 16, 30, 22, 3.6, 'old'),
        ([(250, -5), (610, -5), (610, 372), (448, 530), (392, 530), (372, 180), (300, 160)], -22, 32, 24, 4.0, 'mix'),
        ([(104, 530), (84, 420), (230, 470), (392, 530)], -8, 36, 30, 4.0, 'big'),
    ]

    greys = ['#BDBDBD', '#B4B4B4', '#C6C6C6', '#ADADAD', '#B9B9B9']
    buildings = []
    minor_paths = []
    for poly, ang, su, sv, mw, kind in regions:
        a = math.radians(ang); ca, sa = math.cos(a), math.sin(a)
        def toxy(u, v):
            return (u * ca - v * sa, u * sa + v * ca)
        rng = range(-40, 40)
        # 작은 길 (영역으로 잘라 그림)
        d = ''
        for k in rng:
            u = k * su
            p1, p2 = toxy(u, -900), toxy(u, 900)
            d += 'M%s %sL%s %s' % (f(p1[0]), f(p1[1]), f(p2[0]), f(p2[1]))
        for k in rng:
            v = k * sv * (2 if kind == 'row' else 1)
            p1, p2 = toxy(-900, v), toxy(900, v)
            d += 'M%s %sL%s %s' % (f(p1[0]), f(p1[1]), f(p2[0]), f(p2[1]))
        minor_paths.append((poly, d, mw))
        # 건물
        for i in rng:
            for j in rng:
                u0, v0 = i * su + mw / 2 + 1.2, j * sv + mw / 2 + 1.2
                bw, bh = su - mw - 2.4, sv - mw - 2.4
                cx, cy = toxy(u0 + bw / 2, v0 + bh / 2)
                if not (-20 < cx < W + 20 and -20 < cy < H + 20):
                    continue
                if not inside((cx, cy), poly):
                    continue
                parts = []
                if kind == 'row':
                    n = 2
                    for r in range(n):
                        parts.append((u0, v0 + r * (bh / n), bw, bh / n - 1.2))
                    bh2 = sv * 2 - mw - 2.4
                    parts = [(u0, v0 + r * (bh2 / 3), bw, bh2 / 3 - 1.4) for r in range(3)]
                elif kind == 'big' and R.random() < .55:
                    parts.append((u0, v0, bw, bh))
                else:
                    n = R.choice([2, 3, 3, 4]) if kind != 'mix' else R.choice([1, 2, 3])
                    cut = sorted(R.uniform(.2, .8) for _ in range(n - 1))
                    edges = [0] + cut + [1]
                    for e0, e1 in zip(edges, edges[1:]):
                        depth = bh * R.uniform(.45, 1)
                        top = R.random() < .5
                        parts.append((u0 + bw * e0 + .6, v0 if top else v0 + bh - depth, bw * (e1 - e0) - 1.2, depth))
                    if R.random() < .35 and bh > 14:
                        parts.append((u0 + bw * .2, v0 + bh * .35, bw * .5, bh * .3))
                for (pu, pv, pw, ph) in parts:
                    if pw < 1.6 or ph < 1.6:
                        continue
                    if R.random() < .08:
                        continue
                    corners = [toxy(pu, pv), toxy(pu + pw, pv), toxy(pu + pw, pv + ph), toxy(pu, pv + ph)]
                    mx = sum(c[0] for c in corners) / 4; my = sum(c[1] for c in corners) / 4
                    bad = False
                    for c in corners + [(mx, my)]:
                        if inside(c, water) or inside(c, field):
                            bad = True; break
                        if seg_dist(c, rail_a, rail_b) < 9:
                            bad = True; break
                        for sa_, sb_, w in major_segs:
                            if seg_dist(c, sa_, sb_) < w / 2 + 1.6:
                                bad = True; break
                        if bad:
                            break
                    if bad:
                        continue
                    g = R.choice(greys)
                    if kind in ('big', 'mix') and pw * ph > 260 and R.random() < .3:
                        g = '#8F8F8F'
                    buildings.append((corners, g))

    out = ['<svg class="p-map-svg" viewBox="0 0 %d %d" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' % (W, H)]
    out.append('<defs>')
    for k, (poly, d, mw) in enumerate(minor_paths):
        out.append('<clipPath id="pmr%d"><polygon points="%s"/></clipPath>' % (k, pts(poly)))
    out.append('</defs>')
    out.append('<rect width="%d" height="%d" fill="#D3D3D3"/>' % (W, H))
    # 작은 길
    for k, (poly, d, mw) in enumerate(minor_paths):
        out.append('<path clip-path="url(#pmr%d)" d="%s" stroke="#E9E9E9" stroke-width="%s" fill="none"/>' % (k, d, f(mw)))
    # 건물 (색별로 묶어서 가볍게)
    by = {}
    for corners, g in buildings:
        by.setdefault(g, []).append('M' + 'L'.join('%s %s' % (f(x), f(y)) for x, y in corners) + 'Z')
    for g, ds in by.items():
        out.append('<path fill="%s" stroke="#8C8C8C" stroke-width=".35" d="%s"/>' % (g, ''.join(ds)))
    # 물 · 빈 땅 · 철길
    out.append('<polygon points="%s" fill="#8A8A8A"/>' % pts(water))
    for k in range(7):
        y = 404 + k * 17
        out.append('<path d="M%s %sL%s %s" stroke="#A3A3A3" stroke-width="2.2"/>' % (f(-5), f(y), f(40 + k * 4), f(y - 3)))
    out.append('<polygon points="%s" fill="#CBCBCB"/>' % pts(field))
    dx, dy = rail_b[0] - rail_a[0], rail_b[1] - rail_a[1]; L = math.hypot(dx, dy); ux, uy = dx / L, dy / L; nx, ny = -uy, ux
    for off in (-5.5, -2, 2, 5.5):
        out.append('<path d="M%s %sL%s %s" stroke="#7A7A7A" stroke-width=".9"/>' % (f(rail_a[0] + nx * off), f(rail_a[1] + ny * off), f(rail_b[0] + nx * off), f(rail_b[1] + ny * off)))
    tk = ''
    for k in range(0, int(L), 4):
        cx, cy = rail_a[0] + ux * k, rail_a[1] + uy * k
        tk += 'M%s %sL%s %s' % (f(cx + nx * 7), f(cy + ny * 7), f(cx - nx * 7), f(cy - ny * 7))
    out.append('<path d="%s" stroke="#9A9A9A" stroke-width=".5"/>' % tk)
    out.append('<path d="M%s %sL%s %s" stroke="#5E5E5E" stroke-width="2.4"/>' % (f(rail_a[0] + nx * 9 - 4), f(rail_a[1] + ny * 9), f(rail_b[0] + nx * 9), f(rail_b[1] + ny * 9)))
    # 큰 길 (테두리 + 길)
    for line, w in major:
        d = 'M' + 'L'.join('%s %s' % (f(x), f(y)) for x, y in line)
        out.append('<path d="%s" stroke="#C2C2C2" stroke-width="%s" fill="none" stroke-linejoin="round"/>' % (d, f(w + 1.4)))
    for line, w in major:
        d = 'M' + 'L'.join('%s %s' % (f(x), f(y)) for x, y in line)
        out.append('<path d="%s" stroke="#F0F0F0" stroke-width="%s" fill="none" stroke-linejoin="round"/>' % (d, f(w)))

    # ---- 파란 구역 · 잇는 선 · 퍼지는 원 ----
    # 구역은 지도 길 구조를 따라 칠함: 그 동네 작은 길 격자의 블록(칸)을 골라 길 안쪽만 채움
    def block(ri, px, py, nu=1, nv=1):
        poly, ang, su, sv, mw, kind = regions[ri]
        if kind == 'row':
            sv = sv * 2
        a_ = math.radians(ang); ca_, sa_ = math.cos(a_), math.sin(a_)
        u = px * ca_ + py * sa_; v = -px * sa_ + py * ca_     # 점 → 격자 좌표
        i = math.floor(u / su); j = math.floor(v / sv)
        h = mw / 2 + .4
        u0, u1 = i * su + h, (i + nu) * su - h
        v0, v1 = j * sv + h, (j + nv) * sv - h
        return [(uu * ca_ - vv * sa_, uu * sa_ + vv * ca_) for uu, vv in ((u0, v0), (u1, v0), (u1, v1), (u0, v1))]
    Z1 = block(0, 182, 30, 2, 2)      # 왼쪽 위 큰 구역 (블록 2x2)
    Z2 = block(3, 330, 150, 1, 1)     # 가운데 위
    Z3 = block(3, 540, 262, 2, 1)     # 오른쪽
    Z4 = block(2, 312, 372, 2, 2)     # 원이 퍼지는 곳
    def cen(z):
        return (sum(p[0] for p in z) / len(z), sum(p[1] for p in z) / len(z))
    c1, c2, c3, c4 = cen(Z1), cen(Z2), cen(Z3), cen(Z4)
    lines = [(c4, c1), (c4, c2), (c4, c3), (c1, c2), (c2, c3), (c1, (-10, 86)), (c1, (262, -10)), (c2, (478, -10)), (c3, (610, 236))]
    d = ''.join('M%s %sL%s %s' % (f(a[0]), f(a[1]), f(b[0]), f(b[1])) for a, b in lines)
    out.append('<path d="%s" stroke="%s" stroke-width="3" fill="none" stroke-linecap="round"/>' % (d, BLUE))
    for z in (Z1, Z2, Z3, Z4):
        out.append('<polygon points="%s" fill="%s"/>' % (pts(z), BLUE))
    for r in (62, 122, 196):   # 퍼지는 원 (poster.js가 계속 퍼지게 움직임, 처음 모양은 이 세 줄)
        out.append('<circle class="p-ring" cx="%s" cy="%s" r="%d" fill="none" stroke="%s" stroke-width="1.3"/>' % (f(c4[0]), f(c4[1]), r, BLUE_C))

    # ---- ✶ (여섯 갈래 별) ----
    def star(cx, cy, r):
        p = []
        for k in range(12):
            a = -math.pi / 2 + k * math.pi / 6
            rr = r if k % 2 == 0 else r * .4
            p.append((cx + rr * math.cos(a), cy + rr * math.sin(a)))
        return 'M' + 'L'.join('%s %s' % (f(x), f(y)) for x, y in p) + 'Z'
    stars = [(c4[0], c4[1], 14), (92, 250, 10), (470, 120, 10), (238, 146, 10)]   # 폰·넓은 화면에서 위아래가 잘려도 다 보이게 y 110~420 안에   # 별은 네 개 (원 가운데 + 세 곳)
    out.append('<path fill="#111111" d="%s"/>' % ''.join(star(*s) for s in stars[1:]))
    # 원 가운데 큰 별: 브금 켜면 하얀색, 끄면 검정 (poster.js)
    out.append('<path class="p-star" fill="#111111" d="%s"/>' % star(*stars[0]))
    # 가운데 파란 네모를 누르는 자리 (보이지 않음, 손가락으로 누르기 쉽게 조금 넉넉히)
    out.append('<g class="p-bgm-hit" fill="#000" fill-opacity="0"><polygon points="%s"/><circle cx="%s" cy="%s" r="36"/></g>' % (pts(Z4), f(c4[0]), f(c4[1])))
    out.append('</svg>')
    return ''.join(out)


if __name__ == '__main__':
    s = build()
    print(len(s))
    open('/tmp/claude-0/s/081041107617/scratchpad/map_test.svg', 'w').write(s)
