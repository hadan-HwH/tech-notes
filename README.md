<h1 align="center">Tech Notes</h1>

<p align="center">
  앱 개발, 인프라, 영상 AI의 기술 선택과 구현 과정을 기록하는 블로그<br>
  <a href="https://blog.sub-co.com"><b>blog.sub-co.com</b></a>
</p>

## 프로젝트 소개

배구 앱 [위볼리](https://github.com/hadan-HwH/wevolley)를 개발하며 내린 기술적 결정과 구현 과정을 정리하는 개인 블로그입니다. 어떤 대안을 비교했고 왜 그 방법을 선택했는지, 적용한 결과가 어땠는지를 중심으로 기록합니다.

이 저장소에는 블로그의 전체 소스 코드와 글 원문이 있습니다.

## 글 목록

원문은 [`src/content/posts/`](src/content/posts/)에 있습니다.

| 분야 | 글 | 내용 |
|---|---|---|
| 영상 AI | [영상 AI를 폰으로 옮기며](https://blog.sub-co.com/posts/wevolley-on-device-ai/) | 모델 양자화와 영상 처리 최적화 |
| 영상 AI | [AI 모델링을 직접 하기로 결심한 이유](https://blog.sub-co.com/posts/wevolley-ai-modeling/) | 범용 AI와 전용 모델의 정확도와 비용 비교 |
| 인프라 | [인프라 이주기 1편](https://blog.sub-co.com/posts/wevolley-infra-migration/) | 관리형 서비스에서 직접 운영으로 전환한 배경 |
| 인프라 | [인프라 이주기 2편](https://blog.sub-co.com/posts/wevolley-infra-migration-2/) | 백엔드 이전 설계와 실행 과정 |
| 인프라 | [인프라 이주기 3편](https://blog.sub-co.com/posts/wevolley-infra-migration-3/) | 빌드, 배포, 운영 파이프라인 통합 |
| 개발 | [위볼리 지도를 오픈소스로](https://blog.sub-co.com/posts/wevolley-open-map/) | 상용 지도에서 오픈소스 지도로 전환 |
| 개발 | [빌링 시스템](https://blog.sub-co.com/posts/wevolley-billing/) | 구독 결제 구조 설계와 결제 연동 |
| 품질 | [QA 프로세스](https://blog.sub-co.com/posts/wevolley-qa-process/) | 단계별 검증 체계와 회귀 방지 |
| 디자인 | [2.0 UI/UX 개편](https://blog.sub-co.com/posts/wevolley-v2-uiux/) | 앱의 화면 구조와 다크 모드 개편 |
| 디자인 | [위볼리 디자인 회고](https://blog.sub-co.com/posts/wevolley-design-retro/) | 브랜드와 디자인 시스템의 변화 |

## 주요 기능

| 기능 | 설명 |
|---|---|
| 첫 화면 | 점묘 또는 유리 재질의 3D 조형물을 방문할 때마다 무작위로 표시합니다.<br>그래픽 가속이 없는 기기에서는 생략합니다. |
| 표지 생성 | 글마다 지정한 아이콘을 점과 선으로 표현한 SVG 표지를 빌드할 때 생성합니다. |
| 글 읽기 | 목차, 예상 읽기 시간, 진행 표시, 링크 복사를 제공합니다. |
| 테마 | 밝은 테마와 어두운 테마를 지원하고 선택한 테마를 다음 방문에도 유지합니다. |
| 페이지 이동 | 페이지가 바뀔 때 화면을 부드럽게 전환하고, 글은 링크에 커서를 올릴 때 미리 불러옵니다. |
| 검색 엔진, 구독 | 사이트맵, 구조화 데이터, RSS를 빌드할 때 생성합니다. |

## 화면

<table>
  <tr>
    <th width="50%">첫 화면</th>
    <th width="50%">글 페이지</th>
  </tr>
  <tr>
    <td>
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="assets/home-dark.webp">
        <img src="assets/home-light.webp" width="100%" alt="블로그 첫 화면. 점묘로 표현한 3D 조형물 아래에 소개와 프로젝트 메뉴, 최근 글 카드가 이어진다">
      </picture>
    </td>
    <td>
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="assets/post-dark.webp">
        <img src="assets/post-light.webp" width="100%" alt="글 페이지. 점과 선으로 그린 지도 표지 아래에 제목, 날짜, 읽는 시간, 태그, 목차, 본문이 이어진다">
      </picture>
    </td>
  </tr>
</table>

## 저장소 구성

```
tech-notes/
├── src/
│   ├── content/posts/   # 글 원문과 본문 그림
│   ├── pages/           # 첫 화면, 글 페이지, RSS
│   ├── layouts/         # 모든 페이지의 공통 틀
│   ├── components/      # 3D 첫 화면, 글 카드
│   ├── lib/             # 사이트 설정, 표지 생성
│   ├── scripts/         # 3D 조형물, 배경 효과, 글 목록 추가 로딩
│   └── styles/          # 테마와 공통 스타일
├── public/              # 파비콘
├── assets-src/          # 본문 그림을 생성하는 Python 스크립트
└── scripts/             # 배포, 화면 캡처
```

## 실행 방법

Node.js 22.12 이상이 필요합니다.

```bash
git clone https://github.com/hadan-HwH/tech-notes.git
cd tech-notes
npm install
npm run dev      # http://127.0.0.1:4321
npm run build    # dist/에 정적 페이지 생성
```

<details>
<summary><b>배포와 추가 명령</b></summary>

<br>

```bash
# 사이트 주소 변경
SITE_URL=https://example.com npm run build

# 화면 캡처, Playwright 필요
node scripts/shots.mjs http://127.0.0.1:4321 shots

# S3와 CloudFront에 배포
S3_BUCKET=<버킷> CLOUDFRONT_DISTRIBUTION_ID=<배포 ID> npm run deploy
```

</details>

## 기술 스택

Astro 6, TypeScript, three.js, Shiki, View Transitions API, Speculation Rules API, AWS S3, CloudFront
