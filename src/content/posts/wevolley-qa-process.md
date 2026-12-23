---
title: 'QA 프로세스: 구현과 QA를 한 번에'
description: '혼자 만드는 앱에도 QA 체계를 두고 있어요. 구현할 때마다 검증을 함께 끝내고, 기능이 모이면 코드 단위부터 사용자 시나리오까지 앱 전체를 한 번 더 점검하는 구조와 프로세스를 정리했어요.'
date: 2026-12-23
cover: 'shield-check'
tags: ['위볼리', '기획', 'QA', '테스트', '1인 개발']
---

위볼리는 배구 경기 영상을 고르면 플레이 구간(서브부터 득점까지)별로 나눠 주고 마음에 드는 구간으로 나만의 하이라이트를 만들어 주는 앱이에요. 클럽을 찾아 가입하고 일정과 출석, 회비를 운영하는 기능도 함께 들어 있습니다.

저는 회사에서 QA(Quality Assurance, 품질 보증) 프로세스를 주도했습니다. 위볼리는 혼자 만드는 앱이지만 회사에서 하던 방식을 1인 개발에 맞게 옮겨 같은 체계로 QA를 하고 있어요.

이 체계에서 QA는 출시 직전에 한 번 하는 일이 아닙니다. 기능을 구현할 때마다 검증을 함께 끝내고, 기능이 모이면 앱 전체를 대상으로 디버깅과 QA를 한 번 더 진행해요. 검증은 코드 단위에서 시작해 모듈과 컴포넌트, 시스템, 사용자 시나리오까지 단계별로 올라갑니다. 이 글은 그 구조와 프로세스를 정리한 글이에요.

## 전체 구조: 두 흐름과 네 단계의 검증

<figure class="dg" aria-label="QA 체계. 구현과 QA를 한 번에 흐름은 작업마다 코드 단위(함수와 로직 한 단위, 단위 테스트)와 모듈, 컴포넌트(화면 부품, 서버 규칙, 통합 테스트, 시안 대조)를 검증한다. 전체 디버깅과 QA 흐름은 기능이 모이면 시스템(빌드해 올린 앱 전체, 스테이징 웹, 실기기)과 사용자 시나리오(역할별 사용자 여정, 체크리스트, 시나리오)를 검증한다. 전체 QA에서 찾은 이슈는 코드 단위부터 다시 검증한다. 기준 문서, 버전 관리, 회귀 방지가 모든 단계의 기반이다">
<p class="dg-title">구현할 때 한 번, 전체에서 한 번 더 검증합니다</p>
<p class="dg-sub">QA 체계 · 두 흐름과 네 단계</p>
<div class="dg-node is-base"><b>구현과 QA를 한 번에</b><span>작업마다</span>
<div class="dg-flow dg-flow-2 dg-in">
<div class="dg-node"><b>코드 단위</b><span>함수와 로직 한 단위</span><span>단위 테스트</span></div>
<div class="dg-step"></div>
<div class="dg-node"><b>모듈, 컴포넌트</b><span>화면 부품, 서버 규칙</span><span>통합 테스트, 시안 대조</span></div>
</div>
</div>
<p class="dg-hop"></p>
<div class="dg-node is-base"><b>전체 디버깅과 QA</b><span>기능이 모이면</span>
<div class="dg-flow dg-flow-2 dg-in">
<div class="dg-node"><b>시스템</b><span>빌드해 올린 앱 전체</span><span>스테이징 웹, 실기기</span></div>
<div class="dg-step"></div>
<div class="dg-node"><b>사용자 시나리오</b><span>역할별 사용자 여정</span><span>체크리스트, 시나리오</span></div>
</div>
</div>
<p class="dg-sub dg-foot">전체 QA에서 찾은 이슈는 코드 단위부터 다시 검증합니다</p>
<div class="dg-row dg-gap">
<div class="dg-node is-base"><b>기준 문서</b><span>기획 문서, 결정 기록, 시안이 모든 단계의 판정 기준</span></div>
<div class="dg-node is-base"><b>버전 관리</b><span>브랜치, 빌드 번호, 무선 업데이트, 서버 변경</span></div>
<div class="dg-node is-base"><b>회귀 방지</b><span>품질 게이트, 버그마다 재현 테스트, 수정 전후 화면 비교</span></div>
</div>
</figure>

전체 QA에서 찾은 이슈는 다시 구현 흐름으로 돌아가 코드 단위부터 검증합니다. 기준 문서와 버전 관리, 회귀 방지는 이 과정 전체의 기반이에요. 아래에서 기준 문서부터 차례로 설명하겠습니다.

## 테스트의 기준이 되는 기획 문서

테스트는 기대 결과와 실제 결과를 비교하는 일이에요. 기대 결과가 문서에 없으면 어색한 동작을 찾아도 버그인지 판정할 수 없습니다. 그래서 QA는 테스트의 근거가 되는 문서, 곧 테스트 베이시스(Test Basis)에서 시작해요. 위볼리에서는 세 가지 문서가 그 역할을 합니다.

| 문서 | 담는 내용 | QA에서의 쓰임 |
| --- | --- | --- |
| 기획 문서 | 기능별 현재 상태, 완료 조건(Definition of Done), 검증 방법, 범위에서 뺀 것 | 동작이 요구사항과 맞는지 판정 |
| 결정 기록 | 무엇을 왜 그렇게 정했는지, 번호를 붙여 누적 | 의도한 동작인지 판정 |
| 시안 | 화면이 어떻게 보여야 하는지 | 실제 화면과 대조 |

기획 문서는 모두 같은 틀로 써요. 그래서 무엇을 확인하면 완료인지가 구현 전에 정해집니다. 지금까지 기획 문서는 50여 편, 결정 기록은 370여 건이 쌓였어요.

어색한 동작을 만나면 수정하기 전에 이 문서부터 확인해요. 문서와 다르게 동작하면 버그, 문서대로인데 쓰기 불편하면 개선, 문서에 없는 경우면 기획 누락으로 판정합니다. 개선과 기획 누락은 코드보다 문서를 먼저 고쳐요. 문서가 바뀌어야 다음 테스트의 기준도 함께 바뀌기 때문입니다.

<figure class="dg" aria-label="이슈 판정 흐름. 어색한 동작을 발견하면 먼저 문서에 있는 경우인지 묻는다. 아니면 기획 누락으로, 동작을 정해 문서에 적는다. 문서에 있으면 문서대로 동작하는지 묻는다. 아니면 버그로, 구현을 고친다. 문서대로지만 불편하면 개선으로, 문서부터 고치고 구현한다">
<p class="dg-title">어색한 동작은 기획 문서를 기준으로 판정합니다</p>
<p class="dg-sub">이슈 판정 흐름 · 질문 둘, 결과 셋</p>
<div class="dg-node dg-center dg-half"><b>어색한 동작 발견</b></div>
<p class="dg-hop dg-half"></p>
<div class="dg-pair"><div class="dg-node is-ghost dg-center"><b>문서에 있는 경우인가?</b></div><div class="dg-step">아니요</div><div class="dg-node is-base"><b>기획 누락</b><span>동작을 정해 문서에 적음</span></div></div>
<p class="dg-hop dg-half">예</p>
<div class="dg-pair"><div class="dg-node is-ghost dg-center"><b>문서대로 동작하는가?</b></div><div class="dg-step">아니요</div><div class="dg-node is-base"><b>버그</b><span>구현을 고침</span></div></div>
<p class="dg-hop dg-half">예</p>
<div class="dg-node is-base dg-half"><b>개선</b><span>문서대로지만 불편함</span><span>문서부터 고치고 구현</span></div>
</figure>

## 검증 단계: 코드 단위에서 사용자 시나리오까지

기준이 정해지면 다음은 어느 범위에서 확인하느냐입니다. 검증은 네 단계로 나눠요. 테스트 레벨(Test Level)이라고 부르는 구분입니다.

<figure class="dg" aria-label="검증 단계 넷. 코드 단위는 타입 검사, 린트, 단위 테스트. 모듈, 컴포넌트는 컴포넌트 테스트, 통합 테스트, 시안 대조. 시스템은 스테이징 웹, 실기기 시험판. 사용자 시나리오는 역할별 체크리스트, 엔드투엔드 시나리오. 코드 단위 쪽은 자주 실행하고 원인을 찾기 쉽고, 사용자 시나리오 쪽은 실제 사용에 가깝다">
<p class="dg-title">아래 단계일수록 자주, 위 단계일수록 실제 사용에 가깝게 검증합니다</p>
<p class="dg-sub">검증 단계 · 네 단계</p>
<div class="dg-row dg-4 dg-seq dg-stairs">
<div class="dg-node"><b>코드 단위</b><span>타입 검사, 린트</span><span>단위 테스트</span><small>자주 실행하고 원인을 찾기 쉬움</small></div>
<div class="dg-node"><b>모듈, 컴포넌트</b><span>컴포넌트 테스트</span><span>통합 테스트, 시안 대조</span></div>
<div class="dg-node"><b>시스템</b><span>스테이징 웹</span><span>실기기 시험판</span></div>
<div class="dg-node"><b>사용자 시나리오</b><span>역할별 체크리스트</span><span>엔드투엔드 시나리오</span><small>실제 사용에 가까움</small></div>
</div>
</figure>

| 단계 | 대상 | 확인하는 것 |
| --- | --- | --- |
| 코드 단위 | 함수와 로직 한 단위 | 계산과 규칙이 기대대로 동작하는가 |
| 모듈, 컴포넌트 | 화면 부품, 서버 함수와 권한 규칙 | 부품이 맞물려 동작하는가, 역할마다 권한이 맞는가 |
| 시스템 | 빌드해서 올린 앱 전체 | 실제 환경에서 화면과 흐름이 동작하는가 |
| 사용자 시나리오 | 역할별 사용자 여정 | 사용자가 처음부터 끝까지 목적을 이룰 수 있는가 |

단계를 나누는 이유는 결함을 가능한 한 아래 단계에서 잡기 위해서예요. 아래 단계일수록 자주 실행할 수 있고 원인을 찾기 쉽습니다. 그래서 계산 오류는 코드 단위에서, 권한 오류는 모듈 단계에서 잡고, 위 단계에서는 실제 환경에서만 드러나는 동작과 화면 사이의 끊김을 확인해요.

단계마다 검증하는 환경도 다릅니다. 아래 두 단계는 자동 테스트로 실행하고, 위 두 단계는 스테이징 웹(출시 전 버전을 올려 둔 웹)과 실기기 시험판(스토어 테스트 트랙으로 받은 앱)에서 수행해요.

## 구현과 QA를 한 번에

네 단계 가운데 아래 두 단계는 작업마다 구현과 함께 끝냅니다. 구현을 끝낸 뒤에 QA로 넘기는 것이 아니라 구현하는 흐름 안에 검증이 들어 있어요.

<figure class="dg" aria-label="작업 하나의 흐름 다섯 순서. 1 기획 문서(완료 조건, 검증 방법), 2 구현(코드, 테스트 추가), 3 검증(코드 단위, 모듈, 컴포넌트), 4 검토(코드 검토, 결과 화면 확인), 5 병합(품질 게이트, 스테이징, 시험판)">
<p class="dg-title">검증까지 끝나야 작업이 완료됩니다</p>
<p class="dg-sub">작업 하나의 흐름 · 다섯 순서</p>
<div class="dg-row dg-5 dg-seq">
<div class="dg-node"><b>1 기획 문서</b><span>완료 조건</span><span>검증 방법</span></div>
<div class="dg-node"><b>2 구현</b><span>코드</span><span>테스트 추가</span></div>
<div class="dg-node is-mark"><b>3 검증</b><span>코드 단위</span><span>모듈, 컴포넌트</span></div>
<div class="dg-node"><b>4 검토</b><span>코드 검토</span><span>결과 화면 확인</span></div>
<div class="dg-node"><b>5 병합</b><span>품질 게이트</span><span>스테이징, 시험판</span></div>
</div>
</figure>

테스트는 구현할 때 함께 추가하고, 화면은 시안과 대조해요. 변경이 큰 작업은 구현과 독립된 코드 검토를 한 번 더 거칩니다. 품질 게이트(병합 전 자동 검사)를 통과해야 병합되고, 병합한 뒤에는 스테이징 웹과 시험판에 올려 확인해요.

완료 조건과 판정 기준은 제가 정하고, 시안과 결과 화면도 제가 확인합니다. 구현과 반복 검증은 AI 에이전트가 수행해요. 판정 기준이 문서에 있어서 누가 수행하든 같은 기준으로 판정할 수 있습니다.

## 전체 디버깅과 QA

작업 단위의 검증은 그 작업의 범위만 봅니다. 기능과 기능 사이, 화면과 화면 사이의 문제는 앱 전체를 점검해야 드러나요. 그래서 기능이 모이면 시스템 단계와 사용자 시나리오 단계에서 전체 QA를 진행합니다.

<figure class="dg" aria-label="전체 QA 흐름 다섯 순서. 1 테스트 계획(범위, 환경, 데이터 규칙), 2 수행과 기록(체크리스트, 시나리오, 캡처), 3 이슈 분류(유형, 심각도, 우선순위), 4 디버깅, 수정(원인 찾기, 문서, 시안, 구현), 5 출시 판단(남은 이슈, 미수행 항목). 고친 뒤에는 2로 돌아가 같은 장면을 다시 수행한다">
<p class="dg-title">고친 이슈는 처음 발견한 장면에서 다시 확인합니다</p>
<p class="dg-sub">전체 QA 흐름 · 다섯 순서</p>
<div class="dg-row dg-5 dg-seq">
<div class="dg-node"><b>1 테스트 계획</b><span>범위, 환경</span><span>데이터 규칙</span></div>
<div class="dg-node"><b>2 수행과 기록</b><span>체크리스트</span><span>시나리오, 캡처</span></div>
<div class="dg-node"><b>3 이슈 분류</b><span>유형, 심각도</span><span>우선순위</span></div>
<div class="dg-node"><b>4 디버깅, 수정</b><span>원인 찾기</span><span>문서, 시안, 구현</span></div>
<div class="dg-node"><b>5 출시 판단</b><span>남은 이슈</span><span>미수행 항목</span></div>
</div>
<p class="dg-sub dg-foot">4 → 2 · 고친 뒤 같은 장면을 다시 수행합니다</p>
</figure>

### 테스트 계획

계획에서는 범위와 환경, 테스트 데이터 규칙을 정합니다. 범위는 역할별 화면 체크리스트와 엔드투엔드 시나리오, 다크 모드와 언어 전환 같은 비기능 항목이에요. 엔드투엔드 시나리오는 가입부터 클럽 운영, 하이라이트 만들기, 탈퇴까지 사용자 여정 전체를 한 번에 도는 테스트입니다. 테스트 데이터는 운영 데이터를 조회만 하고, 만들고 고치고 지우는 일은 테스트 계정에서만 해요.

### 수행과 기록

수행 기록은 한 가지 양식으로 통일합니다. 환경과 화면 경로, 수행한 동작, 실제 결과와 기대 결과, 캡처를 적어 누가 읽어도 같은 장면을 재현할 수 있게 해요.

결과는 통과와 실패로만 적지 않습니다. 수행하지 못한 항목은 이유와 함께 미수행으로 남겨요. '이상 없음'과 '확인하지 못함'은 다른 결과이기 때문입니다.

### 이슈 분류

QA를 버그 찾기로만 보면 '동작은 하지만 쓰기 불편한 것'이 그대로 남아요. 그래서 버그와 개선을 같은 목록에 기록하고 유형으로 구분합니다.

| 유형 | 정의 | 예 |
| --- | --- | --- |
| 버그 | 문서와 다르게 동작 | 입력 창에서 키보드가 떠 있을 때 뒤로 가기를 누르면 창이 통째로 닫히고 쓴 값이 사라짐 |
| 흐름 끊김 | 다음 할 일로 이어지지 않음 | 클럽에 가입을 신청하면 [문의] 버튼이 사라져 운영진에게 물어볼 길이 없음 |
| 기획 누락 | 문서에 없는 경우 | 회원의 회비 화면에 낼 금액은 있는데 어디로 보내는지(입금 계좌)가 없음 |
| 화면 일관성 | 같은 요소가 화면마다 다름 | 화면 상단 헤더의 뒤로 가기 위치와 밑줄이 화면마다 다름 |
| 문구 | 말투, 용어, 번역 | 빈 화면 안내의 말투가 화면마다 다름('없습니다'와 '없어요') |

버그가 아닌 개선의 예입니다. 지운 영상의 알림을 누르면 오류 안내와 [다시 시도] 버튼이 나왔는데, 영상이 이미 지워져 다시 시도해도 달라지지 않았어요. 지금은 지웠거나 볼 수 없는 영상이라고 알려 줍니다.

<figure class="shot is-narrow" style="--shot-max: 588px">

![지운 영상의 알림을 눌렀을 때 화면. 고치기 전에는 불러오지 못했어요와 다시 시도 버튼, 고친 뒤에는 지웠거나 볼 수 없는 영상이에요](./wevolley-qa-process/deleted-video.jpg)

<figcaption>지운 영상의 알림을 눌렀을 때 · 고치기 전과 뒤</figcaption>
</figure>

심각도(Severity)와 우선순위(Priority)는 따로 매겨요. 심각도는 사용자에게 주는 영향의 크기로, 발견할 때 관찰한 대로 적습니다. 우선순위는 고치는 순서로, 전체 기록이 모인 뒤에 정해요. 이 일을 트리아지(Triage)라고 합니다.

<figure class="dg" aria-label="우선순위 기준. 입력한 값을 잃거나 다음 단계가 막히면 Critical, 불편하지만 우회할 수 있으면 권장, 보기에만 어색하면 개선">
<p class="dg-title">우선순위는 사용자에게 주는 영향으로 나눕니다</p>
<p class="dg-sub">우선순위 기준 · Critical, 권장, 개선</p>
<div class="dg-pair" style="--dg-l: 1.8fr"><p class="dg-sub">관찰한 영향</p><span></span><p class="dg-sub">우선순위</p></div>
<div class="dg-pair" style="--dg-l: 1.8fr"><div class="dg-node"><span>입력한 값을 잃거나 다음 단계가 막힘</span></div><div class="dg-step"></div><div class="dg-node is-base dg-center"><b>Critical</b></div></div>
<div class="dg-pair" style="--dg-l: 1.8fr"><div class="dg-node"><span>불편하지만 우회할 수 있음</span></div><div class="dg-step"></div><div class="dg-node is-base dg-center"><b>권장</b></div></div>
<div class="dg-pair" style="--dg-l: 1.8fr"><div class="dg-node"><span>보기에만 어색함</span></div><div class="dg-step"></div><div class="dg-node is-base dg-center"><b>개선</b></div></div>
</figure>

### 디버깅과 수정

증상은 시스템 단계에서 보이지만 원인은 대개 아래 단계에 있어요. 그래서 디버깅은 위에서 아래로 내려갑니다. 처음 발견한 장면을 재현하고, 기기 로그와 오류 기록으로 원인이 있는 단계를 찾아요. 수정은 '구현과 QA를 한 번에' 흐름으로 돌아가 코드 단위부터 다시 검증합니다.

팀에서는 이슈 하나가 QA 등록, 기획 판단, 디자인 시안, 개발 구현, QA 재확인 순서로 담당자를 옮겨 가며 처리돼요. 1인 개발에서는 같은 단계를 한 사람이 이슈를 연 자리에서 순서대로 끝냅니다. 담당자가 한 명이어도 단계는 생략하지 않아요.

<figure class="dg" aria-label="이슈 처리 흐름. 팀에서는 QA 이슈 등록, 기획 판단, 디자인 시안, 개발 구현, QA 재확인 순서로 단계마다 담당자가 있다. 1인 개발에서는 한 사람이 이슈를 연 자리에서 이슈 기록, 문서 수정, 시안 확인, 구현, 다시 확인을 순서대로 끝낸다">
<p class="dg-title">단계는 같고, 한 사람이 이어서 처리합니다</p>
<p class="dg-sub">이슈 처리 흐름 · 팀과 1인 개발</p>
<p class="dg-sub dg-lab">팀: 단계마다 담당자가 있습니다</p>
<div class="dg-row dg-5 dg-seq">
<div class="dg-node dg-center"><b>QA 이슈 등록</b></div>
<div class="dg-node dg-center"><b>기획 판단</b></div>
<div class="dg-node dg-center"><b>디자인 시안</b></div>
<div class="dg-node dg-center"><b>개발 구현</b></div>
<div class="dg-node dg-center"><b>QA 재확인</b></div>
</div>
<p class="dg-sub dg-lab">1인 개발: 한 사람이 이슈를 연 자리에서 순서대로 끝냅니다</p>
<div class="dg-node is-mark">
<div class="dg-row dg-5 dg-seq">
<div class="dg-node dg-center"><b>이슈 기록</b></div>
<div class="dg-node dg-center"><b>문서 수정</b></div>
<div class="dg-node dg-center"><b>시안 확인</b></div>
<div class="dg-node dg-center"><b>구현</b></div>
<div class="dg-node dg-center"><b>다시 확인</b></div>
</div>
</div>
</figure>

1. **문서를 먼저 고칩니다.** 개선이나 기획 누락이면 기대 동작을 정해 결정 기록에 남기고 기획 문서를 고쳐요.
2. **화면이 바뀌면 시안을 먼저 확인합니다.** 실제 화면 안에 바뀐 모습을 그려 확인한 뒤에 구현해요.
3. **구현합니다.** 버그라면 같은 결함을 다시 잡아낼 재현 테스트를 하나 추가해요.
4. **처음 발견한 장면에서 다시 확인합니다.** 같은 기기에서 같은 순서로 다시 수행해요. 수정 확인 테스트(Confirmation Test)라고 부르는 단계입니다.

회비 화면의 입금 계좌가 이 순서로 처리한 예입니다. 문서에 없던 경우여서 계좌를 어디에 입력하고 어디서 확인하는지부터 정한 뒤, 시안을 확인하고 구현했어요.

수정에는 두 가지 규칙을 둡니다.

- **작은 묶음으로 수정한다.** 변경을 화면 영역별 묶음으로 나누고, 묶음마다 수정 전과 후의 화면을 나란히 놓고 검토해요.
- **'고침'과 '다시 확인'을 따로 집계한다.** 코드에 반영된 것과 기기에서 확인된 것은 다른 상태예요. 기기에서 다시 확인한 것만 완료로 봅니다.

아래는 수정 전과 후를 나란히 놓고 확인한 화면 가운데 하나예요. 게스트 참가비가 숫자로만 보이던 것을 고쳤습니다.

<figure class="shot is-narrow" style="--shot-max: 588px">

![클럽 정보의 게스트 줄. 고치기 전에는 5000, 고친 뒤에는 1회 5,000원](./wevolley-qa-process/guest-fee.jpg)

<figcaption>클럽 정보의 게스트 참가비 · 고치기 전과 뒤</figcaption>
</figure>

### 출시 판단

출시 여부는 QA 보고서를 근거로 판단합니다. 보고서에는 수정 현황과 남은 이슈, 미수행 항목, 그리고 남은 항목마다 다음에 누가 움직일 차례인지를 담아요. 남은 것이 한곳에 정리되어 있어야 출시를 판단할 수 있습니다.

## 버전 관리: 어느 버전에서 찾고 어느 버전에서 고쳤는지

QA에서 '고쳤다'는 말은 어느 버전을 기준으로 하느냐에 따라 뜻이 달라져요. 코드에서는 수정됐지만 테스터의 기기에는 아직 이전 빌드가 설치되어 있을 수 있습니다. 무엇이 어느 버전에 들어 있는지를 식별하고 추적하는 일을 형상 관리(Configuration Management)라고 해요.

위볼리에서는 네 갈래로 관리합니다.

- **앱 버전과 브랜치**: 운영 중인 1.x와 개발 중인 2.0을 별도 브랜치로 관리해요. 1.x의 버그는 1.x에서 고치고, 배포할 때마다 2.0으로 병합합니다.
- **빌드 번호**: 시험판을 만들 때마다 번호가 올라가요. 점검 기록에는 결함을 발견한 빌드와 수정이 들어간 빌드를 적습니다.
- **무선 업데이트(OTA, Over-the-Air)**: 화면과 로직만 바뀐 수정은 스토어 심사 없이 시험판에 바로 배포해 같은 기기에서 곧바로 다시 확인해요. 기기 기능을 건드린 수정은 새 빌드가 필요합니다.
- **서버 변경**: 데이터베이스 구조 변경(마이그레이션)에는 번호를 붙여 순서대로 쌓고, 운영에 아직 반영하지 않은 변경은 출시 날 반영할 목록으로 관리해요.

<figure class="dg" aria-label="버전 관리 네 갈래가 2.0 출시에서 만난다. 앱 버전은 운영 중인 1.x와 개발 중인 2.0을 따로 두고 1.x 수정은 2.0에도 합친다. 빌드 번호는 시험판마다 올라가고 찾은 판과 고친 판을 기록한다. 무선 업데이트(OTA)는 화면과 로직 수정을 심사 없이 시험판에 바로 보낸다. 서버 변경은 번호 순서로 쌓아 두고 출시 날 한 번에 반영한다">
<p class="dg-title">네 갈래의 버전이 출시 날 하나로 만납니다</p>
<p class="dg-sub">버전 관리 · 네 갈래</p>
<div class="dg-flow dg-flow-2 dg-wide">
<div class="dg-row">
<div class="dg-node"><b>앱 버전</b><span>운영 중인 1.x와 개발 중인 2.0을 따로 두고, 1.x 수정은 2.0에도 합칩니다</span></div>
<div class="dg-node"><b>빌드 번호</b><span>시험판마다 번호가 올라가고, 찾은 판과 고친 판을 기록합니다</span></div>
<div class="dg-node"><b>무선 업데이트(OTA)</b><span>화면과 로직 수정은 심사 없이 시험판에 바로 보냅니다</span></div>
<div class="dg-node"><b>서버 변경</b><span>번호 순서로 쌓아 두고 출시 날 한 번에 반영합니다</span></div>
</div>
<div class="dg-step"></div>
<div class="dg-node is-mark dg-center dg-mid"><b>2.0 출시</b></div>
</div>
</figure>

1.x 앱과 2.0 앱은 한동안 같은 서버를 함께 쓰기 때문에 서버 변경에는 하위 호환(Backward Compatibility) 규칙을 둡니다. 데이터를 추가하는 변경은 먼저 반영하고, 삭제하거나 바꾸는 변경은 1.x 앱 지원을 끝낸 뒤로 미뤄요.

이렇게 나누면 결함의 상태도 '고침' 하나로 끝나지 않아요.

| 상태 | 뜻 |
| --- | --- |
| 고침 | 코드에 반영됨 |
| 시험판 반영 | 테스터의 앱에 도착함 |
| 다시 확인 | 실제 기기에서 처음 문제를 본 장면으로 확인함 |
| 출시 대기 | 서버 변경이 운영에 반영된 뒤에 확인할 수 있음 |

문서도 버전으로 관리합니다. 결정 기록은 앞선 결정을 바꿀 때 지우지 않고 새 번호로 적어, 테스트의 기준이 언제 왜 바뀌었는지 추적할 수 있게 해요.

## 회귀 방지: 세 가지 장치

회귀(Regression)는 수정이 멀쩡하던 다른 기능을 망가뜨리는 것을 말해요. 다시 확인이 '고친 것이 고쳐졌는가'를 본다면 회귀 테스트는 '고치지 않은 것이 그대로인가'를 봅니다. 수십 건을 수정하는 QA 기간에는 회귀가 가장 큰 위험이어서 세 가지 장치를 둡니다.

<figure class="dg" aria-label="회귀 방지 세 가지 장치. 수정이 들어올 때마다 확인한다. 버그마다 재현 테스트: 버그를 고칠 때 하나씩 추가하고, 같은 결함이 다시 생기면 테스트가 먼저 실패한다. 품질 게이트 일곱 가지: 병합 전에 타입 검사, 린트, 자동 테스트를 자동으로 검사하고 하나라도 실패하면 병합할 수 없다. 수정 전후 화면 비교: 화면을 수정할 때마다 라이트 모드와 다크 모드를 수정 전과 나란히 대조한다">
<p class="dg-title">세 가지 장치가 고치지 않은 기능을 지킵니다</p>
<p class="dg-sub">회귀 방지 · 세 가지 장치</p>
<div class="dg-node is-base"><b>수정이 들어올 때마다 확인합니다</b>
<div class="dg-row dg-3 dg-in">
<div class="dg-node"><b>버그마다 재현 테스트</b><span>버그를 고칠 때 하나씩 추가</span><span>같은 결함이 다시 생기면 테스트가 먼저 실패</span></div>
<div class="dg-node"><b>품질 게이트 일곱 가지</b><span>병합 전에 자동으로 검사</span><span>타입 검사, 린트, 자동 테스트</span><span>하나라도 실패하면 병합 불가</span></div>
<div class="dg-node"><b>수정 전후 화면 비교</b><span>화면을 수정할 때마다 라이트 모드와 다크 모드를 수정 전과 나란히 대조</span></div>
</div>
</div>
</figure>

- **버그 하나에 재현 테스트 하나.** 버그를 고칠 때마다 그 버그를 재현하는 자동 테스트를 하나씩 추가해요. 지금 자동 테스트는 2,500여 개입니다.
- **병합 전 품질 게이트(Quality Gate) 일곱 가지.** 코드를 올릴 때마다 지속적 통합(CI)에서 타입 검사와 린트, 자동 테스트에 더해 사람이 놓치기 쉬운 것을 규칙으로 검사해요. 하나라도 실패하면 병합되지 않습니다.
- **수정 전후 화면 비교.** 화면을 수정하면 라이트 모드와 다크 모드를 모두 캡처해 수정 전과 대조해요. 상단 헤더를 하나로 통일할 때는 화면 19개를 두 모드로 캡처해 비교했습니다.

## 2.0에 적용한 결과

2.0에서는 앱의 중심이 클럽에서 영상으로 옮겨 가면서 화면 대부분이 바뀌었어요. 그래서 출시를 앞두고 실기기 시험판에서 앱 전체를 시나리오 단위로 전체 QA를 진행했습니다.

<figure class="dg" aria-label="시나리오 점검 결과. 고칠 것 79건, 화면 영역 12곳. Critical 8건, 권장 33건, 개선 38건. 영상 Critical 3, 권장 3, 개선 1. 회비 Critical 2, 권장 4, 개선 1. 계정 Critical 2, 권장 2, 개선 2. 공통 컴포넌트 Critical 1, 권장 1, 개선 6. 클럽 운영 권장 3, 개선 9. 결제 흐름 권장 9. 신청과 문의 권장 4, 개선 4. 설정과 약관 권장 3, 개선 3. 클럽 탭 권장 2, 개선 3. MY와 기록 개선 5. 채팅 권장 2, 개선 2. 관리자 화면 개선 2">
<p class="dg-title">시나리오 점검 결과</p>
<p class="dg-sub">2.0 전체 QA 점검 기록 · 영역 12곳, 고칠 것 79건</p>
<p class="dg-legend"><span class="is-crit">Critical 8건</span><span class="is-rec">권장 33건</span><span class="is-imp">개선 38건</span></p>
<div class="dg-bars" style="--peak:12">
<div class="dg-bar dg-stack"><b>영상</b><i><span class="is-crit" style="--n:3"></span><span class="is-rec" style="--n:3"></span><span class="is-imp" style="--n:1"></span></i><em>7</em></div>
<div class="dg-bar dg-stack"><b>회비</b><i><span class="is-crit" style="--n:2"></span><span class="is-rec" style="--n:4"></span><span class="is-imp" style="--n:1"></span></i><em>7</em></div>
<div class="dg-bar dg-stack"><b>계정</b><i><span class="is-crit" style="--n:2"></span><span class="is-rec" style="--n:2"></span><span class="is-imp" style="--n:2"></span></i><em>6</em></div>
<div class="dg-bar dg-stack"><b>공통 컴포넌트</b><i><span class="is-crit" style="--n:1"></span><span class="is-rec" style="--n:1"></span><span class="is-imp" style="--n:6"></span></i><em>8</em></div>
<div class="dg-bar dg-stack"><b>클럽 운영</b><i><span class="is-rec" style="--n:3"></span><span class="is-imp" style="--n:9"></span></i><em>12</em></div>
<div class="dg-bar dg-stack"><b>결제 흐름</b><i><span class="is-rec" style="--n:9"></span></i><em>9</em></div>
<div class="dg-bar dg-stack"><b>신청과 문의</b><i><span class="is-rec" style="--n:4"></span><span class="is-imp" style="--n:4"></span></i><em>8</em></div>
<div class="dg-bar dg-stack"><b>설정과 약관</b><i><span class="is-rec" style="--n:3"></span><span class="is-imp" style="--n:3"></span></i><em>6</em></div>
<div class="dg-bar dg-stack"><b>클럽 탭</b><i><span class="is-rec" style="--n:2"></span><span class="is-imp" style="--n:3"></span></i><em>5</em></div>
<div class="dg-bar dg-stack"><b>MY와 기록</b><i><span class="is-imp" style="--n:5"></span></i><em>5</em></div>
<div class="dg-bar dg-stack"><b>채팅</b><i><span class="is-rec" style="--n:2"></span><span class="is-imp" style="--n:2"></span></i><em>4</em></div>
<div class="dg-bar dg-stack"><b>관리자 화면</b><i><span class="is-imp" style="--n:2"></span></i><em>2</em></div>
</div>
</figure>

2.0을 만드는 한 달 동안 구현하면서 남긴 수정 커밋만 252개예요. 구현과 동시에 단위 테스트는 진행했기 때문에 Critical은 8건에 그쳤어요.

하지만 사용자 시나리오가 막히거나 개선해야 하는 부분까지 합치면 79건이 나왔습니다. 그중 70여 건을 고쳤고, 우선순위가 낮은 나머지 건은 배포 이후의 개선사항으로 정리했습니다.

## 마치며

혼자 만드는 앱에 QA 프로세스는 과하다고 볼 수도 있어요. 하지만 만든 사람이 직접 검증하는 구조일수록 판정 기준은 머릿속이 아니라 문서에 있어야 한다고 생각합니다.

이 체계의 원칙은 여섯 가지예요.

- **구현과 QA를 한 번에 한다.** 검증까지 끝나야 작업이 완료돼요.
- **아래 단계에서 잡을 수 있는 결함은 아래 단계에서 잡는다.** 코드 단위에서 사용자 시나리오까지 단계별로 검증해요.
- **테스트의 기준은 기획 문서에 둔다.** 기대 결과가 적혀 있어야 결함을 판정할 수 있어요.
- **버그와 개선을 함께 찾는다.** 동작은 하지만 불편한 것도 같은 목록에서 관리해요.
- **'고침'과 '다시 확인'을 따로 센다.** 기기에서 다시 확인한 것만 완료로 봐요.
- **어느 버전인지 기록한다.** 발견한 버전과 수정된 버전이 남아야 출시를 판단할 수 있어요.

회사에서 하던 QA와 달라진 것은 단계가 아니라 담당자 수예요. 여러 담당자가 나눠 맡던 단계를 한 사람이 순서대로 끝냅니다.
