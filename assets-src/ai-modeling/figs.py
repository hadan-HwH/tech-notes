#!/usr/bin/env python3
"""AI 모델링 글의 그림 둘(서브 궤적, 분석 비용). python3 figs.py 하면 글 파일 속 두 그림을 다시 그려 끼운다.
색과 글자는 블로그 스타일(global.css 의 dg-svg · dg-keys · dg-rg)을 쓰고, 바탕은 두 테마 모두 검은 판(is-black)이다.
판 안쪽 폭(넓은 화면 584, 폰 288)에 맞춰 그려 글자가 줄지 않는다."""
import math
import pathlib
import re
import sys

# ── 궤적: 시속 80km 서브, 옆에서 본 모습(공기 저항 없음)
V = 80 / 3.6                 # 가로 속도 m/s
G = 9.8
X0, Y0, VY = -1.0, 3.05, 1.3  # 엔드라인 1m 뒤에서, 높이 3.05m, 살짝 위로
T_HIT = 0.788                # 리시브 접촉(초)
NET_X, NET_H = 9.0, 2.43


def ball(t):
    if t <= T_HIT:
        return X0 + V * t, Y0 + VY * t - G * t * t / 2
    x, y = ball(T_HIT)
    d = t - T_HIT
    return x - 5.6 * d, y + 6.6 * d - G * d * d / 2


assert ball(9.0 / V + 1 / V)[1] > NET_H + 0.15, '네트에 걸린다'


def f(v):
    return f'{v:.1f}'.rstrip('0').rstrip('.')


def svg(cls, w, floor, sx, sy, x_pad, style, small):
    def px(m):
        return x_pad + (m - X0) * sx

    def py(m):
        return floor - m * sy

    def dots(ts, name):
        return f'<path class="{name}" d="' + ''.join(f'M{f(px(ball(t)[0]))} {f(py(ball(t)[1]))}h0' for t in ts) + '"/>'

    o = []
    # 바닥과 네트
    o.append(f'<path d="M0 {floor}H{w}"/>')
    o.append(f'<path d="M{f(px(NET_X))} {floor}V{f(py(NET_H))}" style="stroke-width:2"/>')
    o.append(f'<text x="{f(px(NET_X) + 7)}" y="{f(floor - 10)}" class="is-start">네트 2.43m</text>')
    # 손에 닿는 두 자리에서 바닥 눈금까지 내린 선
    hits = [(0.0, '서브 접촉', '0초'), (T_HIT, '리시브 접촉', '0.788초')]
    r = 8 if small else 11
    for t, _, _ in hits:
        x, y = px(ball(t)[0]), py(ball(t)[1])
        o.append(f'<path class="is-hit" d="M{f(x)} {f(y + r)}V{floor + (24 if small else 26)}"/>')
    # 60fps 와 5fps 장
    n = int((T_HIT + (0.14 if small else 0.2)) * 60)
    o.append(dots([k / 60 for k in range(n + 1)], 'is-fine'))
    o.append(dots([0.1, 0.3, 0.5, 0.7, 0.9], 'is-coarse'))
    for t, _, _ in hits:
        x, y = px(ball(t)[0]), py(ball(t)[1])
        o.append(f'<circle class="is-hit" cx="{f(x)}" cy="{f(y)}" r="{r}"/>')
    # 5fps 사이 거리
    a, b = px(ball(0.1)[0]), px(ball(0.3)[0])
    top = py(max(ball(0.1)[1], ball(0.3)[1])) - (15 if small else 19)
    o.append(f'<path d="M{f(a)} {f(top + 6)}V{f(top)}H{f(b)}V{f(top + 6)}"/>')
    o.append(f'<text x="{f((a + b) / 2)}" y="{f(top - 7)}" class="is-on">0.2초에 4.4m</text>')
    # 바닥 눈금: 5fps 장의 시각, 그 아래 줄에 손에 닿은 시각
    for t in (0.1, 0.3, 0.5, 0.7):
        x = px(ball(t)[0])
        o.append(f'<path d="M{f(x)} {floor}v4"/><text x="{f(x)}" y="{floor + 17}">{t}초</text>')
    lx, ly = px(ball(0.9)[0]), py(ball(0.9)[1])
    o.append(f'<text x="{f(lx + (9 if small else 13))}" y="{f(ly + 4)}" class="is-start">0.9초</text>')
    y2 = floor + (39 if small else 42)
    o.append(f'<text x="0" y="{y2}" class="is-name is-start">서브 접촉 0초</text>')
    xe = w if small else px(ball(T_HIT)[0]) + 44
    o.append(f'<text x="{f(xe)}" y="{y2}" class="is-name is-end">리시브 접촉 0.788초</text>')
    h = y2 + 8
    return f'<svg class="{cls}" viewBox="0 0 {w} {h}" style="{style}" aria-hidden="true">' + ''.join(o) + '</svg>'


def trajectory():
    wide = svg('dg-svg', 584, 206, 28.6, 52, 14, '--dg-t:12.5px;--dg-n:14px', False)
    narrow = svg('dg-svg-s', 288, 138, 14, 32, 12, '--dg-t:12px;--dg-n:13px;--dot:2.4;--dot-big:10', True)
    return f'''<figure class="dg is-black" aria-label="시속 80km 서브를 옆에서 본 궤적. 60fps로 찍은 사진은 37cm 간격으로 촘촘하고, 5fps로 찍은 사진은 4.4m 간격이라 0.1초, 0.3초, 0.5초, 0.7초, 0.9초에만 있다. 서브 접촉(0초)과 리시브 접촉(0.788초)은 모두 5fps 사진 사이에 있어 찍히지 않는다">
<p class="dg-title">5fps 사진은 공이 손에 닿는 순간을 지나칩니다</p>
<p class="dg-sub">시속 80km 서브를 옆에서 본 궤적</p>
<p class="dg-keys"><span class="is-fine">60fps 사진, 37cm마다</span><span>5fps 사진, 4.4m마다</span><span class="is-hit">손에 닿는 순간</span></p>
{wide}
<div class="dg-narrow">
{narrow}
</div>
</figure>
'''


# ── 비용: 로그 눈금 100원 ~ 1,000만 원
LO, HI = 100, 10_000_000


def at(v):
    return round(math.log10(v / LO) / math.log10(HI / LO) * 100, 1)


def row(name, note, lo, hi, value, cls=''):
    small = f'<small>{note}</small>' if note else ''
    return (f'<div class="dg-rg{cls}" style="--a: {at(lo)}%; --b: {at(hi)}%">'
            f'<b>{name}{small}</b><i></i><em>{value}</em></div>')


def cost():
    ticks = [('100원', 100), ('1천', 1000), ('1만', 10_000), ('10만', 100_000), ('100만', 1_000_000), ('1천만', HI)]
    axis = ''.join(f'<span style="--at: {at(v)}%">{t}</span>' for t, v in ticks)
    rows = [
        '<p>범용 AI(Opus 5.5)</p>',
        row('플레이 구간 나누기', '처음 방식', 59_000, 59_000, '5.9만 원'),
        row('플레이 구간 나누기', '요청을 줄인 방식', 14_000, 17_000, '1.4만～1.7만 원'),
        row('공을 친 순간까지', '요청을 줄인 방식', 100_000, 190_000, '10만～19만 원'),
        row('매 프레임 선수까지', '1초에 60장', 2_360_000, 2_360_000, '236만 원', ' is-est'),
        '<p>우리 엔진</p>',
        row('선수 추적까지', 'GPU 실측 전', 220, 1_500, '220～1,500원', ' is-est is-mark'),
        f'<div class="dg-rg is-axis"><b></b><i>{axis}</i><em></em></div>',
    ]
    return ('''<figure class="dg is-black" aria-label="1시간 경기를 분석하는 비용, 눈금 한 칸이 10배. 범용 AI(Opus 5.5)로 플레이 구간을 나누면 처음 방식은 약 5.9만 원, 요청을 줄인 방식은 약 1.4만~1.7만 원, 공을 친 순간까지 보면 약 10만~19만 원이고 모두 실측이다. 매 프레임 선수까지 보면 약 236만 원(추정), 우리 엔진은 선수 추적까지 약 220~1,500원(추정)">
<p class="dg-title">자세히 볼수록 범용 AI의 비용은 크게 뜁니다</p>
<p class="dg-sub">1시간 경기 · 눈금 한 칸이 10배 · 1달러 1,400원</p>
<p class="dg-keys"><span class="is-real">실측</span><span class="is-est">추정</span></p>
<div class="dg-bars dg-ranges">
''' + '\n'.join(rows) + '\n</div>\n</figure>\n')


def put(figs, post):
    """폴더를 주면 거기에 .html 로, 안 주면 글 파일 속 같은 제목의 그림을 제자리에서 바꾼다."""
    if len(sys.argv) > 1:
        for name, html in figs.items():
            (pathlib.Path(sys.argv[1]) / f'{name}.html').write_text(html, encoding='utf-8')
        return
    path = pathlib.Path(__file__).resolve().parents[2] / 'src/content/posts' / post
    s = path.read_text(encoding='utf-8')
    for html in figs.values():
        title = re.search(r'<p class="dg-title">.*?</p>', html).group(0)
        s, n = re.subn(r'<figure class="dg[^>]*>\n' + re.escape(title) + r'.*?</figure>', lambda _: html.rstrip('\n'), s, flags=re.S)
        assert n == 1, f'글에서 못 찾음: {title}'
    path.write_text(s, encoding='utf-8')
    print('글 파일 갱신')


if __name__ == '__main__':
    put({'trajectory': trajectory(), 'cost': cost()}, 'wevolley-ai-modeling.md')
    print('네트 위 높이', round(ball(10 / V)[1], 2), '리시브 높이', round(ball(T_HIT)[1], 2), '리시브 자리', round(ball(T_HIT)[0], 2))
