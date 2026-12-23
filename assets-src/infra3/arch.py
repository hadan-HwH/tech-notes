#!/usr/bin/env python3
"""인프라 이주기 3편 그림: 이전 · 지금 운영 파이프라인. python3 arch.py 하면 글 파일 속 두 그림을 다시 그려 끼운다.
같은 뼈대(개발 → 저장소 → 배포 세 갈래 → 운영 환경 → 외부 서비스 → 관측 · 백업, 왼쪽 되먹임)로 그려 나란히 비교한다.
넓은 화면은 svg.dg-svg(검은 판 안쪽 폭 584), 폰은 dg-narrow 상자. 색은 global.css 의 --lane-*, 바탕은 두 테마 모두 검은 판(is-black)이다."""
import pathlib
import re
import sys
import unicodedata
from html import escape

W = 584
L, R = 26, W - 1
GAP = 12
NAME, TEXT, LINE = 14, 12.5, 17
PAD = 13
LANES = ['is-web', 'is-srv', 'is-app']
warn = []


def tw(s, size):
    w = 0.0
    for ch in s:
        if unicodedata.east_asian_width(ch) in 'WF' or ch == '→':
            w += 0.92
        elif ch == ' ':
            w += 0.26
        elif ch in '·.,()':
            w += 0.32
        elif ch.isupper():
            w += 0.68
        else:
            w += 0.56
    return w * size


def cols(n):
    w = (R - L - GAP * (n - 1)) / n
    return [(L + i * (w + GAP), w) for i in range(n)]


def n(v):
    return f'{v:.1f}'.rstrip('0').rstrip('.')


def box(x, y, w, title, lines, cls=''):
    h = 30 + LINE * len(lines) + 5
    for s, size in [(title, NAME), *((s, TEXT) for s in lines)]:
        if tw(s, size) > w - PAD * 2 + 4:
            warn.append(f'{title}: "{s}" {tw(s, size):.0f} > {w - PAD * 2:.0f}')
    c = f' class="{cls}"' if cls else ''
    on = ' is-on' if cls == 'is-mark' else ''
    o = [f'<rect x="{n(x)}" y="{n(y)}" width="{n(w)}" height="{h}" rx="8"{c}/>',
         f'<text x="{n(x + PAD)}" y="{n(y + 21)}" class="is-name is-start">{escape(title)}</text>']
    o += [f'<text x="{n(x + PAD)}" y="{n(y + 40 + LINE * i)}" class="is-start{on}">{escape(s)}</text>'
          for i, s in enumerate(lines)]
    return o, h


def down(x, y1, y2, cls=''):
    c = f' class="{cls}"' if cls else ''
    return [f'<path d="M{n(x)} {n(y1)}V{n(y2 - 6)}"{c}/>',
            f'<polygon points="{n(x - 4.5)},{n(y2 - 7)} {n(x + 4.5)},{n(y2 - 7)} {n(x)},{n(y2)}"{c}/>']


def wide(d):
    hub = 'is-hub' if d['accent'] else ''
    hc = f' class="{hub}"' if hub else ''
    c3 = cols(3)
    mids = [x + w / 2 for x, w in c3]
    mid = (L + R) / 2
    o, y = [], 1
    g, h = box(L, y, R - L, '개발', [d['dev']])
    o += g
    dev_mid = y + h / 2
    y += h
    o += down(mid, y, y + 24, hub)
    y += 24
    g, h = box(L, y, R - L, d['hub_t'], [d['hub']], 'is-mark' if d['accent'] else '')
    o += g
    y += h
    # 배포 세 갈래
    o.append(f'<path d="M{n(mid)} {n(y)}V{n(y + 14)}M{n(mids[0])} {n(y + 14)}H{n(mids[2])}"{hc}/>')
    for m in mids:
        o += down(m, y + 14, y + 36, hub)
    y += 36
    hh = 0
    for (x, w), (t, ls), lc in zip(c3, d['lanes'], LANES):
        g, h = box(x, y, w, t, ls, lc)
        o += g
        hh = max(hh, h)
    y += hh
    # 운영 환경
    zone, top = y + 20, y + 46
    parts, hh = [], 0
    for (x, w), (t, ls), lc in zip(c3, d['run_a'], LANES):
        g, h = box(x, top, w, t, ls, lc)
        parts += g
        hh = max(hh, h)
    low = top + hh + 16
    span = c3[1][0] + c3[1][1] - L
    g, h = box(L, low, span, *d['run_b'], 'is-ghost' if d['run_b_dashed'] else '')
    parts += g
    if 'gpu' in d:
        gx, gw = c3[2]
        g, _ = box(gx, low, gw, *d['gpu'], 'is-ghost')
        parts += g
        parts.append(f'<path d="M{n(L + span)} {n(low + h / 2)}H{n(gx)}" class="is-weak"/>')
        parts += [f'<path d="M{n(m)} {n(top + hh)}V{n(low)}"/>' for m in mids[:2]]
    end = low + h + 9
    o.append(f'<rect x="{L - 8}" y="{n(zone)}" width="{n(span + 14)}" height="{n(end - zone)}" rx="12" class="is-band"/>')
    o.append(f'<text x="{n(L + PAD)}" y="{n(zone + 17)}" class="is-start">{escape(d["zone"])}</text>')
    for m, lc in zip(mids, LANES):
        o += down(m, y, top, lc)
    o += parts
    y = end + 18
    g, h = box(L, y, R - L, d['ext_t'], d['ext'])
    o += g
    y += h + 32
    # 관측 · 백업과 되먹임
    o.append(f'<text x="{L}" y="{n(y - 9)}" class="is-start">관측 · 백업</text>')
    hh = 0
    for (x, w), (t, ls) in zip(c3, d['obs']):
        g, h = box(x, y, w, t, ls)
        o += g
        hh = max(hh, h)
    fb = y + hh / 2
    weak = '' if d['accent'] else ' class="is-weak"'
    o.append(f'<path d="M{L} {n(fb)}H8V{n(dev_mid)}H{L - 6}"{hc or weak}/>')
    o.append(f'<polygon points="{L - 7},{n(dev_mid - 4.5)} {L - 7},{n(dev_mid + 4.5)} {L},{n(dev_mid)}"{hc}/>')
    return (f'<svg class="dg-svg" viewBox="0 0 {W} {n(y + hh + 1)}" style="--dg-t:{TEXT}px;--dg-n:{NAME}px" '
            f'aria-hidden="true">' + ''.join(o) + '</svg>')


def node(title, lines, cls='', small=''):
    c = f'dg-node {cls}'.strip()
    s = f'<small>{escape(small)}</small>' if small else ''
    keep = lambda x: escape(x).replace('(', '&#8288;(')  # 여는 괄호 앞에서 줄이 갈라지지 않게
    return f'<div class="{c}"><b>{escape(title)}</b>' + ''.join(f'<span>{keep(x)}</span>' for x in lines) + s + '</div>'


def narrow(d):
    o = [node('개발', [d['dev']]), '<p class="dg-hop"></p>',
         node(d['hub_t'], [d['hub']], 'is-mark' if d['accent'] else ''), '<p class="dg-hop">세 갈래로 배포</p>']
    for i, ((lt, ls), (rt, rs), lc) in enumerate(zip(d['lanes'], d['run_a'], LANES)):
        row = 'dg-row' + (' dg-tight' if i else '')
        o.append(f'<div class="{row}">' + node(f'{lt} → {rt}', [' '.join(ls) if d['join'][i] else ', '.join(ls), ' · '.join(rs)], lc,
                                                '' if i == 2 else d['zone']) + '</div>')
    if 'gpu' in d:
        o.append('<div class="dg-row dg-2 dg-keep dg-tight">')
        o.append(node(d['run_b'][0], d['run_b'][1], '', d['zone']))
        o.append(node(d['gpu'][0], d['gpu'][1], 'is-ghost'))
        o.append('</div>')
    else:
        o.append('<div class="dg-row dg-tight">' + node(d['run_b'][0], d['run_b'][1], 'is-ghost') + '</div>')
    o.append('<div class="dg-row dg-tight">' + node(d['ext_t'], d['ext']) + '</div>')
    lines = [f'{t}: ' + (' ' if t == '설정 · 로그' else ', ').join(ls) for t, ls in d['obs']]
    o.append('<div class="dg-row dg-tight">' + node('관측 · 백업', lines) + '</div>')
    o.append(f'<p class="dg-sub dg-foot">{d["back"]}</p>')
    return '<div class="dg-narrow">\n' + '\n'.join(o) + '\n</div>'


def figure(d):
    return (f'<figure class="dg is-black" aria-label="{escape(d["aria"])}">\n'
            f'<p class="dg-title">{d["title"]}</p>\n<p class="dg-sub">{d["sub"]}</p>\n'
            '<p class="dg-legend"><span class="is-web">웹</span><span class="is-srv">서버 · DB</span><span class="is-app">앱</span></p>\n'
            f'{wide(d)}\n{narrow(d)}\n</figure>\n')


EXT = ['로그인(카카오 · 애플 · 구글) · 푸시(Expo) · 지도(카카오)', '사용 분석(PostHog) · 광고(AdMob)']
BEFORE = dict(
    accent=False,
    title='이전: 배포는 세 갈래, 운영은 업체 몫',
    sub='2026-10 이전 · 같은 색은 같은 갈래 · 점선은 비어 있거나 약한 고리',
    aria='이전 운영 파이프라인. 개발과 저장소는 같지만, 배포는 웹은 웹 호스팅이, DB와 함수는 업체 CLI로, 앱은 빌드 서비스로 세 갈래로 흩어지고, 운영 환경은 관리형 서비스 두 곳, GPU 자리는 없다. 관측은 오류 수집과 업체 대시보드, 백업은 매일 DB만.',
    dev='로컬 스택 · AI 에이전트(Claude Code)',
    hub_t='저장소 · GitHub', hub='코드 · DB 마이그레이션 · 함수',
    lanes=[('웹', ['Vercel이 main을', '받아 자동 빌드']),
           ('DB · 함수', ['업체 CLI로 바로', '설정은 대시보드']),
           ('앱', ['OTA 명령', 'EAS → 스토어'])],
    join=[True, False, False],
    zone='관리형 서비스',
    run_a=[('Vercel', ['웹 호스팅', '웹 · 콘솔 · 공유 링크']),
           ('관리형 Supabase', ['DB · 로그인 · 실시간', '함수 · 사진 저장']),
           ('사용자 앱', ['iOS · Android'])],
    run_b=('GPU · 영상 자리 없음', ['파일 하나 50MB 한도']), run_b_dashed=True,
    ext_t='외부 서비스', ext=EXT,
    obs=[('Sentry', ['오류 수집', '웹 감시']),
         ('백업', ['매일 DB만', 'GitHub Actions']),
         ('설정 · 로그', ['업체마다', '대시보드에서'])],
    back='감시 결과가 개발로 돌아오는 고리는 약했습니다',
)
AFTER = dict(
    accent=True,
    title='지금: 저장소가 기준, 운영은 클라우드 한 곳',
    sub='2026-11 기준 · 같은 색은 같은 갈래 · 점선은 언제든 갈아 끼우는 자리',
    aria='지금 운영 파이프라인. 개발 다음 저장소가 기준이 되고, 웹은 CI가 키 없이 자동 배포, 서버와 DB는 백업을 먼저 뜨는 명령으로, 앱은 검사를 통과한 OTA로 나간다. 운영 환경은 AWS 서울 한 곳(CDN, 앱 서버, S3)이고 GPU 워커는 갈아 끼운다. 외부 서비스는 그대로이고, 관측은 Sentry 오류 수집과 서버 감시, 백업은 매일 S3와 바깥 사본, 예산 알림과 용도별 계정. 알림은 다시 개발로 돌아간다.',
    dev='로컬 격리 스택 · AI 에이전트(Claude Code)',
    hub_t='저장소 · GitHub main', hub='코드 · DB 마이그레이션 · 서버 구성 · 배포 스크립트',
    lanes=[('웹', ['CI가 자동 빌드', '키 없는 OIDC']),
           ('서버 · DB', ['저장소의 명령', 'DB는 백업부터']),
           ('앱', ['OTA 명령 · 검사', 'EAS → 스토어'])],
    join=[False, False, False],
    zone='AWS 서울',
    run_a=[('CloudFront', ['웹 · 영상 전송', '엣지 함수']),
           ('앱 서버 · EC2', ['오픈소스 Supabase', 'Caddy · Docker']),
           ('사용자 앱', ['iOS · Android'])],
    run_b=('저장 · S3', ['사진 · 영상 · 웹 · 백업, S3 API로만']), run_b_dashed=False,
    gpu=('GPU 워커', ['대여 · 언제든 교체']),
    ext_t='외부 서비스 · 그대로', ext=EXT,
    obs=[('Sentry', ['오류 수집', '서버 감시 → 메일']),
         ('백업', ['매일 S3', '바깥 사본(GitHub)']),
         ('비용 · 권한', ['예산 알림', '용도별 계정'])],
    back='알림은 다시 개발로 돌아갑니다',
)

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
    put({'before': figure(BEFORE), 'after': figure(AFTER)}, 'wevolley-infra-migration-3.md')
    print('\n'.join(warn) if warn else '글자 넘침 없음')
