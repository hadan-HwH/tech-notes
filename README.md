<h1 align="center">Tech Notes</h1>

<p align="center">
  기술 블로그 <a href="https://blog.sub-co.com"><b>blog.sub-co.com</b></a>의 소스 코드와 글 원문입니다.<br>
  앱, 인프라, 영상 AI를 만들며 무엇을 왜 골랐는지 적습니다.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Astro-6-BC52EE?style=flat-square" alt="Astro 6">
  <img src="https://img.shields.io/badge/three.js-0.180-000000?style=flat-square" alt="three.js 0.180">
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=flat-square" alt="TypeScript">
</p>

| 어두운 테마 | 밝은 테마 |
|:---:|:---:|
| <img src="assets/home-dark.png" width="100%" alt="어두운 테마의 첫 화면. 비틀린 고리 모양의 3D 조형물 아래에 소개, 프로젝트, 글 목록이 있다"> | <img src="assets/home-light.png" width="100%" alt="밝은 테마의 첫 화면. 같은 조형물이 점으로 그려져 있다"> |

## 요약

- 글은 정적 페이지(Astro)로 만들고 3D는 첫 화면 조형물에만 씁니다(three.js).
- 페이지 전환과 미리 불러오기는 브라우저 기본 기능(View Transitions, Speculation Rules)만 씁니다.
- 글 표지는 그림 파일 없이 빌드할 때 SVG로 그립니다.

## 글

원문은 [`src/content/posts/`](src/content/posts/)에 있습니다.

| 분야 | 글 |
|---|---|
| 영상 AI | [영상 AI를 폰으로 옮기며](https://blog.sub-co.com/posts/wevolley-on-device-ai/)<br>[AI 모델링을 직접 하기로 결심한 이유](https://blog.sub-co.com/posts/wevolley-ai-modeling/) |
| 인프라 | [인프라 이주기](https://blog.sub-co.com/posts/wevolley-infra-migration/)<br>[백엔드를 옮긴 22분](https://blog.sub-co.com/posts/wevolley-infra-migration-2/)<br>[운영 파이프라인, 전과 후](https://blog.sub-co.com/posts/wevolley-infra-migration-3/) |
| 기획, 디자인 | [2.0 UI/UX 개편](https://blog.sub-co.com/posts/wevolley-v2-uiux/)<br>[위볼리 디자인 회고](https://blog.sub-co.com/posts/wevolley-design-retro/) |
| 개발, QA | [빌링 시스템](https://blog.sub-co.com/posts/wevolley-billing/)<br>[위볼리 지도를 오픈소스로](https://blog.sub-co.com/posts/wevolley-open-map/)<br>[QA 프로세스](https://blog.sub-co.com/posts/wevolley-qa-process/) |

## 주요 기능

| 기능 | 설명 |
|---|---|
| 첫 화면 조형물 | 단면이 네모인 고리를 비튼 3D 조형물입니다. 들어올 때마다 점무늬와 유리 재질 중 하나가 나옵니다. |
| 배경 신호 | 격자를 따라 빛이 흐르다 칸 모서리에서 가끔 꺾입니다. |
| 글 목록 | 처음에 6개를 보여 주고 끝에 가까워지면 다음 6개를 이어 붙입니다. |
| 글 페이지 | 읽는 시간, 읽은 만큼 차오르는 막대, 목차, 링크 복사가 있습니다. |
| 테마 | 테마를 바꾸면 코드 강조, 표지, 배경, 3D 색이 함께 바뀌고 다음 방문에도 남습니다. |
| 검색과 구독 | 사이트맵, 구조화 데이터(JSON-LD), RSS를 빌드할 때 만듭니다. |

## 구현 방식

- **3D는 나중에 받습니다.** 페이지가 다 뜬 뒤 브라우저가 쉬는 틈에 three.js를 받습니다. 그래픽 가속이 없거나 데이터 절약 중이면 받지 않습니다. → [`hero-boot.ts`](src/scripts/hero-boot.ts)
- **클라이언트 라우터를 쓰지 않습니다.** 페이지 전환은 CSS View Transitions로, 글 미리 불러오기는 Speculation Rules로 합니다.
- **표지는 코드로 그립니다.** 글 주소를 씨앗으로 점과 선의 SVG를 만들어 빌드할 때마다 같은 그림이 나옵니다. → [`cover-art.ts`](src/lib/cover-art.ts)
- **안 보일 때는 멈춥니다.** 3D와 배경은 탭이 보이지 않으면 멈춥니다. 움직임 줄이기를 켜면 3D는 멈춘 그림 한 장이 되고 배경 신호는 꺼집니다.
- **글 속 구조도도 코드로 그립니다.** Python 스크립트가 SVG로 그려 글에 넣습니다. → [`assets-src/`](assets-src/)

## 성능

| 페이지 | 첫 화면 | 전송량 | Lighthouse 성능 |
|---|---|---|---|
| 첫 페이지(3D 포함) | 1.4초 | 139KB | 100 |
| 글 페이지 | 1.1초 | 21~66KB | 100 |

Lighthouse 모바일 설정에 그래픽 가속을 켜고 여러 번 측정한 중앙값입니다. 접근성, 권장사항, 검색 최적화 점수도 모두 100입니다.

## 저장소 구성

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

## 기술 스택

Astro 6, TypeScript, three.js, Shiki, AWS S3, CloudFront
