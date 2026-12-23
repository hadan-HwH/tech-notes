---
title: '인프라 이주기 3편: 운영 파이프라인, 전과 후'
description: '서버를 옮기고 GPU를 붙이면서, 업체마다 흩어져 있던 운영을 저장소에서 시작하는 하나의 파이프라인으로 묶었어요. 전과 후를 그림 두 장으로 비교했어요.'
date: 2026-11-02
cover: 'pipes'
tags: ['위볼리', '인프라', '아키텍처', 'DevOps', '이주기']
---

서버를 옮기고 나면, 운영하는 방식도 달라질까요?

[1편](/posts/wevolley-infra-migration/)에는 왜 옮겼는지를, [2편](/posts/wevolley-infra-migration-2/)에는 어떻게 옮겼는지를 썼습니다. 이번 편은 옮긴 뒤의 운영 파이프라인을 그림 두 장으로 비교합니다.

결론부터 말하면, 업체마다 흩어져 있던 운영을 저장소에서 시작하는 하나의 흐름으로 묶었습니다.

## 이전: 업체마다 따로 흐르던 운영

<figure class="dg is-black" aria-label="이전 운영 파이프라인. 개발과 저장소는 같지만, 배포는 웹은 웹 호스팅이, DB와 함수는 업체 CLI로, 앱은 빌드 서비스로 세 갈래로 흩어지고, 운영 환경은 관리형 서비스 두 곳, GPU 자리는 없다. 관측은 오류 수집과 업체 대시보드, 백업은 매일 DB만.">
<p class="dg-title">이전: 배포는 세 갈래, 운영은 업체 몫</p>
<p class="dg-sub">2026-10 이전 · 같은 색은 같은 갈래 · 점선은 비어 있거나 약한 고리</p>
<p class="dg-legend"><span class="is-web">웹</span><span class="is-srv">서버 · DB</span><span class="is-app">앱</span></p>
<svg class="dg-svg" viewBox="0 0 584 615" style="--dg-t:12.5px;--dg-n:14px" aria-hidden="true"><rect x="26" y="1" width="557" height="52" rx="8"/><text x="39" y="22" class="is-name is-start">개발</text><text x="39" y="41" class="is-start">로컬 스택 · AI 에이전트(Claude Code)</text><path d="M304.5 53V71"/><polygon points="300,70 309,70 304.5,77"/><rect x="26" y="77" width="557" height="52" rx="8"/><text x="39" y="98" class="is-name is-start">저장소 · GitHub</text><text x="39" y="117" class="is-start">코드 · DB 마이그레이션 · 함수</text><path d="M304.5 129V143M114.8 143H494.2"/><path d="M114.8 143V159"/><polygon points="110.3,158 119.3,158 114.8,165"/><path d="M304.5 143V159"/><polygon points="300,158 309,158 304.5,165"/><path d="M494.2 143V159"/><polygon points="489.7,158 498.7,158 494.2,165"/><rect x="26" y="165" width="177.7" height="69" rx="8" class="is-web"/><text x="39" y="186" class="is-name is-start">웹</text><text x="39" y="205" class="is-start">Vercel이 main을</text><text x="39" y="222" class="is-start">받아 자동 빌드</text><rect x="215.7" y="165" width="177.7" height="69" rx="8" class="is-srv"/><text x="228.7" y="186" class="is-name is-start">DB · 함수</text><text x="228.7" y="205" class="is-start">업체 CLI로 바로</text><text x="228.7" y="222" class="is-start">설정은 대시보드</text><rect x="405.3" y="165" width="177.7" height="69" rx="8" class="is-app"/><text x="418.3" y="186" class="is-name is-start">앱</text><text x="418.3" y="205" class="is-start">OTA 명령</text><text x="418.3" y="222" class="is-start">EAS → 스토어</text><rect x="18" y="254" width="381.3" height="172" rx="12" class="is-band"/><text x="39" y="271" class="is-start">관리형 서비스</text><path d="M114.8 234V274" class="is-web"/><polygon points="110.3,273 119.3,273 114.8,280" class="is-web"/><path d="M304.5 234V274" class="is-srv"/><polygon points="300,273 309,273 304.5,280" class="is-srv"/><path d="M494.2 234V274" class="is-app"/><polygon points="489.7,273 498.7,273 494.2,280" class="is-app"/><rect x="26" y="280" width="177.7" height="69" rx="8" class="is-web"/><text x="39" y="301" class="is-name is-start">Vercel</text><text x="39" y="320" class="is-start">웹 호스팅</text><text x="39" y="337" class="is-start">웹 · 콘솔 · 공유 링크</text><rect x="215.7" y="280" width="177.7" height="69" rx="8" class="is-srv"/><text x="228.7" y="301" class="is-name is-start">관리형 Supabase</text><text x="228.7" y="320" class="is-start">DB · 로그인 · 실시간</text><text x="228.7" y="337" class="is-start">함수 · 사진 저장</text><rect x="405.3" y="280" width="177.7" height="52" rx="8" class="is-app"/><text x="418.3" y="301" class="is-name is-start">사용자 앱</text><text x="418.3" y="320" class="is-start">iOS · Android</text><rect x="26" y="365" width="367.3" height="52" rx="8" class="is-ghost"/><text x="39" y="386" class="is-name is-start">GPU · 영상 자리 없음</text><text x="39" y="405" class="is-start">파일 하나 50MB 한도</text><rect x="26" y="444" width="557" height="69" rx="8"/><text x="39" y="465" class="is-name is-start">외부 서비스</text><text x="39" y="484" class="is-start">로그인(카카오 · 애플 · 구글) · 푸시(Expo) · 지도(카카오)</text><text x="39" y="501" class="is-start">사용 분석(PostHog) · 광고(AdMob)</text><text x="26" y="536" class="is-start">관측 · 백업</text><rect x="26" y="545" width="177.7" height="69" rx="8"/><text x="39" y="566" class="is-name is-start">Sentry</text><text x="39" y="585" class="is-start">오류 수집</text><text x="39" y="602" class="is-start">웹 감시</text><rect x="215.7" y="545" width="177.7" height="69" rx="8"/><text x="228.7" y="566" class="is-name is-start">백업</text><text x="228.7" y="585" class="is-start">매일 DB만</text><text x="228.7" y="602" class="is-start">GitHub Actions</text><rect x="405.3" y="545" width="177.7" height="69" rx="8"/><text x="418.3" y="566" class="is-name is-start">설정 · 로그</text><text x="418.3" y="585" class="is-start">업체마다</text><text x="418.3" y="602" class="is-start">대시보드에서</text><path d="M26 579.5H8V27H20" class="is-weak"/><polygon points="19,22.5 19,31.5 26,27"/></svg>
<div class="dg-narrow">
<div class="dg-node"><b>개발</b><span>로컬 스택 · AI 에이전트&#8288;(Claude Code)</span></div>
<p class="dg-hop"></p>
<div class="dg-node"><b>저장소 · GitHub</b><span>코드 · DB 마이그레이션 · 함수</span></div>
<p class="dg-hop">세 갈래로 배포</p>
<div class="dg-row"><div class="dg-node is-web"><b>웹 → Vercel</b><span>Vercel이 main을 받아 자동 빌드</span><span>웹 호스팅 · 웹 · 콘솔 · 공유 링크</span><small>관리형 서비스</small></div></div>
<div class="dg-row dg-tight"><div class="dg-node is-srv"><b>DB · 함수 → 관리형 Supabase</b><span>업체 CLI로 바로, 설정은 대시보드</span><span>DB · 로그인 · 실시간 · 함수 · 사진 저장</span><small>관리형 서비스</small></div></div>
<div class="dg-row dg-tight"><div class="dg-node is-app"><b>앱 → 사용자 앱</b><span>OTA 명령, EAS → 스토어</span><span>iOS · Android</span></div></div>
<div class="dg-row dg-tight"><div class="dg-node is-ghost"><b>GPU · 영상 자리 없음</b><span>파일 하나 50MB 한도</span></div></div>
<div class="dg-row dg-tight"><div class="dg-node"><b>외부 서비스</b><span>로그인&#8288;(카카오 · 애플 · 구글) · 푸시&#8288;(Expo) · 지도&#8288;(카카오)</span><span>사용 분석&#8288;(PostHog) · 광고&#8288;(AdMob)</span></div></div>
<div class="dg-row dg-tight"><div class="dg-node"><b>관측 · 백업</b><span>Sentry: 오류 수집, 웹 감시</span><span>백업: 매일 DB만, GitHub Actions</span><span>설정 · 로그: 업체마다 대시보드에서</span></div></div>
<p class="dg-sub dg-foot">감시 결과가 개발로 돌아오는 고리는 약했습니다</p>
</div>
</figure>

배포는 웹 호스팅 · 업체 CLI · 앱 빌드 서비스로 세 갈래였고 설정과 로그는 업체마다 대시보드에 흩어져 있었어요. 백업도 DB만 매일 따로 받는 정도였습니다. MVP를 빠르게 만들기엔 맞는 구조였지만 영상을 분석할 GPU를 붙일 자리는 없었습니다.

## 지금: 저장소에서 시작하는 하나의 흐름

<figure class="dg is-black" aria-label="지금 운영 파이프라인. 개발 다음 저장소가 기준이 되고, 웹은 CI가 키 없이 자동 배포, 서버와 DB는 백업을 먼저 뜨는 명령으로, 앱은 검사를 통과한 OTA로 나간다. 운영 환경은 AWS 서울 한 곳(CDN, 앱 서버, S3)이고 GPU 워커는 갈아 끼운다. 외부 서비스는 그대로이고, 관측은 Sentry 오류 수집과 서버 감시, 백업은 매일 S3와 바깥 사본, 예산 알림과 용도별 계정. 알림은 다시 개발로 돌아간다.">
<p class="dg-title">지금: 저장소가 기준, 운영은 클라우드 한 곳</p>
<p class="dg-sub">2026-11 기준 · 같은 색은 같은 갈래 · 점선은 언제든 갈아 끼우는 자리</p>
<p class="dg-legend"><span class="is-web">웹</span><span class="is-srv">서버 · DB</span><span class="is-app">앱</span></p>
<svg class="dg-svg" viewBox="0 0 584 615" style="--dg-t:12.5px;--dg-n:14px" aria-hidden="true"><rect x="26" y="1" width="557" height="52" rx="8"/><text x="39" y="22" class="is-name is-start">개발</text><text x="39" y="41" class="is-start">로컬 격리 스택 · AI 에이전트(Claude Code)</text><path d="M304.5 53V71" class="is-hub"/><polygon points="300,70 309,70 304.5,77" class="is-hub"/><rect x="26" y="77" width="557" height="52" rx="8" class="is-mark"/><text x="39" y="98" class="is-name is-start">저장소 · GitHub main</text><text x="39" y="117" class="is-start is-on">코드 · DB 마이그레이션 · 서버 구성 · 배포 스크립트</text><path d="M304.5 129V143M114.8 143H494.2" class="is-hub"/><path d="M114.8 143V159" class="is-hub"/><polygon points="110.3,158 119.3,158 114.8,165" class="is-hub"/><path d="M304.5 143V159" class="is-hub"/><polygon points="300,158 309,158 304.5,165" class="is-hub"/><path d="M494.2 143V159" class="is-hub"/><polygon points="489.7,158 498.7,158 494.2,165" class="is-hub"/><rect x="26" y="165" width="177.7" height="69" rx="8" class="is-web"/><text x="39" y="186" class="is-name is-start">웹</text><text x="39" y="205" class="is-start">CI가 자동 빌드</text><text x="39" y="222" class="is-start">키 없는 OIDC</text><rect x="215.7" y="165" width="177.7" height="69" rx="8" class="is-srv"/><text x="228.7" y="186" class="is-name is-start">서버 · DB</text><text x="228.7" y="205" class="is-start">저장소의 명령</text><text x="228.7" y="222" class="is-start">DB는 백업부터</text><rect x="405.3" y="165" width="177.7" height="69" rx="8" class="is-app"/><text x="418.3" y="186" class="is-name is-start">앱</text><text x="418.3" y="205" class="is-start">OTA 명령 · 검사</text><text x="418.3" y="222" class="is-start">EAS → 스토어</text><rect x="18" y="254" width="381.3" height="172" rx="12" class="is-band"/><text x="39" y="271" class="is-start">AWS 서울</text><path d="M114.8 234V274" class="is-web"/><polygon points="110.3,273 119.3,273 114.8,280" class="is-web"/><path d="M304.5 234V274" class="is-srv"/><polygon points="300,273 309,273 304.5,280" class="is-srv"/><path d="M494.2 234V274" class="is-app"/><polygon points="489.7,273 498.7,273 494.2,280" class="is-app"/><rect x="26" y="280" width="177.7" height="69" rx="8" class="is-web"/><text x="39" y="301" class="is-name is-start">CloudFront</text><text x="39" y="320" class="is-start">웹 · 영상 전송</text><text x="39" y="337" class="is-start">엣지 함수</text><rect x="215.7" y="280" width="177.7" height="69" rx="8" class="is-srv"/><text x="228.7" y="301" class="is-name is-start">앱 서버 · EC2</text><text x="228.7" y="320" class="is-start">오픈소스 Supabase</text><text x="228.7" y="337" class="is-start">Caddy · Docker</text><rect x="405.3" y="280" width="177.7" height="52" rx="8" class="is-app"/><text x="418.3" y="301" class="is-name is-start">사용자 앱</text><text x="418.3" y="320" class="is-start">iOS · Android</text><rect x="26" y="365" width="367.3" height="52" rx="8"/><text x="39" y="386" class="is-name is-start">저장 · S3</text><text x="39" y="405" class="is-start">사진 · 영상 · 웹 · 백업, S3 API로만</text><rect x="405.3" y="365" width="177.7" height="52" rx="8" class="is-ghost"/><text x="418.3" y="386" class="is-name is-start">GPU 워커</text><text x="418.3" y="405" class="is-start">대여 · 언제든 교체</text><path d="M393.3 391H405.3" class="is-weak"/><path d="M114.8 349V365"/><path d="M304.5 349V365"/><rect x="26" y="444" width="557" height="69" rx="8"/><text x="39" y="465" class="is-name is-start">외부 서비스 · 그대로</text><text x="39" y="484" class="is-start">로그인(카카오 · 애플 · 구글) · 푸시(Expo) · 지도(카카오)</text><text x="39" y="501" class="is-start">사용 분석(PostHog) · 광고(AdMob)</text><text x="26" y="536" class="is-start">관측 · 백업</text><rect x="26" y="545" width="177.7" height="69" rx="8"/><text x="39" y="566" class="is-name is-start">Sentry</text><text x="39" y="585" class="is-start">오류 수집</text><text x="39" y="602" class="is-start">서버 감시 → 메일</text><rect x="215.7" y="545" width="177.7" height="69" rx="8"/><text x="228.7" y="566" class="is-name is-start">백업</text><text x="228.7" y="585" class="is-start">매일 S3</text><text x="228.7" y="602" class="is-start">바깥 사본(GitHub)</text><rect x="405.3" y="545" width="177.7" height="69" rx="8"/><text x="418.3" y="566" class="is-name is-start">비용 · 권한</text><text x="418.3" y="585" class="is-start">예산 알림</text><text x="418.3" y="602" class="is-start">용도별 계정</text><path d="M26 579.5H8V27H20" class="is-hub"/><polygon points="19,22.5 19,31.5 26,27" class="is-hub"/></svg>
<div class="dg-narrow">
<div class="dg-node"><b>개발</b><span>로컬 격리 스택 · AI 에이전트&#8288;(Claude Code)</span></div>
<p class="dg-hop"></p>
<div class="dg-node is-mark"><b>저장소 · GitHub main</b><span>코드 · DB 마이그레이션 · 서버 구성 · 배포 스크립트</span></div>
<p class="dg-hop">세 갈래로 배포</p>
<div class="dg-row"><div class="dg-node is-web"><b>웹 → CloudFront</b><span>CI가 자동 빌드, 키 없는 OIDC</span><span>웹 · 영상 전송 · 엣지 함수</span><small>AWS 서울</small></div></div>
<div class="dg-row dg-tight"><div class="dg-node is-srv"><b>서버 · DB → 앱 서버 · EC2</b><span>저장소의 명령, DB는 백업부터</span><span>오픈소스 Supabase · Caddy · Docker</span><small>AWS 서울</small></div></div>
<div class="dg-row dg-tight"><div class="dg-node is-app"><b>앱 → 사용자 앱</b><span>OTA 명령 · 검사, EAS → 스토어</span><span>iOS · Android</span></div></div>
<div class="dg-row dg-2 dg-keep dg-tight">
<div class="dg-node"><b>저장 · S3</b><span>사진 · 영상 · 웹 · 백업, S3 API로만</span><small>AWS 서울</small></div>
<div class="dg-node is-ghost"><b>GPU 워커</b><span>대여 · 언제든 교체</span></div>
</div>
<div class="dg-row dg-tight"><div class="dg-node"><b>외부 서비스 · 그대로</b><span>로그인&#8288;(카카오 · 애플 · 구글) · 푸시&#8288;(Expo) · 지도&#8288;(카카오)</span><span>사용 분석&#8288;(PostHog) · 광고&#8288;(AdMob)</span></div></div>
<div class="dg-row dg-tight"><div class="dg-node"><b>관측 · 백업</b><span>Sentry: 오류 수집, 서버 감시 → 메일</span><span>백업: 매일 S3, 바깥 사본&#8288;(GitHub)</span><span>비용 · 권한: 예산 알림, 용도별 계정</span></div></div>
<p class="dg-sub dg-foot">알림은 다시 개발로 돌아갑니다</p>
</div>
</figure>

흐름은 한 방향입니다.

1. **저장소가 기준이에요.** 코드뿐 아니라 DB 변경(마이그레이션), 서버 구성, 배포 스크립트까지 모두 저장소에 있어요.
2. **배포는 세 갈래지만 출발점은 하나예요.** 웹은 CI가 4분 안팎에 자동으로 올리는데, 클라우드 키를 저장해 두지 않고 배포할 때마다 임시 권한을 받아요(OIDC). 서버와 DB는 저장소의 명령으로 반영하고 DB를 바꿀 땐 백업부터 떠요. 앱은 검사를 통과해야 OTA로 나갑니다.
3. **운영 환경은 클라우드 한 곳이에요.** CDN · 앱 서버 · 스토리지를 한 곳에 모았고 GPU는 상태 없는 워커로 붙여 언제든 바꿔요.
4. **관측과 백업은 바깥에서, 다시 개발로.** Sentry가 오류와 서버를 지켜보다 메일로 알리고 백업은 매일 클라우드 밖에도 사본을 남겨 30일 동안 보관해요. 2편에 없다고 적었던 서버 멈춤 알림을 이렇게 채웠습니다. 알림을 받으면 다시 개발로 돌아가 고쳐요.

로그인 · 푸시 · 지도 · 분석 · 광고 같은 외부 서비스는 그대로 두었어요. 앱 코드와 묶여 있고 지금 규모에서는 무료 한도 안이라, 한도를 넘기 전에 할 일만 정해 뒀습니다.

## 무엇이 달라졌나

- **기준이 대시보드에서 저장소로.** 저장소만 보면 운영이 보여요.
- **안전장치가 사람에서 명령으로.** 되돌리기 어려운 단계일수록 명령이 먼저 막아요.
- **백업은 한 벌에서 두 벌로, 감시는 서버 밖에서.** 서버가 멈춰도 알림과 사본은 살아 있어요.

## 그래도 빠져나간 두 가지

명령과 감시로 묶어 두어도 놓친 것이 있었습니다.

**로그인하다 꺼진 앱.** 앱 1.2.1을 낸 뒤 안드로이드에서 카카오 로그인을 누르면 앱이 꺼졌습니다. Sentry를 보니 이 버전에서만 나는 오류였어요. 이 버전에 처음 켠 코드 축소(R8)가 로그인 SDK에 필요한 타입 정보까지 지운 것이 원인이었습니다. 그날 설정을 되돌려 다시 냈습니다. 다시 켤 때는 지우면 안 되는 코드를 규칙으로 지정하고, 시험 트랙에서 로그인부터 확인할 계획입니다.

**조용히 느려진 웹.** 웹은 첫 접속 때 화면 코드를 한 번에 받게 해 두었습니다([디자인 회고](/posts/wevolley-design-retro/)). 기능이 늘면서 이 파일이 10.7MB로 커졌고, CDN이 자동으로 압축해 주는 한도(10MB)를 넘어 압축 없이 나가고 있었어요. 오류가 아니니 Sentry에는 아무것도 남지 않았고, 속도를 재다가 발견했습니다. 배포할 때 미리 압축해 올리니 2.3MB로 줄었고, 4G 속도로 맞춘 브라우저에서 홈이 뜨는 시간은 13.9초에서 5.6초가 됐습니다.

## 마치며

업체를 바꾼 것보다 큰 변화는 운영의 기준을 우리 쪽으로 가져온 것이었어요. 같은 저장소만 있으면 다른 클라우드에서도 같은 파이프라인을 다시 세울 수 있습니다.

서버가 한 대라는 점과 스테이징이 없다는 점은 다음 숙제로 남겨 둡니다. 다음에는 GPU 분석을 실제 서비스에 붙이는 이야기로 돌아오겠습니다.
