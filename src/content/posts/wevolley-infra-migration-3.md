---
title: '위볼리 인프라 이주기 3편: 운영 파이프라인, 전과 후'
description: '서버를 옮기고 GPU를 붙이면서, 업체마다 흩어져 있던 운영을 저장소에서 시작하는 하나의 파이프라인으로 묶었어요. 전과 후를 그림 두 장으로 비교했어요.'
date: 2026-11-02
cover: 'pipes'
tags: ['위볼리', '인프라', '아키텍처', 'DevOps', '이주기']
---

서버를 옮기고 나면, 운영하는 방식도 달라질까요?

[1편](/posts/wevolley-infra-migration/)에는 왜 옮겼는지를, [2편](/posts/wevolley-infra-migration-2/)에는 어떻게 옮겼는지를 썼습니다. 이번 편은 옮긴 뒤의 운영 파이프라인을 그림 두 장으로 비교합니다.

결론부터 말하면, 업체마다 흩어져 있던 운영을 저장소에서 시작하는 하나의 흐름으로 묶었습니다.

## 이전: 업체마다 따로 흐르던 운영

<figure class="dg" aria-label="이전 운영 파이프라인">
<p class="dg-title">이전: 배포는 세 갈래, 운영은 업체 몫</p>
<p class="dg-sub">2026-10 이전 · 같은 색은 같은 갈래 · 점선은 비어 있거나 약한 고리</p>
<svg viewBox="0 0 460 699" role="img" aria-label="이전 운영 파이프라인. 개발과 저장소는 같지만, 배포는 웹은 웹 호스팅이, DB와 함수는 업체 CLI로, 앱은 빌드 서비스로 세 갈래로 흩어지고, 운영 환경은 관리형 서비스 두 곳, GPU 자리는 없다. 관측은 오류 수집과 업체 대시보드, 백업은 매일 DB만." style="width:100%;max-width:560px;height:auto;display:block;margin:0 auto" font-family="-apple-system,BlinkMacSystemFont,'Apple SD Gothic Neo','Noto Sans KR',sans-serif"><rect width="460" height="699" rx="12" fill="#0A0A0B"/>
<circle cx="38.0" cy="21" r="4" fill="#6CB6FF"/>
<text x="47.0" y="25" fill="rgba(255,255,255,.64)" font-size="11">웹</text>
<circle cx="78.0" cy="21" r="4" fill="#5FD49A"/>
<text x="87.0" y="25" fill="rgba(255,255,255,.64)" font-size="11">서버 · DB</text>
<circle cx="153.6" cy="21" r="4" fill="#FFB35C"/>
<text x="162.6" y="25" fill="rgba(255,255,255,.64)" font-size="11">앱</text>
<circle cx="193.6" cy="21" r="4" fill="#FF8FAB"/>
<text x="202.6" y="25" fill="rgba(255,255,255,.64)" font-size="11">관측 · 백업</text>
<rect x="34.0" y="44" width="412.0" height="53" rx="8" fill="rgba(255,255,255,.04)" stroke="rgba(255,255,255,.34)" stroke-width="1.2"/>
<text x="45.0" y="66" fill="#fff" font-size="14" font-weight="600">개발</text>
<text x="45.0" y="85" fill="rgba(255,255,255,.64)" font-size="12">로컬 스택 · AI 에이전트(Claude Code)</text>
<line x1="240.0" y1="97" x2="240.0" y2="121" stroke="rgba(255,255,255,.34)" stroke-width="1.4"/>
<path d="M235.5,114 L240.0,121 L244.5,114" fill="none" stroke="rgba(255,255,255,.34)" stroke-width="1.4"/>
<rect x="34.0" y="121" width="412.0" height="53" rx="8" fill="rgba(255,255,255,.04)" stroke="rgba(255,255,255,.34)" stroke-width="1.2"/>
<text x="45.0" y="143" fill="#fff" font-size="14" font-weight="600">저장소 · GitHub</text>
<text x="45.0" y="162" fill="rgba(255,255,255,.64)" font-size="12">코드 · DB 마이그레이션 · 함수</text>
<line x1="240.0" y1="174" x2="240.0" y2="188" stroke="rgba(255,255,255,.34)" stroke-width="1.4"/>
<line x1="99.3" y1="188" x2="380.7" y2="188" stroke="rgba(255,255,255,.34)" stroke-width="1.4"/>
<line x1="99.3" y1="188" x2="99.3" y2="214" stroke="rgba(255,255,255,.34)" stroke-width="1.4"/>
<path d="M94.8,207 L99.3,214 L103.8,207" fill="none" stroke="rgba(255,255,255,.34)" stroke-width="1.4"/>
<line x1="240.0" y1="188" x2="240.0" y2="214" stroke="rgba(255,255,255,.34)" stroke-width="1.4"/>
<path d="M235.5,207 L240.0,214 L244.5,207" fill="none" stroke="rgba(255,255,255,.34)" stroke-width="1.4"/>
<line x1="380.7" y1="188" x2="380.7" y2="214" stroke="rgba(255,255,255,.34)" stroke-width="1.4"/>
<path d="M376.2,207 L380.7,214 L385.2,207" fill="none" stroke="rgba(255,255,255,.34)" stroke-width="1.4"/>
<rect x="34.0" y="214" width="130.7" height="70" rx="8" fill="rgba(255,255,255,.04)" stroke="#6CB6FF" stroke-width="1.2" stroke-opacity=".55"/>
<text x="45.0" y="236" fill="#6CB6FF" font-size="14" font-weight="600">웹</text>
<text x="45.0" y="255" fill="rgba(255,255,255,.64)" font-size="12">Vercel이 main을</text>
<text x="45.0" y="272" fill="rgba(255,255,255,.64)" font-size="12">받아 자동 빌드</text>
<rect x="174.7" y="214" width="130.7" height="70" rx="8" fill="rgba(255,255,255,.04)" stroke="#5FD49A" stroke-width="1.2" stroke-opacity=".55"/>
<text x="185.7" y="236" fill="#5FD49A" font-size="14" font-weight="600">DB · 함수</text>
<text x="185.7" y="255" fill="rgba(255,255,255,.64)" font-size="12">업체 CLI로 바로</text>
<text x="185.7" y="272" fill="rgba(255,255,255,.64)" font-size="12">설정은 대시보드</text>
<rect x="315.3" y="214" width="130.7" height="70" rx="8" fill="rgba(255,255,255,.04)" stroke="#FFB35C" stroke-width="1.2" stroke-opacity=".55"/>
<text x="326.3" y="236" fill="#FFB35C" font-size="14" font-weight="600">앱</text>
<text x="326.3" y="255" fill="rgba(255,255,255,.64)" font-size="12">OTA 명령</text>
<text x="326.3" y="272" fill="rgba(255,255,255,.64)" font-size="12">EAS → 스토어</text>
<line x1="99.3" y1="284" x2="99.3" y2="336" stroke="#6CB6FF" stroke-width="1.4"/>
<path d="M94.8,329 L99.3,336 L103.8,329" fill="none" stroke="#6CB6FF" stroke-width="1.4"/>
<line x1="240.0" y1="284" x2="240.0" y2="336" stroke="#5FD49A" stroke-width="1.4"/>
<path d="M235.5,329 L240.0,336 L244.5,329" fill="none" stroke="#5FD49A" stroke-width="1.4"/>
<line x1="380.7" y1="284" x2="380.7" y2="336" stroke="#FFB35C" stroke-width="1.4"/>
<path d="M376.2,329 L380.7,336 L385.2,329" fill="none" stroke="#FFB35C" stroke-width="1.4"/>
<rect x="26.0" y="306" width="287.3" height="179" rx="12" fill="rgba(255,255,255,.025)" stroke="rgba(255,255,255,.2)" stroke-width="1"/>
<text x="109.3" y="324" fill="rgba(255,255,255,.46)" font-family="ui-monospace,'SF Mono',Menlo,monospace" font-size="11">관리형 서비스</text>
<rect x="34.0" y="336" width="130.7" height="70" rx="8" fill="rgba(255,255,255,.04)" stroke="#6CB6FF" stroke-width="1.2" stroke-opacity=".55"/>
<text x="45.0" y="358" fill="#6CB6FF" font-size="14" font-weight="600">Vercel</text>
<text x="45.0" y="377" fill="rgba(255,255,255,.64)" font-size="12">웹 호스팅</text>
<text x="45.0" y="394" fill="rgba(255,255,255,.64)" font-size="12">웹 · 콘솔 · 공유 링크</text>
<rect x="174.7" y="336" width="130.7" height="70" rx="8" fill="rgba(255,255,255,.04)" stroke="#5FD49A" stroke-width="1.2" stroke-opacity=".55"/>
<text x="185.7" y="358" fill="#5FD49A" font-size="14" font-weight="600">관리형 Supabase</text>
<text x="185.7" y="377" fill="rgba(255,255,255,.64)" font-size="12">DB · 로그인 · 실시간</text>
<text x="185.7" y="394" fill="rgba(255,255,255,.64)" font-size="12">함수 · 사진 저장</text>
<rect x="315.3" y="336" width="130.7" height="53" rx="8" fill="rgba(255,255,255,.04)" stroke="#FFB35C" stroke-width="1.2" stroke-opacity=".55"/>
<text x="326.3" y="358" fill="#FFB35C" font-size="14" font-weight="600">사용자 앱</text>
<text x="326.3" y="377" fill="rgba(255,255,255,.64)" font-size="12">iOS · Android</text>
<rect x="34.0" y="422" width="271.3" height="53" rx="8" fill="rgba(255,255,255,.04)" stroke="rgba(255,255,255,.34)" stroke-width="1.2" stroke-dasharray="5 4"/>
<text x="45.0" y="444" fill="#fff" font-size="14" font-weight="600">GPU · 영상 자리 없음</text>
<text x="45.0" y="463" fill="rgba(255,255,255,.64)" font-size="12">파일 하나 50MB 한도</text>
<text x="34.0" y="503" fill="rgba(255,255,255,.46)" font-family="ui-monospace,'SF Mono',Menlo,monospace" font-size="11">외부 서비스</text>
<rect x="34.0" y="511" width="412.0" height="70" rx="8" fill="rgba(255,255,255,.04)" stroke="rgba(255,255,255,.34)" stroke-width="1.2"/>
<text x="45.0" y="533" fill="#fff" font-size="14" font-weight="600">앱이 직접 붙는 서비스</text>
<text x="45.0" y="552" fill="rgba(255,255,255,.64)" font-size="12">로그인(카카오 · 애플 · 구글) · 푸시(Expo) · 지도(카카오)</text>
<text x="45.0" y="569" fill="rgba(255,255,255,.64)" font-size="12">사용 분석(PostHog) · 광고(AdMob)</text>
<text x="34.0" y="603" fill="rgba(255,255,255,.46)" font-family="ui-monospace,'SF Mono',Menlo,monospace" font-size="11">관측 · 백업</text>
<rect x="34.0" y="611" width="130.7" height="70" rx="8" fill="rgba(255,255,255,.04)" stroke="#FF8FAB" stroke-width="1.2" stroke-opacity=".55"/>
<text x="45.0" y="633" fill="#FF8FAB" font-size="14" font-weight="600">Sentry</text>
<text x="45.0" y="652" fill="rgba(255,255,255,.64)" font-size="12">오류 수집</text>
<text x="45.0" y="669" fill="rgba(255,255,255,.64)" font-size="12">웹 감시</text>
<rect x="174.7" y="611" width="130.7" height="70" rx="8" fill="rgba(255,255,255,.04)" stroke="#FF8FAB" stroke-width="1.2" stroke-opacity=".55"/>
<text x="185.7" y="633" fill="#FF8FAB" font-size="14" font-weight="600">백업</text>
<text x="185.7" y="652" fill="rgba(255,255,255,.64)" font-size="12">매일 DB만</text>
<text x="185.7" y="669" fill="rgba(255,255,255,.64)" font-size="12">GitHub Actions</text>
<rect x="315.3" y="611" width="130.7" height="70" rx="8" fill="rgba(255,255,255,.04)" stroke="#FF8FAB" stroke-width="1.2" stroke-opacity=".55"/>
<text x="326.3" y="633" fill="#FF8FAB" font-size="14" font-weight="600">설정 · 로그</text>
<text x="326.3" y="652" fill="rgba(255,255,255,.64)" font-size="12">업체마다</text>
<text x="326.3" y="669" fill="rgba(255,255,255,.64)" font-size="12">대시보드에서</text>
<path d="M34,646.0 H16 V70.5 H32" fill="none" stroke="#FF8FAB" stroke-width="1.4" stroke-dasharray="4 4"/>
<path d="M25,66.0 L32,70.5 L25,75.0" fill="none" stroke="#FF8FAB" stroke-width="1.4"/>
</svg>
</figure>

배포는 웹 호스팅 · 업체 CLI · 앱 빌드 서비스로 세 갈래였고 백업과 감시는 업체가 맡았어요. MVP를 빠르게 만들기엔 맞는 구조였지만 영상을 분석할 GPU를 붙일 자리는 없었습니다.

## 지금: 저장소에서 시작하는 하나의 흐름

<figure class="dg" aria-label="지금 운영 파이프라인">
<p class="dg-title">지금: 저장소가 기준, 운영은 클라우드 한 곳</p>
<p class="dg-sub">2026-11 기준 · 같은 색은 같은 갈래 · 점선은 언제든 갈아 끼우는 자리</p>
<svg viewBox="0 0 460 699" role="img" aria-label="지금 운영 파이프라인. 개발 다음 저장소가 기준이 되고, 웹은 CI가 키 없이 자동 배포, 서버와 DB는 백업을 먼저 뜨는 명령으로, 앱은 검사를 통과한 OTA로 나간다. 운영 환경은 AWS 서울 한 곳(CDN, 앱 서버, S3)이고 GPU 일꾼은 갈아 끼운다. 외부 서비스는 그대로이고, 관측은 Sentry 오류 수집과 서버 감시, 백업은 매일 S3와 바깥 사본, 예산 알림과 용도별 계정." style="width:100%;max-width:560px;height:auto;display:block;margin:0 auto" font-family="-apple-system,BlinkMacSystemFont,'Apple SD Gothic Neo','Noto Sans KR',sans-serif"><rect width="460" height="699" rx="12" fill="#0A0A0B"/>
<circle cx="38.0" cy="21" r="4" fill="#a48bff"/>
<text x="47.0" y="25" fill="rgba(255,255,255,.64)" font-size="11">파이프라인</text>
<circle cx="122.0" cy="21" r="4" fill="#6CB6FF"/>
<text x="131.0" y="25" fill="rgba(255,255,255,.64)" font-size="11">웹</text>
<circle cx="162.0" cy="21" r="4" fill="#5FD49A"/>
<text x="171.0" y="25" fill="rgba(255,255,255,.64)" font-size="11">서버 · DB</text>
<circle cx="237.6" cy="21" r="4" fill="#FFB35C"/>
<text x="246.6" y="25" fill="rgba(255,255,255,.64)" font-size="11">앱</text>
<circle cx="277.6" cy="21" r="4" fill="#FFD45C"/>
<text x="286.6" y="25" fill="rgba(255,255,255,.64)" font-size="11">GPU</text>
<circle cx="329.1" cy="21" r="4" fill="#FF8FAB"/>
<text x="338.1" y="25" fill="rgba(255,255,255,.64)" font-size="11">관측 · 백업</text>
<rect x="34.0" y="44" width="412.0" height="53" rx="8" fill="rgba(255,255,255,.04)" stroke="rgba(255,255,255,.34)" stroke-width="1.2"/>
<text x="45.0" y="66" fill="#fff" font-size="14" font-weight="600">개발</text>
<text x="45.0" y="85" fill="rgba(255,255,255,.64)" font-size="12">로컬 격리 스택 · AI 에이전트(Claude Code)</text>
<line x1="240.0" y1="97" x2="240.0" y2="121" stroke="#a48bff" stroke-width="1.4"/>
<path d="M235.5,114 L240.0,121 L244.5,114" fill="none" stroke="#a48bff" stroke-width="1.4"/>
<rect x="34.0" y="121" width="412.0" height="53" rx="8" fill="rgba(164,139,255,.14)" stroke="#a48bff" stroke-width="1.6"/>
<text x="45.0" y="143" fill="#fff" font-size="14" font-weight="600">저장소 · GitHub main</text>
<text x="45.0" y="162" fill="rgba(255,255,255,.64)" font-size="12">코드 · DB 마이그레이션 · 서버 구성 · 배포 스크립트</text>
<line x1="240.0" y1="174" x2="240.0" y2="188" stroke="#a48bff" stroke-width="1.4"/>
<line x1="99.3" y1="188" x2="380.7" y2="188" stroke="#a48bff" stroke-width="1.4"/>
<line x1="99.3" y1="188" x2="99.3" y2="214" stroke="#a48bff" stroke-width="1.4"/>
<path d="M94.8,207 L99.3,214 L103.8,207" fill="none" stroke="#a48bff" stroke-width="1.4"/>
<line x1="240.0" y1="188" x2="240.0" y2="214" stroke="#a48bff" stroke-width="1.4"/>
<path d="M235.5,207 L240.0,214 L244.5,207" fill="none" stroke="#a48bff" stroke-width="1.4"/>
<line x1="380.7" y1="188" x2="380.7" y2="214" stroke="#a48bff" stroke-width="1.4"/>
<path d="M376.2,207 L380.7,214 L385.2,207" fill="none" stroke="#a48bff" stroke-width="1.4"/>
<rect x="34.0" y="214" width="130.7" height="70" rx="8" fill="rgba(255,255,255,.04)" stroke="#6CB6FF" stroke-width="1.2" stroke-opacity=".55"/>
<text x="45.0" y="236" fill="#6CB6FF" font-size="14" font-weight="600">웹</text>
<text x="45.0" y="255" fill="rgba(255,255,255,.64)" font-size="12">CI가 자동 빌드</text>
<text x="45.0" y="272" fill="rgba(255,255,255,.64)" font-size="12">키 없는 OIDC</text>
<rect x="174.7" y="214" width="130.7" height="70" rx="8" fill="rgba(255,255,255,.04)" stroke="#5FD49A" stroke-width="1.2" stroke-opacity=".55"/>
<text x="185.7" y="236" fill="#5FD49A" font-size="14" font-weight="600">서버 · DB</text>
<text x="185.7" y="255" fill="rgba(255,255,255,.64)" font-size="12">저장소의 명령</text>
<text x="185.7" y="272" fill="rgba(255,255,255,.64)" font-size="12">DB는 백업부터</text>
<rect x="315.3" y="214" width="130.7" height="70" rx="8" fill="rgba(255,255,255,.04)" stroke="#FFB35C" stroke-width="1.2" stroke-opacity=".55"/>
<text x="326.3" y="236" fill="#FFB35C" font-size="14" font-weight="600">앱</text>
<text x="326.3" y="255" fill="rgba(255,255,255,.64)" font-size="12">OTA 명령 · 검사</text>
<text x="326.3" y="272" fill="rgba(255,255,255,.64)" font-size="12">EAS → 스토어</text>
<line x1="99.3" y1="284" x2="99.3" y2="336" stroke="#6CB6FF" stroke-width="1.4"/>
<path d="M94.8,329 L99.3,336 L103.8,329" fill="none" stroke="#6CB6FF" stroke-width="1.4"/>
<line x1="240.0" y1="284" x2="240.0" y2="336" stroke="#5FD49A" stroke-width="1.4"/>
<path d="M235.5,329 L240.0,336 L244.5,329" fill="none" stroke="#5FD49A" stroke-width="1.4"/>
<line x1="380.7" y1="284" x2="380.7" y2="336" stroke="#FFB35C" stroke-width="1.4"/>
<path d="M376.2,329 L380.7,336 L385.2,329" fill="none" stroke="#FFB35C" stroke-width="1.4"/>
<rect x="26.0" y="306" width="287.3" height="179" rx="12" fill="rgba(255,255,255,.025)" stroke="rgba(255,255,255,.2)" stroke-width="1"/>
<text x="109.3" y="324" fill="rgba(255,255,255,.46)" font-family="ui-monospace,'SF Mono',Menlo,monospace" font-size="11">AWS 서울</text>
<rect x="34.0" y="336" width="130.7" height="70" rx="8" fill="rgba(255,255,255,.04)" stroke="#6CB6FF" stroke-width="1.2" stroke-opacity=".55"/>
<text x="45.0" y="358" fill="#6CB6FF" font-size="14" font-weight="600">CloudFront</text>
<text x="45.0" y="377" fill="rgba(255,255,255,.64)" font-size="12">웹 · 영상 전송</text>
<text x="45.0" y="394" fill="rgba(255,255,255,.64)" font-size="12">엣지 함수</text>
<rect x="174.7" y="336" width="130.7" height="70" rx="8" fill="rgba(255,255,255,.04)" stroke="#5FD49A" stroke-width="1.2" stroke-opacity=".55"/>
<text x="185.7" y="358" fill="#5FD49A" font-size="14" font-weight="600">앱 서버 · EC2</text>
<text x="185.7" y="377" fill="rgba(255,255,255,.64)" font-size="12">오픈소스 Supabase</text>
<text x="185.7" y="394" fill="rgba(255,255,255,.64)" font-size="12">Caddy · Docker</text>
<rect x="315.3" y="336" width="130.7" height="53" rx="8" fill="rgba(255,255,255,.04)" stroke="#FFB35C" stroke-width="1.2" stroke-opacity=".55"/>
<text x="326.3" y="358" fill="#FFB35C" font-size="14" font-weight="600">사용자 앱</text>
<text x="326.3" y="377" fill="rgba(255,255,255,.64)" font-size="12">iOS · Android</text>
<rect x="34.0" y="422" width="271.3" height="53" rx="8" fill="rgba(255,255,255,.04)" stroke="rgba(255,255,255,.34)" stroke-width="1.2"/>
<text x="45.0" y="444" fill="#fff" font-size="14" font-weight="600">저장 · S3</text>
<text x="45.0" y="463" fill="rgba(255,255,255,.64)" font-size="12">사진 · 영상 · 웹 · 백업, S3 API로만</text>
<rect x="315.3" y="422" width="130.7" height="53" rx="8" fill="rgba(255,255,255,.04)" stroke="#FFD45C" stroke-width="1.2" stroke-opacity=".55" stroke-dasharray="5 4"/>
<text x="326.3" y="444" fill="#FFD45C" font-size="14" font-weight="600">GPU 일꾼</text>
<text x="326.3" y="463" fill="rgba(255,255,255,.64)" font-size="12">대여 · 언제든 교체</text>
<line x1="305.3" y1="448.5" x2="315.3" y2="448.5" stroke="rgba(255,255,255,.34)" stroke-width="1.2" stroke-dasharray="4 4"/>
<line x1="99.3" y1="406" x2="99.3" y2="422" stroke="rgba(255,255,255,.34)" stroke-width="1.2"/>
<line x1="240.0" y1="406" x2="240.0" y2="422" stroke="rgba(255,255,255,.34)" stroke-width="1.2"/>
<text x="34.0" y="503" fill="rgba(255,255,255,.46)" font-family="ui-monospace,'SF Mono',Menlo,monospace" font-size="11">외부 서비스 · 그대로</text>
<rect x="34.0" y="511" width="412.0" height="70" rx="8" fill="rgba(255,255,255,.04)" stroke="rgba(255,255,255,.34)" stroke-width="1.2"/>
<text x="45.0" y="533" fill="#fff" font-size="14" font-weight="600">앱이 직접 붙는 서비스</text>
<text x="45.0" y="552" fill="rgba(255,255,255,.64)" font-size="12">로그인(카카오 · 애플 · 구글) · 푸시(Expo) · 지도(카카오)</text>
<text x="45.0" y="569" fill="rgba(255,255,255,.64)" font-size="12">사용 분석(PostHog) · 광고(AdMob)</text>
<text x="34.0" y="603" fill="rgba(255,255,255,.46)" font-family="ui-monospace,'SF Mono',Menlo,monospace" font-size="11">관측 · 백업</text>
<rect x="34.0" y="611" width="130.7" height="70" rx="8" fill="rgba(255,255,255,.04)" stroke="#FF8FAB" stroke-width="1.2" stroke-opacity=".55"/>
<text x="45.0" y="633" fill="#FF8FAB" font-size="14" font-weight="600">Sentry</text>
<text x="45.0" y="652" fill="rgba(255,255,255,.64)" font-size="12">오류 수집</text>
<text x="45.0" y="669" fill="rgba(255,255,255,.64)" font-size="12">서버 감시 → 메일</text>
<rect x="174.7" y="611" width="130.7" height="70" rx="8" fill="rgba(255,255,255,.04)" stroke="#FF8FAB" stroke-width="1.2" stroke-opacity=".55"/>
<text x="185.7" y="633" fill="#FF8FAB" font-size="14" font-weight="600">백업</text>
<text x="185.7" y="652" fill="rgba(255,255,255,.64)" font-size="12">매일 S3</text>
<text x="185.7" y="669" fill="rgba(255,255,255,.64)" font-size="12">바깥 사본(GitHub)</text>
<rect x="315.3" y="611" width="130.7" height="70" rx="8" fill="rgba(255,255,255,.04)" stroke="#FF8FAB" stroke-width="1.2" stroke-opacity=".55"/>
<text x="326.3" y="633" fill="#FF8FAB" font-size="14" font-weight="600">비용 · 권한</text>
<text x="326.3" y="652" fill="rgba(255,255,255,.64)" font-size="12">예산 알림</text>
<text x="326.3" y="669" fill="rgba(255,255,255,.64)" font-size="12">용도별 계정</text>
<path d="M34,646.0 H16 V70.5 H32" fill="none" stroke="#FF8FAB" stroke-width="1.4" stroke-dasharray=""/>
<path d="M25,66.0 L32,70.5 L25,75.0" fill="none" stroke="#FF8FAB" stroke-width="1.4"/>
</svg>
</figure>

흐름은 한 방향입니다.

1. **저장소가 기준이에요.** 코드뿐 아니라 DB 변경, 서버 구성, 배포 스크립트까지 모두 저장소에 있어요.
2. **배포는 세 갈래지만 출발점은 하나예요.** 웹은 CI가 자동으로 올리고 서버와 DB는 저장소의 명령으로 반영해요. DB를 바꿀 땐 백업부터 뜨고 앱은 검사를 통과해야 OTA로 나갑니다.
3. **운영 환경은 클라우드 한 곳이에요.** CDN · 앱 서버 · 스토리지를 한 곳에 모았고 GPU는 상태 없는 일꾼으로 붙여 언제든 바꿔요.
4. **관측과 백업은 바깥에서, 다시 개발로.** Sentry가 오류와 서버를 지켜보다 메일로 알리고 백업은 매일 클라우드 밖에도 사본을 남겨요. 알림은 다시 개발로 돌아와 고칩니다.

로그인 · 푸시 · 지도 · 분석 · 광고 같은 외부 서비스는 그대로 두었어요. 앱 코드와 묶여 있고 지금 규모에서는 무료 한도 안이라, 한도를 넘기 전에 할 일만 정해 뒀습니다.

## 무엇이 달라졌나

- **기준이 대시보드에서 저장소로.** 저장소만 보면 운영이 보여요.
- **안전장치가 사람에서 명령으로.** 되돌리기 어려운 단계일수록 명령이 먼저 막아요.
- **감시와 백업이 업체 안에서 바깥으로.** 서버가 멈춰도 알림과 사본은 살아 있어요.

## 마치며

업체를 바꾼 것보다 큰 변화는 운영의 기준을 우리 쪽으로 가져온 것이었어요. 같은 저장소만 있으면 다른 클라우드에서도 같은 파이프라인을 다시 세울 수 있습니다.

서버가 한 대라는 점과 스테이징이 없다는 점은 다음 숙제로 남겨 둡니다. 다음에는 GPU 분석을 실제 서비스에 붙이는 이야기로 돌아오겠습니다.
