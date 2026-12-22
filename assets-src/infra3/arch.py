#!/usr/bin/env python3
"""인프라 이주기 3편 그림: 이전 · 지금 운영 파이프라인(세로 SVG). python3 arch.py → before.svg · after.svg
같은 뼈대(개발 → 저장소 → 배포 세 갈래 → 운영 환경 → 외부 서비스 → 관측 · 백업, 왼쪽 되먹임)로 그려 나란히 비교한다."""
import sys, unicodedata
from html import escape

W = 460
L = 34            # 왼쪽 되먹임 화살표 자리를 비운 시작점
R = W - 14        # 오른쪽 끝
GAP = 10
BG = '#0A0A0B'
EDGE = 'rgba(255,255,255,.34)'
FILL = 'rgba(255,255,255,.04)'
SUB = 'rgba(255,255,255,.64)'
LABEL = 'rgba(255,255,255,.46)'
ACC = '#a48bff'
ACC_FILL = 'rgba(164,139,255,.14)'
# 같은 갈래는 같은 색: 웹 → CDN, 서버 · DB → 앱 서버, 앱 → 사용자 앱, 관측 · 백업, GPU
C = {'hub': ACC, 'web': '#6CB6FF', 'srv': '#5FD49A', 'app': '#FFB35C', 'obs': '#FF8FAB', 'gpu': '#FFD45C'}
LEGEND = {'hub': '파이프라인', 'web': '웹', 'srv': '서버 · DB', 'app': '앱', 'obs': '관측 · 백업', 'gpu': 'GPU'}
SANS = "-apple-system,BlinkMacSystemFont,'Apple SD Gothic Neo','Noto Sans KR',sans-serif"
MONO = "ui-monospace,'SF Mono',Menlo,monospace"
T_SIZE, S_SIZE, L_SIZE = 14, 12, 11
warn = []

def tw(s, size):
    w = 0.0
    for ch in s:
        if unicodedata.east_asian_width(ch) in 'WF' or ch == '→': w += 1.0
        elif ch == ' ': w += 0.28
        elif ch in '·.,()': w += 0.32
        elif ch.isupper(): w += 0.68
        else: w += 0.56
    return w * size

def fits(s, size, room, where):
    if tw(s, size) > room: warn.append(f'{where}: "{s}" {tw(s,size):.0f}px > {room:.0f}px')

def cols(n):
    w = (R - L - GAP * (n - 1)) / n
    return [(L + i * (w + GAP), w) for i in range(n)]

def box(x, y, w, title, lines, tone='plain', dashed=False, color=None):
    h = 30 + 17 * len(lines) + 6
    stroke = ACC if tone == 'acc' else (color or EDGE)
    fill = ACC_FILL if tone == 'acc' else FILL
    dash = ' stroke-dasharray="5 4"' if dashed else ''
    sop = ' stroke-opacity=".55"' if (color and tone != 'acc') else ''
    out = [f'<rect x="{x:.1f}" y="{y}" width="{w:.1f}" height="{h}" rx="8" fill="{fill}" stroke="{stroke}" stroke-width="{1.6 if tone == "acc" else 1.2}"{sop}{dash}/>']
    fits(title, T_SIZE, w - 20, title)
    out.append(f'<text x="{x+11:.1f}" y="{y+22}" fill="{color or "#fff"}" font-size="{T_SIZE}" font-weight="600">{escape(title)}</text>')
    for i, s in enumerate(lines):
        fits(s, S_SIZE, w - 20, title)
        out.append(f'<text x="{x+11:.1f}" y="{y+41+17*i}" fill="{SUB}" font-size="{S_SIZE}">{escape(s)}</text>')
    return out, h

def label(x, y, s):
    return f'<text x="{x:.1f}" y="{y}" fill="{LABEL}" font-family="{MONO}" font-size="{L_SIZE}">{escape(s)}</text>'

def arrow(x1, y1, x2, y2, color, head=True, dashed=False):
    dash = ' stroke-dasharray="4 4"' if dashed else ''
    out = [f'<line x1="{x1:.1f}" y1="{y1}" x2="{x2:.1f}" y2="{y2}" stroke="{color}" stroke-width="1.4"{dash}/>']
    if head:
        out.append(f'<path d="M{x2-4.5:.1f},{y2-7} L{x2:.1f},{y2} L{x2+4.5:.1f},{y2-7}" fill="none" stroke="{color}" stroke-width="1.4"/>')
    return out

def diagram(d):
    flow = ACC if d['accent'] else EDGE
    hub_tone = 'acc' if d['accent'] else 'plain'
    o, y = [], 16
    # 범례: 색 점 + 이름
    lx = L
    for k in d['legend']:
        o.append(f'<circle cx="{lx+4:.1f}" cy="{y+5}" r="4" fill="{C[k]}"/>')
        o.append(f'<text x="{lx+13:.1f}" y="{y+9}" fill="{SUB}" font-size="{L_SIZE}">{escape(LEGEND[k])}</text>')
        lx += 13 + tw(LEGEND[k], L_SIZE) + 16
    y += 28
    # 개발
    g, h = box(L, y, R - L, '개발', [d['dev']]); o += g
    dev_mid, y = y + h / 2, y + h
    o += arrow((L + R) / 2, y, (L + R) / 2, y + 24, flow); y += 24
    # 저장소
    g, h = box(L, y, R - L, d['hub_t'], [d['hub']], hub_tone); o += g; y += h
    # 세 갈래 배포
    c3 = cols(3); mids = [x + w / 2 for x, w in c3]
    o.append(f'<line x1="{(L+R)/2:.1f}" y1="{y}" x2="{(L+R)/2:.1f}" y2="{y+14}" stroke="{flow}" stroke-width="1.4"/>')
    o.append(f'<line x1="{mids[0]:.1f}" y1="{y+14}" x2="{mids[2]:.1f}" y2="{y+14}" stroke="{flow}" stroke-width="1.4"/>')
    for m in mids: o += arrow(m, y + 14, m, y + 40, flow)
    y += 40
    lane_h = 0
    lane_c = [C['web'], C['srv'], C['app']]
    for (x, w), (t, ls), lc in zip(c3, d['lanes'], lane_c):
        g, h = box(x, y, w, t, ls, color=lc); o += g; lane_h = max(lane_h, h)
    y += lane_h
    # 운영 환경
    zone_top = y + 22
    for m, lc in zip(mids, lane_c): o += arrow(m, y, m, zone_top + 30, lc)
    zx1, zx2 = L - 8, c3[1][0] + c3[1][1] + 8
    rowA = zone_top + 30
    # 칸 셋(두 칸은 묶음 안, 셋째는 묶음 밖)
    hA = 0
    parts = []
    for (x, w), (t, ls), lc in zip(c3, d['run_a'], lane_c):
        g, h = box(x, rowA, w, t, ls, color=lc); parts += g; hA = max(hA, h)
    rowB = rowA + hA + 16
    span_w = c3[1][0] + c3[1][1] - L
    gb, hB = box(L, rowB, span_w, d['run_b'][0], d['run_b'][1], dashed=d['run_b_dashed'])
    parts += gb
    if d.get('gpu'):
        gx, gw = c3[2]
        gg, gh = box(gx, rowB, gw, d['gpu'][0], d['gpu'][1], dashed=True, color=C['gpu']); parts += gg
        parts.append(f'<line x1="{L+span_w:.1f}" y1="{rowB+hB/2:.1f}" x2="{gx:.1f}" y2="{rowB+hB/2:.1f}" stroke="{EDGE}" stroke-width="1.2" stroke-dasharray="4 4"/>')
    if d.get('s3_links'):
        for m in mids[:2]:
            parts.append(f'<line x1="{m:.1f}" y1="{rowA+hA}" x2="{m:.1f}" y2="{rowB}" stroke="{EDGE}" stroke-width="1.2"/>')
    zone_bottom = rowB + hB + 10
    o.append(f'<rect x="{zx1:.1f}" y="{zone_top}" width="{zx2-zx1:.1f}" height="{zone_bottom-zone_top}" rx="12" fill="rgba(255,255,255,.025)" stroke="rgba(255,255,255,.2)" stroke-width="1"/>')
    o.append(label(mids[0] + 10, zone_top + 18, d['zone']))
    o += parts
    y = zone_bottom + 26
    # 외부 서비스
    o.append(label(L, y - 8, d['ext_label']))
    g, h = box(L, y, R - L, d['ext_t'], d['ext']); o += g; y += h + 30
    # 관측 · 백업
    o.append(label(L, y - 8, '관측 · 백업'))
    obs_top, hh = y, 0
    for (x, w), (t, ls) in zip(c3, d['obs']):
        g, h = box(x, y, w, t, ls, color=C['obs']); o += g; hh = max(hh, h)
    y += hh
    # 되먹임: 관측 → 개발
    fb_y = obs_top + hh / 2
    fb = C['obs']
    o.append(f'<path d="M{L},{fb_y:.1f} H{L-18} V{dev_mid:.1f} H{L-2}" fill="none" stroke="{fb}" stroke-width="1.4" stroke-dasharray="{"" if d["accent"] else "4 4"}"/>')
    o.append(f'<path d="M{L-9},{dev_mid-4.5:.1f} L{L-2},{dev_mid:.1f} L{L-9},{dev_mid+4.5:.1f}" fill="none" stroke="{fb}" stroke-width="1.4"/>')
    H = y + 18
    body = '\n'.join(s for s in o if s)
    return (f'<svg viewBox="0 0 {W} {H}" role="img" aria-label="{escape(d["aria"])}" '
            f'style="width:100%;max-width:560px;height:auto;display:block;margin:0 auto" font-family="{SANS}">'
            f'<rect width="{W}" height="{H}" rx="12" fill="{BG}"/>\n{body}\n</svg>')

EXT = [
    '로그인(카카오 · 애플 · 구글) · 푸시(Expo) · 지도(카카오)',
    '사용 분석(PostHog) · 광고(AdMob)',
]
BEFORE = dict(
    accent=False, legend=['web', 'srv', 'app', 'obs'],
    aria='이전 운영 파이프라인. 개발과 저장소는 같지만, 배포는 웹은 웹 호스팅이, DB와 함수는 업체 CLI로, 앱은 빌드 서비스로 세 갈래로 흩어지고, 운영 환경은 관리형 서비스 두 곳, GPU 자리는 없다. 관측은 오류 수집과 업체 대시보드, 백업은 매일 DB만.',
    dev='로컬 스택 · AI 에이전트(Claude Code)',
    hub_t='저장소 · GitHub', hub='코드 · DB 마이그레이션 · 함수',
    lanes=[('웹', ['Vercel이 main을', '받아 자동 빌드']),
           ('DB · 함수', ['업체 CLI로 바로', '설정은 대시보드']),
           ('앱', ['OTA 명령', 'EAS → 스토어'])],
    zone='관리형 서비스',
    run_a=[('Vercel', ['웹 호스팅', '웹 · 콘솔 · 공유 링크']),
           ('관리형 Supabase', ['DB · 로그인 · 실시간', '함수 · 사진 저장']),
           ('사용자 앱', ['iOS · Android'])],
    run_b=('GPU · 영상 자리 없음', ['파일 하나 50MB 한도']), run_b_dashed=True,
    ext_label='외부 서비스', ext_t='앱이 직접 붙는 서비스', ext=EXT,
    obs=[('Sentry', ['오류 수집', '웹 감시']),
         ('백업', ['매일 DB만', 'GitHub Actions']),
         ('설정 · 로그', ['업체마다', '대시보드에서'])],
)
AFTER = dict(
    accent=True, legend=['hub', 'web', 'srv', 'app', 'gpu', 'obs'],
    aria='지금 운영 파이프라인. 개발 다음 저장소가 기준이 되고, 웹은 CI가 키 없이 자동 배포, 서버와 DB는 백업을 먼저 뜨는 명령으로, 앱은 검사를 통과한 OTA로 나간다. 운영 환경은 AWS 서울 한 곳(CDN, 앱 서버, S3)이고 GPU 일꾼은 갈아 끼운다. 외부 서비스는 그대로이고, 관측은 Sentry 오류 수집과 서버 감시, 백업은 매일 S3와 바깥 사본, 예산 알림과 용도별 계정.',
    dev='로컬 격리 스택 · AI 에이전트(Claude Code)',
    hub_t='저장소 · GitHub main', hub='코드 · DB 마이그레이션 · 서버 구성 · 배포 스크립트',
    lanes=[('웹', ['CI가 자동 빌드', '키 없는 OIDC']),
           ('서버 · DB', ['저장소의 명령', 'DB는 백업부터']),
           ('앱', ['OTA 명령 · 검사', 'EAS → 스토어'])],
    zone='AWS 서울',
    run_a=[('CloudFront', ['웹 · 영상 전송', '엣지 함수']),
           ('앱 서버 · EC2', ['오픈소스 Supabase', 'Caddy · Docker']),
           ('사용자 앱', ['iOS · Android'])],
    run_b=('저장 · S3', ['사진 · 영상 · 웹 · 백업, S3 API로만']), run_b_dashed=False,
    gpu=('GPU 일꾼', ['대여 · 언제든 교체']), s3_links=True,
    ext_label='외부 서비스 · 그대로', ext_t='앱이 직접 붙는 서비스', ext=EXT,
    obs=[('Sentry', ['오류 수집', '서버 감시 → 메일']),
         ('백업', ['매일 S3', '바깥 사본(GitHub)']),
         ('비용 · 권한', ['예산 알림', '용도별 계정'])],
)

if __name__ == '__main__':
    out = sys.argv[1] if len(sys.argv) > 1 else '.'
    for name, d in (('before', BEFORE), ('after', AFTER)):
        open(f'{out}/{name}.svg', 'w', encoding='utf-8').write(diagram(d))
    print('\n'.join(warn) if warn else '글자 넘침 없음')
