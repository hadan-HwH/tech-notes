<h1 align="center">Tech Notes</h1>

<p align="center">
  앱, 인프라, AI 영상을 혼자 만들며 고른 것과 그 이유를 적는 개인 기술 블로그<br>
  <a href="https://blog.sub-co.com"><b>blog.sub-co.com</b></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Astro-6-BC52EE?style=flat-square" alt="Astro 6">
  <img src="https://img.shields.io/badge/three.js-0.180-000000?style=flat-square" alt="three.js 0.180">
  <img src="https://img.shields.io/badge/Lighthouse%20mobile-100-0CCE6B?style=flat-square" alt="Lighthouse mobile 100">
</p>

---

## 요약

- 글은 정적 페이지(Astro)로 만들고, 3D는 첫 화면 조형물에만 쓴다(three.js).
- 처음 페이지 0.9초, Lighthouse 모바일 네 항목 모두 100.
- 페이지 넘김과 미리 불러오기는 브라우저 기본 기능(View Transitions, Speculation Rules)만 쓴다.
- 글 표지는 그림 파일 없이 빌드 때 SVG로 그린다.

## 주요 기능

| 기능 | 설명 |
| --- | --- |
| **첫 화면 조형물** | 단면이 네모인 고리를 비튼 3D 조형물. 들어올 때마다 디더링, 서리 유리 둘 중 하나가 나온다. |
| **배경 격자 신호** | 격자 선을 따라 빛 줄기가 저절로 흐르다 칸 모서리에서 가끔 꺾인다. 화면 전체에 옅은 필름 알갱이를 깐다. |
| **글 이어 붙이기** | 글 목록 페이지를 따로 두지 않는다. 처음 화면에 6개를 그리고, 끝에 가까워지면 다음 쪽 JSON을 받아 6개씩 붙인다. |
| **소개 시트** | About, Projects 시트가 아래에서 올라오고 글자가 줄마다 타자 치듯 채워진다. 화면 읽기 도구는 원문을 그대로 읽는다. |
| **글 페이지** | 읽는 시간, 읽은 만큼 차오르는 위 바, 링크 복사, 검색용 구조화 데이터(JSON-LD)를 갖췄다. |
| **밝게, 어둡게** | 테마를 바꾸면 코드 강조, 표지, 배경, 3D 색이 함께 바뀌고 다음 방문에도 남는다. |
| **구독과 검색** | RSS, 사이트맵, robots.txt를 빌드 때 만든다. |

## 기술적 접근

- **3D는 늦게, 필요할 때만**: 첫 화면을 띄우는 코드는 three.js를 부르지 않는다. 페이지가 다 뜬 뒤 쉬는 틈에 3D를 받고, 그래픽 가속이 없거나 데이터 절약 중이면 받지 않는다. 움직임 줄이기를 켜면 멈춘 한 장만 그린다.
- **렌더를 막는 요청 없음**: CSS와 공통 스크립트(약 5KB)를 HTML 안에 넣어, 처음 페이지가 따로 받는 파일 없이 그려진다.
- **자바스크립트 없는 페이지 넘김**: 페이지 사이 효과는 CSS View Transitions로, 글 미리 불러오기는 Speculation Rules로 한다. 클라이언트 라우터를 쓰지 않는다.
- **빌드 때 그리는 표지**: `src/lib/cover-art.ts`가 글 ID를 씨앗으로 선과 점 망 SVG를 만든다. 무작위 값도 글 ID에서 나와 빌드마다 같은 그림이 나오고, 색은 테마를 따라간다. 새 주제 아이콘은 모양 하나만 더하면 된다.
- **멈출 때는 멈춘다**: 3D와 배경 캔버스는 탭이 안 보이면 멈추고, 배경 신호는 초당 30장으로 묶는다.
- **그림도 코드로**: 글 속 구조도는 Python 스크립트가 SVG로 그려 글에 끼운다(`assets-src/infra3`).

## 성능

Lighthouse 모바일 기준이다.

| 페이지 | 시간 | 받는 양 |
| --- | :---: | :---: |
| 처음 페이지(3D 포함) | 0.9초 | 151KB |
| 글 페이지 | 1.1초 | 32KB |

성능, 접근성, 권장사항, 검색 최적화 네 항목 모두 100.

## 실행 방법

<details>
<summary><b>명령 보기</b></summary>

<br>

Node.js 22.12 이상이 필요하다.

```bash
npm install

# 개발 서버: http://127.0.0.1:4321
npm run dev

# 빌드 → dist/
npm run build
npm run preview

# 도메인 바꾸기(사이트맵, RSS, 대표 주소가 따라간다)
SITE_URL=https://example.com npm run build

# 화면 캡처(폰 390, 넓은 화면 1440). playwright 필요
node scripts/shots.mjs http://127.0.0.1:4321 shots

# S3 + CloudFront 배포
S3_BUCKET=<버킷> CLOUDFRONT_DISTRIBUTION_ID=<배포 ID> npm run deploy
```

새 글은 `src/content/posts/<영문-주소>.md`에 제목, 설명, 날짜, 태그를 적는다. 표지 아이콘(`cover`)을 비우면 글마다 다른 추상 망이 나온다.

</details>

## 기술 스택

**Astro 6, TypeScript, three.js, Shiki, @astrojs/rss, @astrojs/sitemap, AWS S3, CloudFront**

```
tech-notes/
├── src/
│   ├── content/posts/   # 글(Markdown)과 글 속 그림
│   ├── pages/           # 처음 페이지, 글 페이지, 다음 쪽 JSON, RSS, robots
│   ├── lib/             # 사이트 설정, 표지 SVG 생성
│   ├── scripts/         # 3D 조형물, 배경 신호, 시트, 글 이어 붙이기
│   └── styles/
├── assets-src/          # 글 속 구조도를 그리는 스크립트
└── scripts/             # 배포, 화면 캡처
```
