---
title: '영상 AI를 폰으로 옮기며: 양자화보다 중요했던 것'
description: '영상 분석 AI를 서버 GPU에서 사용자 폰으로 옮겼어요. 양자화는 16비트로 쉽게 정해졌고, 시간과 정확도를 가른 건 모델이 아니라 영상을 풀고 줄이는 과정이었어요.'
date: 2026-12-09
cover: 'phone-chip'
tags: ['위볼리', 'AI', '온디바이스', '양자화', '컴퓨터 비전']
---

위볼리는 배구하는 사람을 위한 영상 분석 앱입니다. 경기 영상을 고르면 AI가 영상을 플레이 구간별로 나눠 주고 마음에 드는 구간은 공 궤적과 효과를 넣은 나만의 하이라이트 영상으로 만들어 줘요.

플레이 구간은 서브부터 점수가 날 때까지 공을 주고받는 한 번을 말해요. 한 시간짜리 경기에서 하이라이트로 남길 장면을 찾으려면 영상을 처음부터 돌려 봐야 하는데, 플레이 구간별로 나눠 두면 넘겨 보며 바로 고를 수 있어요.

지금까지 이 분석은 모두 서버가 했습니다. 이번 2.0 업데이트에서는 기본 분석을 사용자의 폰 안으로 옮겼어요. 서버 GPU에서 돌던 AI를 폰에서 그대로 돌릴 수 있을까? 이 글은 그 답을 찾아간 기록입니다.

## 원래 구조: 모든 분석은 서버에서

바꾸기 전에는 이렇게 돌았습니다. 앱이 경기 원본을 서버에 올리면 서버가 영상을 저장하고 GPU로 분석한 뒤 결과를 앱에 돌려줬어요.

<figure class="dg" aria-label="바꾸기 전: 사용자 폰이 경기 원본을 서버에 다 올리면, 서버가 영상을 저장하고 풀어 AI 모델로 분석하고, 폰은 결과만 받았다">
<p class="dg-title">전에는 모든 분석을 서버에서 했습니다</p>
<p class="dg-sub">사용자 폰 → 서버 → 사용자 폰</p>
<div class="dg-node"><b>경기 영상</b><span>사용자 폰 · 폰에 찍은 원본</span></div>
<p class="dg-hop">원본을 다 올림 · 수 GB</p>
<div class="dg-flow">
<div class="dg-node is-base"><b>영상 저장</b><span>서버 저장 공간</span></div>
<div class="dg-step"></div>
<div class="dg-node is-base"><b>영상 풀기</b><span>서버에서</span></div>
<div class="dg-step"></div>
<div class="dg-node is-mark"><b>AI 모델</b><span>서버 GPU</span></div>
</div>
<p class="dg-hop">결과만 받음</p>
<div class="dg-node"><b>플레이 구간 · 하이라이트</b><span>사용자 폰 · 앱에서 보기</span></div>
</figure>

영상은 보통 1초에 30장쯤 되는 사진이 이어진 것입니다. 파일 안에는 압축돼 있어서 분석하려면 먼저 한 장씩 풀어야 해요(디코딩). 서버에서는 AI가 이 사진을 여러 장씩 묶어 보며 플레이 구간, 공 궤적, 누가 공을 쳤는지까지 한 번에 분석했습니다.

결과와 영상은 서버에 남고 앱은 결과를 받아 보여 주기만 했습니다.

## 왜 폰으로 옮겼나

이 구조에는 걸리는 점이 세 가지 있었습니다.

- **사용성**: 1시간 경기 원본은 수 GB입니다. 분석을 받으려면 이걸 먼저 다 올려야 했어요. 사용자에게는 올리지 않고 바로 쓰는 가벼운 버전이 필요했습니다.
- **GPU**: 분석할 때마다 서버 GPU를 확보해야 하는데 필요할 때 늘 바로 쓸 수 있는 게 아니었어요.
- **저장 공간**: 영상이 늘수록 서버에 쌓이는 저장 공간도 같이 늘어납니다. 그래서 결제 플랜의 가격을 가늠하기 어려웠어요.

그래서 사용자가 가장 필요로 하는 기능만 골라 가볍게 만들고 이걸 저렴한 플랜으로 내기로 했습니다. 가장 필요한 건 영상을 플레이 구간별로 나누는 것, 그리고 좋아요한 구간으로 공 궤적이 들어간 하이라이트를 만드는 것이었어요. 여러 실험을 거쳐 이 둘을 맡을 **플레이 구간 모델과 공 모델**을 폰에 올리기로 했습니다.

폰에서 분석하면 서버 GPU도, 서버 저장 공간도 쓰지 않아요. 영상이 폰 밖으로 나가지 않으니 개인정보 걱정도 줄어듭니다.

## 옮긴 과정

옮기는 일은 네 단계로 했습니다.

1. **모델 고르기**: 플레이 구간 모델과 공 모델만 옮기고 선수까지 보는 분석은 서버에 남겼습니다.
2. **폰 형식으로 바꾸기**: 서버 모델을 아이폰과 갤럭시가 각자 읽는 형식으로 바꿨어요.
3. **줄이기**: 모델 속 숫자를 짧게 적어 크기를 줄였습니다. 이걸 양자화라고 해요.
4. **폰에서 재고 맞추기**: 폰에서 끝까지 돌려 시간을 재고 서버와 답이 다른 곳을 찾아 고쳤습니다.

단계마다 기준은 하나였습니다. **같은 모델이면 서버와 같은 답을 내야 한다.** 그래서 무엇을 바꾸든 정답을 표시해 둔 시험 영상 13편을 돌려 서버와 세 가지를 숫자로 견줬어요.

- **정확도**: 같은 영상을 서버에서 돌렸을 때 맞힌 수를 100으로 놓고 폰 쪽이 얼마나 맞혔는지 견준 값입니다. 아래에서는 '서버 대비 정확도'라고 부를게요.
- **효율**: 모델 크기와 메모리
- **시간**: 영상 한 편을 끝내는 데 걸린 시간

따로 적지 않으면 아래 숫자는 모두 이 13편 기준입니다.

## 바뀐 구조: 기본 분석은 폰에서

2.0에서는 구조를 이렇게 바꿨습니다.

<figure class="dg" aria-label="바꾼 뒤: 사용자 폰 안에서 영상을 풀고 AI 모델(플레이 구간 · 공)로 분석해 플레이 구간 · 하이라이트를 보여 준다. 선수까지 보는 정밀 분석이 필요할 때만 영상을 서버로 올린다">
<p class="dg-title">이제 기본 분석은 폰 안에서 끝납니다</p>
<p class="dg-sub">사용자 폰 안에서 끝 · 서버는 원할 때만</p>
<div class="dg-flow">
<div class="dg-node"><b>경기 영상</b><span>폰에 찍은 원본</span></div>
<div class="dg-step"></div>
<div class="dg-node"><b>영상 풀기</b><span>폰에서</span></div>
<div class="dg-step"></div>
<div class="dg-node is-mark"><b>AI 모델</b><span>폰에서 · 플레이 구간 · 공</span></div>
</div>
<p class="dg-hop"></p>
<div class="dg-node"><b>플레이 구간 · 하이라이트</b><span>앱에서 보기</span></div>
<p class="dg-hop">원할 때만 영상을 올림</p>
<div class="dg-node is-base is-ghost"><b>정밀 분석</b><span>서버 · 선수까지 볼 때</span></div>
</figure>

영상은 폰 안에서 풀고 플레이 구간 모델이 영상 전체를 보며 플레이 구간을 찾아 나눕니다. 공 모델은 사용자가 좋아요를 누른 구간만 봐요. 공 궤적은 하이라이트로 만들 구간에만 필요하니까요.

선수까지 알아보는 분석은 서버에 남겨 '정밀 분석'으로 나눴습니다. 폰에서 하는 분석은 '일반 분석'이라 부르고 정밀 분석이 필요할 때만 영상을 서버로 올립니다.

모델 형식은 폰마다 그 폰의 표준 실행기에 맞췄습니다.

- **아이폰 · Core ML**: 애플 기기에서 모델을 돌리는 프레임워크입니다. 신경 엔진(NPU) · GPU · CPU에 나눠 맡기는데 앱이 신경 엔진을 쓰는 방법은 이것뿐이라 골랐어요.
- **갤럭시 · LiteRT**: 구글의 폰용 모델 실행기(옛 TensorFlow Lite)입니다. 안드로이드 폰 대부분에서 GPU를 쓸 수 있어 골랐어요.

## 양자화: 모델의 숫자를 짧게 적기

모델을 폰으로 옮긴다고 하면 보통 양자화부터 떠올립니다. 저도 거기서 시작했어요.

AI 모델은 결국 숫자 묶음입니다. 학습으로 정해진 숫자(가중치)가 수백만 개 들어 있고 그림이 들어오면 이 숫자들과 곱하고 더하기를 되풀이해 답을 내요. 학습할 때는 이 숫자를 하나에 32비트(4바이트)짜리 실수로 적습니다.

양자화는 이 숫자를 더 적은 비트로, 그만큼 덜 자세하게 적는 일이에요. 같은 숫자를 비트 수만 바꿔 적으면 이렇게 됩니다.

| 적는 방식 | 0.123456789를 적으면 | 숫자 하나 크기 |
| --- | --- | --- |
| 32비트 실수 (원래) | 0.12345679 | 4바이트 |
| 16비트 실수 | 0.12347 | 2바이트 |
| 8비트 정수 | 0.125 | 1바이트 |

8비트 정수는 값의 범위를 256칸으로 나눠 가장 가까운 칸으로 적습니다. 예를 들어 -1에서 1 사이를 256칸으로 나누면 한 칸이 약 0.008이라, 0.1234…는 0.125가 돼요.

숫자가 짧아지면 파일이 작아지고(16비트는 반, 8비트는 4분의 1) 메모리도 덜 씁니다. 폰의 AI 칩(NPU)은 짧은 숫자를 더 빨리 계산하기도 하고요. 대신 반올림한 만큼 답이 달라질 수 있어서 줄인 뒤에는 꼭 다시 재야 합니다.

8비트는 두 가지로 해 봤습니다. 학습된 숫자(가중치)만 8비트로 적는 것과, 계산 중간에 나오는 값(활성값)까지 8비트로 하는 것입니다. 활성값까지 줄이면 계산 전체를 정수로 할 수 있어 더 빨라질 수 있지만 오차가 생길 곳도 그만큼 많아져요.

**플레이 구간 모델은 8비트에도 거의 버텼습니다.**

| 플레이 구간 모델 | 크기 | 서버 대비 정확도 |
| --- | --- | --- |
| 32비트 (원래) | 17MB | 100% (기준) |
| 16비트 | 9～10MB | 100% |
| 8비트, 가중치만 | 약 5MB | 100.1% |
| 8비트, 활성값까지 | 5～6MB | 99.1～99.7% |

16비트는 서버와 결과가 똑같았고 가중치만 8비트로 한 것도 사실상 같았어요. 활성값까지 8비트로 하면 방식에 따라 99.1～99.7%로 조금 떨어졌습니다.

**공 모델은 8비트에서 무너졌습니다.**

<figure class="dg" aria-label="공 모델의 서버 대비 정확도: 16비트는 아이폰 · 갤럭시 모두 100%, 8비트는 가중치만 52.8%, 활성값까지 58.3%(아이폰) · 45.1%(갤럭시)">
<p class="dg-title">공 모델은 16비트만 서버와 같은 답을 냈습니다</p>
<p class="dg-sub">서버 대비 정확도: 서버 모델과 같은 자리에 공을 찍은 비율 · 경기 2편에서 공이 보이는 144장 · 맥 · 서버에서 잼</p>
<div class="dg-bars">
<div class="dg-bar is-mark" style="--v:100%"><b>16비트<small>Core ML (아이폰)</small></b><i></i><em>100%</em></div>
<div class="dg-bar is-mark" style="--v:100%"><b>16비트<small>LiteRT (갤럭시)</small></b><i></i><em>100%</em></div>
<div class="dg-bar" style="--v:52.8%"><b>8비트, 가중치만<small>Core ML (아이폰)</small></b><i></i><em>52.8%</em></div>
<div class="dg-bar" style="--v:58.3%"><b>8비트, 활성값까지<small>Core ML (아이폰)</small></b><i></i><em>58.3%</em></div>
<div class="dg-bar" style="--v:45.1%"><b>8비트, 활성값까지<small>LiteRT (갤럭시)</small></b><i></i><em>45.1%</em></div>
</div>
</figure>

왜 이렇게 다를까요? 플레이 구간 모델은 몇 가지 중 하나를 고르는 일(분류)이라 값이 조금 흔들려도 1등은 잘 바뀌지 않아요. 공 모델은 화면 위 몇 화소짜리 점을 찍는 일(위치 찾기)이라 값이 조금만 흔들려도 점이 옆으로 가거나 사라집니다.

**속도도 8비트 편이 아니었습니다.** 애플 신경 엔진(맥에서 잼)에서는 활성값까지 8비트로 해야 20%쯤 빨라졌고 가중치만 8비트로 한 건 그대로였어요. 하지만 갤럭시에서는 8비트 모델을 NPU에 넘기는 안드로이드 표준 방식(NNAPI)이 이 모델을 받지 않아 CPU에서 돌았고 16비트 GPU보다 두 배 느렸어요.

**결정: 두 모델 모두 16비트로 정했습니다.** 16비트만으로도 크기는 반으로 줄고 답은 서버와 같았어요. 플레이 구간 모델은 8비트로 더 줄여도 파일이 4～5MB 줄 뿐이고 뒤에서 보듯 분석 시간은 영상을 푸는 속도에 달려 있어 그대로였어요. 그러면서도 서버와 같은 답은 깨지니 16비트에서 멈췄습니다. 플레이 구간 모델 9～10MB, 공 모델 0.5MB입니다.

양자화는 이렇게 비교적 쉽게 정해졌습니다. 그런데 폰에서 끝까지 돌려 보니 시간과 정확도를 정한 건 다른 곳에 있었어요.

## 시간은 모델이 아니라 영상이 먹었습니다

16비트 모델을 갤럭시 GPU에 올리니 처음엔 생각보다 느렸습니다. 폰 GPU가 모델의 일부 연산을 받지 못해 그 부분이 CPU로 넘어갔거든요.

그래서 모델을 둘로 나눴습니다. GPU가 받는 앞부분은 GPU에서, 나머지는 CPU에서 돌려요. 모델을 한 번 돌리는 시간이 342ms에서 196ms로 줄었어요. 나눈 김에, 묶음이 겹쳐 같은 장면을 두 번씩 계산하던 부분도 없애 계산량을 거의 반으로 줄였습니다.

그런데 모델을 이만큼 줄여도 전체 시간은 그만큼 줄지 않았습니다. 재 보니 병목은 영상 쪽이었어요.

<figure class="dg" aria-label="분석하는 동안 바빴던 시간의 비율: 갤럭시 S23은 영상 풀기 · 줄이기 100%, 플레이 구간 모델 47%. 아이폰 방식(맥에서 잼)은 영상 풀기 · 줄이기 98%, 플레이 구간 모델 55%">
<p class="dg-title">영상 쪽은 쉬지 않았고, 모델은 절반쯤 쉬었습니다</p>
<p class="dg-sub">분석하는 동안 각 일이 바빴던 시간의 비율 · 갤럭시는 S23에서, 아이폰 방식은 맥에서 30분 영상으로 잼</p>
<div class="dg-bars">
<p>갤럭시 S23</p>
<div class="dg-bar is-mark" style="--v:100%"><b>영상 풀기 · 줄이기</b><i></i><em>100%</em></div>
<div class="dg-bar" style="--v:47%"><b>플레이 구간 모델</b><i></i><em>47%</em></div>
<p>아이폰 방식 · 맥에서 잼</p>
<div class="dg-bar is-mark" style="--v:98%"><b>영상 풀기 · 줄이기</b><i></i><em>98%</em></div>
<div class="dg-bar" style="--v:55%"><b>플레이 구간 모델</b><i></i><em>55%</em></div>
</div>
</figure>

- **갤럭시 S23**: 약 2시간 영상을 18분에 끝냈습니다. 영상을 푸는 속도가 곧 분석 속도였어요. 같은 구간에서 AI가 일한 시간은 절반이 안 됐습니다.
- **아이폰 방식(맥에서 잼)**: 30분 영상을 80초에 끝냈습니다. 영상을 풀고 줄이는 일이 80초 중 78초를 차지했고 모델 때문에 기다린 시간은 0초였어요.

**결정: 모델은 더 줄이지 않았습니다.** 계산을 반으로 줄인 가벼운 판을 다시 학습해 보기도 했지만 잘못 찾는 경우가 두 배로 늘었어요. 병목이 영상이라 얻을 것도 적었고요.

## 그림을 줄이는 방법이 정확도를 바꿨습니다

모델은 영상을 작게 줄인 그림을 봅니다. 서버는 줄일 칸 안의 화소를 모두 평균 내는 '넓이 평균'(area averaging)으로 줄여 모델에 넣어요. 그런데 폰 GPU에서 가장 빠른 줄이기(쌍선형 보간)는 칸마다 가까운 화소 몇 개만 집어 섞습니다.

이 빠른 줄이기로 바꾸자 서버 대비 정확도가 93.2%로 떨어졌습니다. 8비트로 잃은 0.3～0.9%p와는 비교가 안 되는 숫자예요.

<figure class="dg" aria-label="다섯 칸을 한 칸으로 줄일 때, 넓이 평균은 25칸을 다 더해 공이 옅게 남고, 가운데 가까운 4칸만 집으면 공이 사라진다">
<p class="dg-title">다섯 칸을 한 칸으로 줄일 때</p>
<p class="dg-sub">원본 25칸 중 색칠한 4칸이 공입니다</p>
<div class="dg-row dg-2">
<div class="dg-node dg-pic"><b>넓이 평균</b><span>25칸을 다 더해 나눔</span><svg viewBox="-4 -4 200 106" width="200" height="106" aria-hidden="true"><rect x="0" y="0" width="18" height="18" rx="2" fill="var(--text)" fill-opacity=".14"/><rect x="20" y="0" width="18" height="18" rx="2" fill="var(--text)" fill-opacity=".14"/><rect x="40" y="0" width="18" height="18" rx="2" fill="var(--text)" fill-opacity=".14"/><rect x="60" y="0" width="18" height="18" rx="2" fill="var(--accent)"/><rect x="80" y="0" width="18" height="18" rx="2" fill="var(--accent)"/><rect x="0" y="20" width="18" height="18" rx="2" fill="var(--text)" fill-opacity=".14"/><rect x="20" y="20" width="18" height="18" rx="2" fill="var(--text)" fill-opacity=".14"/><rect x="40" y="20" width="18" height="18" rx="2" fill="var(--text)" fill-opacity=".14"/><rect x="60" y="20" width="18" height="18" rx="2" fill="var(--accent)"/><rect x="80" y="20" width="18" height="18" rx="2" fill="var(--accent)"/><rect x="0" y="40" width="18" height="18" rx="2" fill="var(--text)" fill-opacity=".14"/><rect x="20" y="40" width="18" height="18" rx="2" fill="var(--text)" fill-opacity=".14"/><rect x="40" y="40" width="18" height="18" rx="2" fill="var(--text)" fill-opacity=".14"/><rect x="60" y="40" width="18" height="18" rx="2" fill="var(--text)" fill-opacity=".14"/><rect x="80" y="40" width="18" height="18" rx="2" fill="var(--text)" fill-opacity=".14"/><rect x="0" y="60" width="18" height="18" rx="2" fill="var(--text)" fill-opacity=".14"/><rect x="20" y="60" width="18" height="18" rx="2" fill="var(--text)" fill-opacity=".14"/><rect x="40" y="60" width="18" height="18" rx="2" fill="var(--text)" fill-opacity=".14"/><rect x="60" y="60" width="18" height="18" rx="2" fill="var(--text)" fill-opacity=".14"/><rect x="80" y="60" width="18" height="18" rx="2" fill="var(--text)" fill-opacity=".14"/><rect x="0" y="80" width="18" height="18" rx="2" fill="var(--text)" fill-opacity=".14"/><rect x="20" y="80" width="18" height="18" rx="2" fill="var(--text)" fill-opacity=".14"/><rect x="40" y="80" width="18" height="18" rx="2" fill="var(--text)" fill-opacity=".14"/><rect x="60" y="80" width="18" height="18" rx="2" fill="var(--text)" fill-opacity=".14"/><rect x="80" y="80" width="18" height="18" rx="2" fill="var(--text)" fill-opacity=".14"/><rect x="-3" y="-3" width="104" height="104" rx="4" fill="none" stroke="var(--text)" stroke-width="1.5"/><line x1="110" y1="49.0" x2="142" y2="49.0" stroke="var(--dg-edge)" stroke-width="1.4"/><path d="M135,44.0 L142,49.0 L135,54.0" fill="none" stroke="var(--dg-edge)" stroke-width="1.4"/><rect x="152" y="27.0" width="44" height="44" rx="4" fill="var(--text)" fill-opacity=".14"/><rect x="152" y="27.0" width="44" height="44" rx="4" fill="var(--accent)" fill-opacity=".35"/></svg><b>공이 옅게 남음</b><span>장마다 비슷하게 보입니다</span></div>
<div class="dg-node dg-pic"><b>몇 칸만 집기</b><span>가운데 가까운 4칸만 섞음</span><svg viewBox="-4 -4 200 106" width="200" height="106" aria-hidden="true"><rect x="0" y="0" width="18" height="18" rx="2" fill="var(--text)" fill-opacity=".14"/><rect x="20" y="0" width="18" height="18" rx="2" fill="var(--text)" fill-opacity=".14"/><rect x="40" y="0" width="18" height="18" rx="2" fill="var(--text)" fill-opacity=".14"/><rect x="60" y="0" width="18" height="18" rx="2" fill="var(--accent)"/><rect x="80" y="0" width="18" height="18" rx="2" fill="var(--accent)"/><rect x="0" y="20" width="18" height="18" rx="2" fill="var(--text)" fill-opacity=".14"/><rect x="20" y="20" width="18" height="18" rx="2" fill="var(--text)" fill-opacity=".14"/><rect x="40" y="20" width="18" height="18" rx="2" fill="var(--text)" fill-opacity=".14"/><rect x="60" y="20" width="18" height="18" rx="2" fill="var(--accent)"/><rect x="80" y="20" width="18" height="18" rx="2" fill="var(--accent)"/><rect x="0" y="40" width="18" height="18" rx="2" fill="var(--text)" fill-opacity=".14"/><rect x="20" y="40" width="18" height="18" rx="2" fill="var(--text)" fill-opacity=".14"/><rect x="40" y="40" width="18" height="18" rx="2" fill="var(--text)" fill-opacity=".14"/><rect x="60" y="40" width="18" height="18" rx="2" fill="var(--text)" fill-opacity=".14"/><rect x="80" y="40" width="18" height="18" rx="2" fill="var(--text)" fill-opacity=".14"/><rect x="0" y="60" width="18" height="18" rx="2" fill="var(--text)" fill-opacity=".14"/><rect x="20" y="60" width="18" height="18" rx="2" fill="var(--text)" fill-opacity=".14"/><rect x="40" y="60" width="18" height="18" rx="2" fill="var(--text)" fill-opacity=".14"/><rect x="60" y="60" width="18" height="18" rx="2" fill="var(--text)" fill-opacity=".14"/><rect x="80" y="60" width="18" height="18" rx="2" fill="var(--text)" fill-opacity=".14"/><rect x="0" y="80" width="18" height="18" rx="2" fill="var(--text)" fill-opacity=".14"/><rect x="20" y="80" width="18" height="18" rx="2" fill="var(--text)" fill-opacity=".14"/><rect x="40" y="80" width="18" height="18" rx="2" fill="var(--text)" fill-opacity=".14"/><rect x="60" y="80" width="18" height="18" rx="2" fill="var(--text)" fill-opacity=".14"/><rect x="80" y="80" width="18" height="18" rx="2" fill="var(--text)" fill-opacity=".14"/><rect x="37" y="37" width="44" height="44" rx="3" fill="none" stroke="var(--text)" stroke-width="1.5"/><line x1="110" y1="49.0" x2="142" y2="49.0" stroke="var(--dg-edge)" stroke-width="1.4"/><path d="M135,44.0 L142,49.0 L135,54.0" fill="none" stroke="var(--dg-edge)" stroke-width="1.4"/><rect x="152" y="27.0" width="44" height="44" rx="4" fill="var(--text)" fill-opacity=".14"/></svg><b>공이 사라짐</b><span>공이 집힌 칸에 걸린 장에만 보입니다</span></div>
</div>
</figure>

원본 다섯 칸을 한 칸으로 줄일 때, 넓이 평균은 25개 화소를 다 봅니다. 몇 개만 집는 방법은 나머지를 버려요. 몇 화소짜리 공이나 손끝이 버려진 쪽에 걸리면 그 장에서는 사라집니다. 장마다 보였다 안 보였다 하니 모델이 평소 보던 그림과 달라지는 거예요.

흥미로운 건 그림이 얼마나 다르냐가 기준이 아니었다는 점입니다. 같은 30분 영상에서 서버 그림과의 화소 값 차이는 아이폰 기본 줄이기가 더 컸는데, 서버 대비 정확도는 아이폰 쪽이 100%, 빠른 줄이기가 85%였어요. 가른 건 하나, **칸 안의 화소를 다 보고 줄이느냐**였습니다.

**결정: 줄이기는 칸 안을 다 보는 방식으로 맞췄습니다.** 갤럭시는 GPU에서 넓이 평균을 직접 계산하고 아이폰은 기본 줄이기를 쓰되 서버와 같은 결과가 나오는지 확인했어요(30분 영상에서 서버 대비 100%).

## 폰이라서 생긴 문제 셋

서버에서는 없던 문제가 폰에서 세 가지 나왔습니다.

- **메모리**: 시험판에서 갤럭시 분석이 매번 메모리 부족(OOM)으로 끝났어요. 모델에 넣는 약 100MB짜리 묶음을 앱 메모리(자바 힙)에 두 개씩 잡은 탓이었습니다. 이 버퍼를 힙 밖으로 옮기자 최고 사용량이 277MB에서 81MB로 내려갔어요.
- **첫 실행**: GPU는 모델을 처음 올릴 때 그 폰에 맞는 계산 방식을 고르는 준비를 합니다. 이 준비를 오래 하게 해 두었더니 화면이 최대 37초 끊겼어요. 준비를 짧게 하자 2초로 줄었습니다. 계산은 조금 느려졌지만 병목이 영상 쪽이라 분석 시간은 그대로였어요.
- **화면 끄기**: 갤럭시는 알림 막대에 '분석 중'을 띄우는 포그라운드 서비스로 돌려 화면을 꺼도 끝까지 갑니다. 아이폰은 앱이 뒤로 가면 GPU 계산이 막혀서 분석하는 동안은 화면이 꺼지지 않게 해 두고 앱을 연 채로 분석합니다.

## 결과: 서버 분석과 폰 분석

폰 분석은 영상을 올리지 않고 서버 GPU 없이 영상을 분석합니다. 서버 분석과 나란히 놓으면 이렇습니다.

|  | 서버 분석 | 폰 분석 |
| --- | --- | --- |
| 영상 올리기 | 원본을 다 올려야 함 | 올리지 않음 |
| 계산하는 곳 | 서버 GPU | 아이폰 신경 엔진, 갤럭시 GPU |
| 서버 대비 정확도 | 100% (기준) | 98.1% |
| 공 궤적 | 영상 전체 | 좋아요한 구간만 |
| 선수 분석 | 함 | 하지 않음 |
| 서버 비용 | GPU 시간과 저장 공간 | 없음 |
| 영상이 가는 곳 | 서버 | 폰 밖으로 나가지 않음 |

모델 하나하나는 서버와 같은 답을 내지만 분석 전체로 보면 폰은 서버 대비 98.1%입니다. 서버는 선수까지 함께 보고 판단해서 조금 더 많이 맞혀요. 대신 잘못 찾는 경우는 폰이 더 적었습니다.

분석 시간은 갤럭시 S23에서 30fps 1시간 영상이 약 10분입니다(화면을 끄면 13～16분).

## 마치며

가벼운 버전을 저렴한 플랜으로 내자고 시작한 일이었습니다. 양자화는 생각보다 간단히 끝났습니다. 오래 걸린 건 그다음, 영상을 풀고 줄이고 메모리에 올리는 일을 폰에 맞게 다시 짜는 일이었어요.

앞으로도 기준은 이 세 가지입니다.

- **같은 답부터 확인한다**: 무엇을 바꾸든 먼저 서버와 같은 답인지 잽니다. 빨라져도 답이 달라지면 쓰지 않습니다.
- **병목은 짐작하지 않고 잰다**: 줄일 곳은 재 보고 정합니다. 이번엔 모델이 아니라 영상이었어요.
- **모델이 보던 그림 그대로**: 숫자의 비트는 줄여도 됐지만 모델에 들어가는 그림은 바꾸면 안 됐습니다.

다음에는 폰이 찾은 플레이 구간만 서버로 보내, 올리는 양은 줄이고 정밀 분석은 그대로 받게 하려고 합니다.
