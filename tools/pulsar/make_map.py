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
    # 큰 길은 곧은 선 (꺾이면 옆 길·건물 줄과 평행이 안 맞아 보여서). 마지막 길만 원래 휘어진 길
    major = [
        ([(-10, 318), (610, 46)], 13),                     # L1
        ([(112, -10), (262, 530)], 10),                    # L2
        ([(-10, 128), (610, 318)], 8),                     # L3
        ([(356, -10), (392, 530)], 7),                     # L4
        ([(-10, 448), (380, 530)], 8),                     # L5
        ([(440, -10), (500, 150), (610, 212)], 6),
    ]
    major_segs = [(a, b, w) for line, w in major for a, b in zip(line, line[1:])]

    water = [(-5, 402), (52, 392), (84, 420), (104, 530), (-5, 530)]
    rail_a, rail_b = (420, 530), (610, 348)
    field = [(448, 530), (610, 530 - (610 - 448) * 182 / 190), (610, 530)]   # 빈 땅 가장자리는 철길과 평행

    # 구역별 작은 길 격자: (영역, 각도, 칸 가로, 칸 세로, 작은 길 굵기, 건물 방식)
    # 구역 경계는 큰 길 위에 오게(이음매가 길에 가려짐), 각도는 그 구역을 지나거나 맞닿은 큰 길과 평행하게
    def ln(a, b):
        (x1, y1), (x2, y2) = a, b; return (x1, y1, x2 - x1, y2 - y1)
    def cross(l, m):
        x1, y1, dx1, dy1 = l; x2, y2, dx2, dy2 = m
        t = ((x2 - x1) * dy2 - (y2 - y1) * dx2) / (dx1 * dy2 - dy1 * dx2)
        return (x1 + dx1 * t, y1 + dy1 * t)
    L1, L2, L3, L4, L5 = [ln(*major[k][0]) for k in range(5)]
    def on(l, x=None, y=None):
        x1, y1, dx, dy = l
        return (x, y1 + dy * (x - x1) / dx) if x is not None else (x1 + dx * (y - y1) / dy, y)
    def deg(l):
        return math.degrees(math.atan2(l[3], l[2]))
    p12, p14, p25 = cross(L1, L2), cross(L1, L4), cross(L2, L5)
    regions = [
        ([(-5, -5), on(L4, y=-5), p14, on(L1, x=-5)], deg(L3), 30, 24, 4.0, 'old'),                      # 왼쪽 위: 지나가는 L3와 평행
        ([on(L1, x=-5), p12, p25, on(L5, x=-5)], deg(L2) - 90, 15, 24, 2.6, 'row'),                       # 왼쪽: 줄지은 건물이 L2와 평행
        ([p12, p14, on(L4, y=535), on(L5, y=535), p25], deg(L3), 30, 22, 3.6, 'old'),                     # 가운데: 지나가는 L3와 평행
        ([on(L4, y=-5), (610, -5), (610, 535), on(L4, y=535)], deg(L1), 32, 24, 4.0, 'mix'),              # 오른쪽: 지나가는 L1과 평행
        ([on(L5, x=-5), on(L5, y=535), (-5, 535)], deg(L5), 36, 30, 4.0, 'big'),                          # 아래: L5와 평행
    ]

    # 파란 구역 자리는 예전 지도 그대로 두고 싶어서, 그 동네 격자의 시작 위치(PH)를 파란 구역 가운데에 맞춰 밀어줌
    ZT = [(0, 2, 2, (174.2, 51.3)), (0, 1, 1, (316.9, 143.7)), (3, 2, 1, (552.0, 255.8)), (2, 2, 2, (324.9, 390.7))]   # (동네, 칸 수 가로·세로, 예전 가운데)
    PH = {}
    for ri in set(z[0] for z in ZT):
        _, ang, su, sv, mw, kind = regions[ri]
        a_ = math.radians(ang); ca_, sa_ = math.cos(a_), math.sin(a_)
        acc = [[0, 0], [0, 0]]
        for zr, nu, nv, (tx, ty) in ZT:
            if zr != ri: continue
            u = tx * ca_ + ty * sa_; v = -tx * sa_ + ty * ca_
            for n, (val, s, c) in enumerate(((u, su, nu), (v, sv, nv))):
                ph = ((val - c * s / 2) % s) / s * 2 * math.pi      # 원하는 시작 위치 (각도로 바꿔 평균)
                acc[n][0] += math.cos(ph); acc[n][1] += math.sin(ph)
        PH[ri] = tuple((math.atan2(acc[n][1], acc[n][0]) % (2 * math.pi)) / (2 * math.pi) * (su, sv)[n] for n in range(2))
    greys = ['#BDBDBD', '#B4B4B4', '#C6C6C6', '#ADADAD', '#B9B9B9']
    buildings = []
    minor_paths = []
    for ri, (poly, ang, su, sv, mw, kind) in enumerate(regions):
        ou, ov = PH.get(ri, (0, 0))
        a = math.radians(ang); ca, sa = math.cos(a), math.sin(a)
        def toxy(u, v):
            return (u * ca - v * sa, u * sa + v * ca)
        rng = range(-40, 40)
        # 작은 길 (영역으로 잘라 그림)
        d = ''
        for k in rng:
            u = k * su + ou
            p1, p2 = toxy(u, -900), toxy(u, 900)
            d += 'M%s %sL%s %s' % (f(p1[0]), f(p1[1]), f(p2[0]), f(p2[1]))
        for k in rng:
            v = k * sv * (2 if kind == 'row' else 1) + ov
            p1, p2 = toxy(-900, v), toxy(900, v)
            d += 'M%s %sL%s %s' % (f(p1[0]), f(p1[1]), f(p2[0]), f(p2[1]))
        minor_paths.append((poly, d, mw))
        # 건물
        for i in rng:
            for j in rng:
                u0, v0 = i * su + ou + mw / 2 + 1.2, j * sv + ov + mw / 2 + 1.2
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
    sl = (530 - 448) / 390   # 물 위 줄무늬는 L5와 평행
    for k in range(7):
        y = 404 + k * 17; x2 = 40 + k * 4
        out.append('<path d="M%s %sL%s %s" stroke="#A3A3A3" stroke-width="2.2"/>' % (f(-5), f(y), f(x2), f(y + (x2 + 5) * sl)))
    out.append('<polygon points="%s" fill="#CBCBCB"/>' % pts(field))
    dx, dy = rail_b[0] - rail_a[0], rail_b[1] - rail_a[1]; L = math.hypot(dx, dy); ux, uy = dx / L, dy / L; nx, ny = -uy, ux
    for off in (-5.5, -2, 2, 5.5):
        out.append('<path d="M%s %sL%s %s" stroke="#7A7A7A" stroke-width=".9"/>' % (f(rail_a[0] + nx * off), f(rail_a[1] + ny * off), f(rail_b[0] + nx * off), f(rail_b[1] + ny * off)))
    tk = ''
    for k in range(0, int(L), 4):
        cx, cy = rail_a[0] + ux * k, rail_a[1] + uy * k
        tk += 'M%s %sL%s %s' % (f(cx + nx * 7), f(cy + ny * 7), f(cx - nx * 7), f(cy - ny * 7))
    out.append('<path d="%s" stroke="#9A9A9A" stroke-width=".5"/>' % tk)
    out.append('<path d="M%s %sL%s %s" stroke="#5E5E5E" stroke-width="2.4"/>' % (f(rail_a[0] + nx * 9), f(rail_a[1] + ny * 9), f(rail_b[0] + nx * 9), f(rail_b[1] + ny * 9)))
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
        ou, ov = PH.get(ri, (0, 0))
        u = px * ca_ + py * sa_ - ou; v = -px * sa_ + py * ca_ - ov     # 점 → 격자 좌표
        i = round(u / su - nu / 2); j = round(v / sv - nv / 2)      # (px, py)는 구역 가운데
        h = mw / 2 + .4
        u0, u1 = i * su + h + ou, (i + nu) * su - h + ou
        v0, v1 = j * sv + h + ov, (j + nv) * sv - h + ov
        return [(uu * ca_ - vv * sa_, uu * sa_ + vv * ca_) for uu, vv in ((u0, v0), (u1, v0), (u1, v1), (u0, v1))]
    Z1 = block(0, 174.2, 51.3, 2, 2)      # 왼쪽 위 큰 구역 (블록 2x2)
    Z2 = block(0, 316.9, 143.7, 1, 1)     # 가운데 위 (이 자리는 왼쪽 위 동네 격자)
    Z3 = block(3, 552.0, 255.8, 2, 1)     # 오른쪽
    Z4 = block(2, 324.9, 390.7, 2, 2)     # 원이 퍼지는 곳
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
    out.append('<g class="p-bgm-hit" fill="#000" fill-opacity="0"><polygon points="%s"/></g>' % pts(Z4))   # 누르는 곳은 파란 네모 안만 (밖을 눌러도 켜지면 놀람)
    out.append('</svg>')
    return ''.join(out)


if __name__ == '__main__':
    s = build()
    print(len(s))
    open('/tmp/claude-0/s/081041107617/scratchpad/map_test.svg', 'w').write(s)
