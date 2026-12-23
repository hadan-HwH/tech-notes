<p align="center">
  <a href="https://blog.sub-co.com"><img src="assets/home.png" width="100%" alt="Tech Notes 블로그의 첫 화면과 폰에서 본 글 화면. 첫 화면에는 비틀린 고리 모양의 3D 조형물이 있다"></a>
</p>

<h1 align="center">Tech Notes</h1>

<p align="center">
  앱, 인프라, 영상 AI를 만들며 무엇을 왜 골랐는지 적는 기술 블로그입니다.<br>
  <a href="https://blog.sub-co.com"><b>blog.sub-co.com</b></a>
</p>

<p align="center">
  <a href="#글">글</a> |
  <a href="#기술적-과제와-해결">기술적 과제와 해결</a> |
  <a href="#주요-기능">주요 기능</a> |
  <a href="#성능">성능</a> |
  <a href="#기술-스택">기술 스택</a> |
  <a href="#실행-방법">실행 방법</a>
</p>

> 블로그의 소스 코드와 글 원문입니다.

## 글

| 분야 | 글 | 내용 |
|---|---|---|
| 영상 AI | [영상 AI를 폰으로 옮기며](https://blog.sub-co.com/posts/wevolley-on-device-ai/) | 서버 GPU에서 돌던 모델을 폰으로 옮기고 정확도를 지킨 과정 |
| 영상 AI | [AI 모델링을 직접 하기로 결심한 이유](https://blog.sub-co.com/posts/wevolley-ai-modeling/) | 범용 AI와 전용 모델의 정확도, 비용 비교 |
| 인프라 | [인프라 이주기](https://blog.sub-co.com/posts/wevolley-infra-migration/) | 요구 조건을 정하고 클라우드를 고른 과정 |
| 인프라 | [백엔드를 옮긴 22분](https://blog.sub-co.com/posts/wevolley-infra-migration-2/) | 회원이 다시 로그인하지 않게 서버를 옮긴 과정 |
| 인프라 | [운영 파이프라인, 전과 후](https://blog.sub-co.com/posts/wevolley-infra-migration-3/) | 흩어진 배포와 감시를 한 흐름으로 묶은 구조 |
| 기획, 디자인 | [2.0 UI/UX 개편](https://blog.sub-co.com/posts/wevolley-v2-uiux/) | 영상 분석 앱으로 바뀌며 다시 짠 화면 |
| 기획, 디자인 | [위볼리 디자인 회고](https://blog.sub-co.com/posts/wevolley-design-retro/) | 브랜드와 디자인 시스템이 바뀌어 온 과정 |
| 기획, 백엔드 | [빌링 시스템](https://blog.sub-co.com/posts/wevolley-billing/) | 사업자등록 없이 구독 결제를 연동한 과정 |
| 프론트엔드 | [위볼리 지도를 오픈소스로](https://blog.sub-co.com/posts/wevolley-open-map/) | 국내 지도를 세계 지도로 바꾼 이유와 방법 |
| QA | [QA 프로세스](https://blog.sub-co.com/posts/wevolley-qa-process/) | 구현과 검증을 함께 끝내는 절차 |

## 기술적 과제와 해결

### 1. 3D 조형물을 넣고도 첫 화면 1.4초

- **어려움**: 첫 화면의 3D는 three.js로 그립니다. 먼저 받게 하면 글을 읽으러 온 사람이 3D를 기다려야 합니다.
- **해결**: 글과 목록을 먼저 띄우고, 페이지가 다 뜬 뒤 브라우저가 쉬는 틈에 3D를 받습니다([`hero-boot.ts`](src/scripts/hero-boot.ts)). 그래픽 가속이 없거나 데이터 절약 중이면 받지 않습니다. CSS는 HTML에 넣어 화면을 막는 요청을 없앴습니다.
- **결과**: 첫 화면은 1.4초에 뜨고, 3D까지 모두 139KB입니다.

### 2. 라우터 없이 부드러운 페이지 전환

- **어려움**: 정적 페이지는 넘길 때마다 화면이 끊겨 보입니다. 클라이언트 라우터를 쓰면 글만 읽는 페이지에도 스크립트가 늘어납니다.
- **해결**: 브라우저 기본 기능만 썼습니다. 전환은 CSS View Transitions로, 글 미리 불러오기는 Speculation Rules로 합니다.
- **결과**: 글 페이지는 1.1초에 뜨고, Lighthouse 네 항목이 모두 100입니다.

### 3. 그림 파일 없이 글마다 다른 표지

- **어려움**: 표지를 글마다 그리면 손이 많이 가고, 밝은 테마와 어두운 테마에 그림이 따로 필요합니다.
- **해결**: 글 주소를 씨앗으로 점과 선의 SVG를 그리는 코드를 만들었습니다([`cover-art.ts`](src/lib/cover-art.ts)).
- **결과**: 빌드할 때 표지가 자동으로 만들어지고, 색은 테마를 따라 바뀝니다. 같은 글은 언제 빌드해도 같은 표지가 나옵니다.

## 주요 기능

| 기능 | 설명 |
|---|---|
| 글 목록 | 처음에 6개를 보여 주고, 끝에 가까워지면 다음 6개를 이어 붙입니다. |
| 글 페이지 | 읽는 시간, 읽은 만큼 차오르는 막대, 목차, 링크 복사를 제공합니다. |
| 테마 | 밝은 테마와 어두운 테마를 고릅니다. 코드 강조, 표지, 3D 색이 함께 바뀝니다. |
| 배경 신호 | 격자를 따라 빛이 흐릅니다. 탭이 보이지 않으면 멈춥니다. |
| 접근성 | 움직임 줄이기를 켜면 3D는 멈춘 그림 한 장이 되고, 배경 신호는 꺼집니다. |
| 검색과 구독 | 사이트맵, 구조화 데이터(JSON-LD), RSS를 빌드할 때 만듭니다. |

## 성능

| 페이지 | 첫 화면 | 전송량 | Lighthouse 성능 |
|---|---|---|---|
| 첫 페이지(3D 포함) | 1.4초 | 139KB | 100 |
| 글 페이지 | 1.1초 | 21~66KB | 100 |

접근성, 권장사항, 검색 최적화 점수도 두 페이지 모두 100입니다. Lighthouse 모바일 설정에 그래픽 가속을 켜고 여러 번 측정한 중앙값입니다.

## 기술 스택

| 영역 | 기술 |
|---|---|
| 사이트 | Astro 6, TypeScript |
| 3D | three.js |
| 글 | Markdown, Shiki |
| 배포 | AWS S3, CloudFront |

```
tech-notes/
├── src/
│   ├── content/posts/   # 글(Markdown)과 글 속 그림
│   ├── pages/           # 첫 페이지, 글 페이지, 다음 목록 JSON, RSS
│   ├── lib/             # 사이트 설정, 표지 생성
│   ├── scripts/         # 3D 조형물, 배경 신호, 목록 이어 붙이기
│   └── styles/
├── assets-src/          # 글 속 구조도를 그리는 스크립트
└── scripts/             # 배포, 화면 캡처
```

## 실행 방법

Node.js 22.12 이상이 필요합니다.

```bash
npm install
npm run dev      # http://127.0.0.1:4321
npm run build    # dist/
```

<details>
<summary><b>배포와 그 밖의 명령</b></summary>

<br>

```bash
# 도메인 바꾸기(사이트맵, RSS, 대표 주소가 따라 바뀝니다)
SITE_URL=https://example.com npm run build

# 화면 캡처(playwright 필요)
node scripts/shots.mjs http://127.0.0.1:4321 shots

# S3와 CloudFront에 배포
S3_BUCKET=<버킷> CLOUDFRONT_DISTRIBUTION_ID=<배포 ID> npm run deploy
```

새 글은 `src/content/posts/<영문-주소>.md`에 제목, 설명, 날짜, 태그를 적습니다.

</details>
