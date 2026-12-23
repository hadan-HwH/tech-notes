---
title: '빌링 시스템: 사업자 없이 결제 넣기'
description: '사업자등록이 없는 1인 개발자가 앱에 구독 결제를 넣은 과정이에요. 클라우드와 구독형 빌링 시스템의 구조부터 요금제와 가격을 정한 이유, 판매 대행사 두 곳을 거쳐 결제를 연동하고 검증한 이야기까지 정리했어요.'
date: 2026-12-26
cover: 'coin-cycle'
tags: ['위볼리', '기획', '백엔드', '결제', '요금제', '1인 개발']
---

사업자등록이 없는 1인 개발자도 앱에 구독 결제를 붙일 수 있을까요?

이번 하반기에는 회사에서 빌링 시스템을 혼자서 기획했습니다. 여러 클라우드의 복잡한 빌링 시스템을 비교하며 공부해야 했는데요. 결제 대행사의 결제 구조와 백오피스를 파악해서 회사 시스템에 적용하는 것이 목적이었습니다.

제가 만드는 배구 영상 분석 앱 위볼리에도 2.0에 맞춰 결제를 넣기로 했어요. 물론 회사만큼 복잡할 필요는 없어서, 구독형 하나로 단순하게 정했습니다.

그런데 결제를 직접 붙이려니 회사와 다른 조건이 하나 있었습니다. 저는 아직 사업자등록을 하지 않았어요.

풀어야 할 고민은 두 가지였어요. 하나는 무엇을 얼마에 팔지, 다른 하나는 사업자등록 없이 결제를 어떻게 받을지였습니다.

## 빌링 시스템의 구조: 클라우드와 위볼리

빌링 시스템은 결제 창만으로 끝나지 않아요. 얼마나 썼는지 재고, 요금을 계산해 청구하고, 돈이 들어왔는지 확인하는 일까지 포함합니다. 쓴 만큼 요금을 내는 클라우드의 빌링 시스템은 보통 이런 구조예요.

<figure class="dg dg-even" aria-label="클라우드 빌링 시스템의 구조. 클라우드 자원(GPU, 서버, 저장 공간)에서 나온 사용량이 사용량 수집, 집계, 요금 계산, 청구, 수납과 정산을 차례로 지난다. 백오피스는 요금 계산에 단가와 할인을, 청구에 조정을 넣고, 고객 콘솔은 집계된 사용량과 예상 요금, 청구서를 보여 준다. 미납이 생기면 이용 제어가 클라우드 자원을 정지하거나 다시 연다">
<p class="dg-title">클라우드 빌링은 쓴 만큼 재고 계산하는 단계가 핵심입니다</p>
<p class="dg-sub">클라우드 빌링 시스템의 구조</p>
<svg class="dg-svg" viewBox="0 0 624 282" aria-hidden="true"><rect x="0" y="1" width="237" height="54" rx="8"/><text x="118.5" y="23.5" class="is-name">고객 콘솔</text><text x="118.5" y="41.5">사용량, 예상 요금, 청구서</text><rect x="258" y="1" width="366" height="54" rx="8"/><text x="441" y="23.5" class="is-name">백오피스</text><text x="441" y="41.5">고객과 계약, 상품과 단가, 할인과 크레딧, 청구 조정과 환불</text><path d="M183 99L183 64"/><polygon points="183,57 187,64 179,64"/><text x="192" y="82" class="is-start">조회</text><path d="M312 55L312 90"/><polygon points="312,97 308,90 316,90"/><text x="321" y="82" class="is-start">단가, 할인</text><path d="M441 55L441 90"/><polygon points="441,97 437,90 445,90"/><text x="450" y="82" class="is-start">조정</text><rect x="0" y="99" width="108" height="84" rx="8" class="is-mark"/><text x="54" y="128.5" class="is-name">사용량 수집</text><text x="54" y="146.5" class="is-on">사용 시간, 용량,</text><text x="54" y="162.5" class="is-on">호출 수</text><rect x="129" y="99" width="108" height="84" rx="8" class="is-mark"/><text x="183" y="128.5" class="is-name">집계</text><text x="183" y="146.5" class="is-on">고객, 프로젝트별로</text><text x="183" y="162.5" class="is-on">기간마다 합산</text><rect x="258" y="99" width="108" height="84" rx="8" class="is-mark"/><text x="312" y="128.5" class="is-name">요금 계산</text><text x="312" y="146.5" class="is-on">사용량 × 단가,</text><text x="312" y="162.5" class="is-on">할인과 크레딧 적용</text><rect x="387" y="99" width="108" height="84" rx="8"/><text x="441" y="128.5" class="is-name">청구</text><text x="441" y="146.5">월 청구서,</text><text x="441" y="162.5">세금계산서</text><rect x="516" y="99" width="108" height="84" rx="8"/><text x="570" y="128.5" class="is-name">수납, 정산</text><text x="570" y="146.5">결제와 입금 확인,</text><text x="570" y="162.5">미납 관리</text><path d="M108 141L121 141"/><polygon points="128,141 121,145 121,137"/><path d="M237 141L250 141"/><polygon points="257,141 250,145 250,137"/><path d="M366 141L379 141"/><polygon points="386,141 379,145 379,137"/><path d="M495 141L508 141"/><polygon points="515,141 508,145 508,137"/><path d="M54 227L54 192"/><polygon points="54,185 58,192 50,192"/><text x="63" y="210" class="is-start">사용량</text><path d="M570 183L570 254L375 254"/><polygon points="368,254 375,250 375,258"/><text x="468" y="247">미납</text><path d="M258 254L117 254"/><polygon points="110,254 117,250 117,258"/><text x="183" y="247">정지, 재개</text><rect x="0" y="227" width="108" height="54" rx="8"/><text x="54" y="249.5" class="is-name">클라우드 자원</text><text x="54" y="267.5">GPU, 서버, 저장 공간</text><rect x="258" y="227" width="108" height="54" rx="8"/><text x="312" y="249.5" class="is-name">이용 제어</text><text x="312" y="267.5">한도, 미납 확인</text></svg>
<div class="dg-narrow">
<div class="dg-node"><b>클라우드 자원</b><span>GPU, 서버, 저장 공간</span></div>
<p class="dg-hop">사용량</p>
<div class="dg-node is-mark"><b>사용량 수집</b><span>사용 시간, 용량, 호출 수</span></div>
<p class="dg-hop"></p>
<div class="dg-node is-mark"><b>집계</b><span>고객, 프로젝트별로 기간마다 합산</span></div>
<p class="dg-hop"></p>
<div class="dg-node is-mark"><b>요금 계산</b><span>사용량 × 단가, 할인과 크레딧 적용</span></div>
<p class="dg-hop"></p>
<div class="dg-node"><b>청구</b><span>월 청구서, 세금계산서</span></div>
<p class="dg-hop"></p>
<div class="dg-node"><b>수납, 정산</b><span>결제와 입금 확인, 미납 관리</span></div>
<p class="dg-hop">미납</p>
<div class="dg-node"><b>이용 제어</b><span>한도, 미납 확인 → 자원 정지, 재개</span></div>
<div class="dg-row dg-gap">
<div class="dg-node is-base"><b>백오피스</b><span>고객과 계약, 상품과 단가, 할인과 크레딧, 청구 조정과 환불</span></div>
<div class="dg-node is-base"><b>고객 콘솔</b><span>사용량, 예상 요금, 청구서</span></div>
</div>
</div>
</figure>

회사에서는 이 흐름 전체를 기획했습니다. 단계마다 서로 맞물려 있어서 하나만 떼어 정할 수 없었어요. 예를 들어 늦게 들어온 사용량을 어느 달 청구서에 넣을지는 수집과 청구를 함께 봐야 정할 수 있습니다.

위볼리의 구조는 훨씬 단순해요. 매달 같은 금액을 내는 구독형이라 사용량을 재고 요금을 계산하는 단계가 거의 필요 없고, 청구와 결제는 대행사에 맡깁니다.

<figure class="dg dg-even" aria-label="구독형 위볼리의 구조. 플랜 화면에서 결제를 요청하면 결제 대행사가 정기 청구, 결제 창, 환불, 세금과 영수증, 정산을 맡는다. 대행사가 웹훅으로 결제 결과를 보내면 구독 장부에 유료 사용자 여부를 적고, 위볼리 앱은 장부에서 권한을 확인해 유료 기능을 연다. 사용량 수집은 무료 이용 시간만 확인하고, 집계와 요금 계산은 월 정액이라 필요 없다">
<p class="dg-title">위볼리는 금액이 정해져 있고, 청구와 결제는 대행사가 맡습니다</p>
<p class="dg-sub">구독형 위볼리의 구조</p>
<svg class="dg-svg" viewBox="0 0 624 282" aria-hidden="true"><rect x="0" y="1" width="237" height="54" rx="8"/><text x="118.5" y="23.5" class="is-name">플랜 화면</text><text x="118.5" y="41.5">플랜 선택, 구독 관리</text><rect x="258" y="1" width="366" height="54" rx="8"/><text x="441" y="23.5" class="is-name">백오피스</text><text x="441" y="41.5">플랜과 가격, 결제 관리</text><path d="M183 55L183 77L505.5 77L505.5 90"/><polygon points="505.5,97 501.5,90 509.5,90"/><text x="290" y="71">결제 요청</text><rect x="0" y="99" width="108" height="84" rx="8"/><text x="54" y="128.5" class="is-name">사용량 수집</text><text x="54" y="146.5">무료 이용 시간만</text><text x="54" y="162.5">확인</text><rect x="129" y="99" width="108" height="84" rx="8" class="is-ghost"/><text x="183" y="136.5">집계</text><text x="183" y="154.5">필요 없음</text><rect x="258" y="99" width="108" height="84" rx="8" class="is-ghost"/><text x="312" y="128.5">요금 계산</text><text x="312" y="146.5">월 정액이라</text><text x="312" y="162.5">필요 없음</text><rect x="387" y="99" width="237" height="84" rx="8" class="is-base"/><text x="505.5" y="128.5" class="is-name">결제 대행사</text><text x="505.5" y="146.5" class="is-on">정기 청구, 결제 창, 환불,</text><text x="505.5" y="162.5" class="is-on">세금과 영수증, 정산</text><path d="M54 227L54 192"/><polygon points="54,185 58,192 50,192"/><text x="63" y="210" class="is-start">이용 시간</text><path d="M570 183L570 254L375 254"/><polygon points="368,254 375,250 375,258"/><text x="468" y="247">웹훅(결제 결과)</text><path d="M258 254L117 254"/><polygon points="110,254 117,250 117,258"/><text x="183" y="247">권한 확인</text><rect x="0" y="227" width="108" height="54" rx="8"/><text x="54" y="249.5" class="is-name">위볼리 앱</text><text x="54" y="267.5">유료 기능 열기</text><rect x="258" y="227" width="108" height="54" rx="8" class="is-mark"/><text x="312" y="249.5" class="is-name">구독 장부</text><text x="312" y="267.5" class="is-on">유료 사용자 여부</text></svg>
<div class="dg-narrow">
<div class="dg-node"><b>플랜 화면</b><span>플랜 선택, 구독 관리</span></div>
<p class="dg-hop">결제 요청</p>
<div class="dg-node is-base"><b>결제 대행사</b><span>정기 청구, 결제 창, 환불, 세금과 영수증, 정산</span></div>
<p class="dg-hop">웹훅(결제 결과)</p>
<div class="dg-node is-mark"><b>구독 장부</b><span>유료 사용자 여부</span></div>
<p class="dg-hop">권한 확인</p>
<div class="dg-node"><b>위볼리 앱</b><span>유료 기능 열기</span></div>
<p class="dg-hop">이용 시간</p>
<div class="dg-node"><b>사용량 수집</b><span>무료 이용 시간만 확인</span></div>
<div class="dg-row dg-gap">
<div class="dg-node is-ghost"><b>집계, 요금 계산</b><span>월 정액이라 필요 없음</span></div>
<div class="dg-node is-base"><b>백오피스</b><span>플랜과 가격, 결제 관리</span></div>
</div>
</div>
</figure>

대행사가 결제 결과를 서버로 알려 주면(웹훅) 위볼리는 구독 상태를 기록하는 데이터베이스인 구독 장부에 적어 둬요. 앱은 그 장부를 보고 유료 기능을 엽니다. 결국 위볼리가 직접 만드는 부분은 플랜과 구독 장부, 앱의 권한이에요.

## 처음 만든 요금제: 분석 시간을 팔다

처음 만든 요금제는 개인 플랜 하나와 클럽 플랜 세 단계였어요.

<figure class="shot">
<div class="shot-pair">
<div class="shot-pic">

![출시 전에 만들어 본 첫 요금제 화면. 개인, 라이트, 클럽, 클럽 플러스 네 가지 플랜과 크레딧](./wevolley-billing/plan-old.png)

<div class="shot-pins" aria-hidden="true"><i style="--y:42%">1</i><i style="--y:66.8%">2</i><i style="--y:74.1%">3</i></div>
</div>
<ol class="shot-notes">
<li style="--a:23.2%;--b:60.7%"><b>플랜 네 가지</b><span>개인 하나, 클럽 세 단계</span></li>
<li style="--a:63.5%;--b:70.1%"><b>분석 시간은 크레딧으로</b><span>영상 길이만큼 차감, 저장 공간도 따로</span></li>
<li style="--a:70.9%;--b:77.3%"><b>클럽 운영 기능도 유료</b><span>회비, 회칙, 그룹</span></li>
</ol>
</div>
<figcaption>출시 전에 만들어 본 첫 요금제 화면. 실제로 판매한 적은 없습니다.</figcaption>
</figure>

위볼리는 경기 영상을 플레이 구간(서브부터 득점까지)별로 나눠 줘요. 처음에는 이 분석을 모두 서버에서 했고, 영상이 길수록 서버 비용도 늘어났습니다. 그래서 플랜마다 매달 쓸 수 있는 분석 시간을 크레딧으로 제공하기로 했어요. 회비 요청이나 회칙 같은 클럽 운영 기능도 유료 플랜에 넣었습니다.

비용으로 따지면 맞는 요금표였지만 사용자에게는 어려웠어요. '매달 166,600 크레딧'으로 경기 영상을 몇 편이나 분석할 수 있는지 바로 알 수 없고, 숫자가 금액처럼 보여 더 헷갈렸습니다.

## 지금 요금제: 무료, Pro, Max

그래서 크레딧을 없애고, 서버 비용이 드는 기능과 들지 않는 기능으로 나눠 요금제를 다시 짰습니다.

<figure class="shot">
<div class="shot-pair">
<div class="shot-pic">

![지금의 위볼리 플랜 페이지. 무료, Pro, Max 세 칸에서 기능을 한 줄씩 비교하는 표](./wevolley-billing/plan-now.png)

<div class="shot-pins" aria-hidden="true"><i style="--y:28.1%">1</i><i style="--y:45.6%">2</i><i style="--y:64.7%">3</i><i style="--y:81.4%">4</i></div>
</div>
<ol class="shot-notes">
<li style="--a:20.3%;--b:35.9%"><b>폰에서 분석</b><span>서버 비용이 들지 않아 무료에도 제공</span><span>무료와 Pro의 차이는 이용 시간 하나</span></li>
<li style="--a:37.9%;--b:53.3%"><b>클라우드 분석</b><span>영상마다 서버 비용이 들어 Max에만</span></li>
<li style="--a:55.2%;--b:74.1%"><b>훈련, 클럽 운영</b><span>모든 플랜에서 무료</span></li>
<li style="--a:75%;--b:87.8%"><b>올리기, 저장, 공유</b><span>저장과 전송 비용이 들어 Max에만</span></li>
</ol>
</div>
<figcaption>지금의 플랜 페이지</figcaption>
</figure>

가장 크게 바뀐 것은 플레이 구간을 나누는 '랠리 자르기'예요. 이 분석을 [폰으로 옮기면서](/posts/wevolley-on-device-ai/) 서버 비용이 들지 않게 됐습니다. 덕분에 무료로도 월 120분까지 써 볼 수 있고, Pro는 시간 제한이 없습니다. 두 플랜의 차이는 이것 하나라서, 충분히 써 본 뒤 더 필요해지면 Pro로 바꾸면 돼요.

공을 친 순간이나 영상 속 내 모습을 찾는 분석, 영상 저장과 공유에는 여전히 서버 비용이 들어요. 이 기능들은 Max에 모았습니다. Max는 클럽이나 기관과 계약하는 플랜이라 결제 버튼 대신 문의하기를 뒀어요.

클럽 운영 기능은 모두 무료로 바꿨습니다. 일정이나 회비 관리는 많은 클럽이 쓸수록 좋고, 돈은 영상 분석에서 받는 게 맞다고 봤어요.

## Pro를 14,900원으로 정하기까지

Pro는 처음 요금제의 개인 플랜(정가 29,000원)에서 시작했고, 가격이 여러 번 바뀌었어요.

<figure class="dg dg-even" aria-label="개인 플랜의 가격과 분석 시간이 바뀐 과정. 서버에서 분석할 때는 시간을 늘릴수록 비용도 늘어났다. 처음에는 29,000원에 크레딧으로 제공했고 처음 결제하기엔 부담이었다. 다음은 14,900원에 월 2시간으로 한 달 쓰기엔 부족했다. 다음은 19,900원에 월 4시간으로 시간을 늘리니 가격도 올랐다. 폰에서 분석하면서 14,900원에 무제한이 됐고, 이것이 지금의 Pro다">
<p class="dg-title">개인 플랜의 가격과 분석 시간이 바뀐 과정</p>
<p class="dg-sub">서버에서 분석하던 때와 폰에서 분석하는 지금</p>
<div class="dg-flow dg-flow-2 dg-wide">
<div class="dg-node is-base"><b>서버에서 분석</b><span>시간을 늘릴수록 비용도 늘어남</span>
<div class="dg-row dg-3 dg-seq dg-in">
<div class="dg-node dg-center"><b>29,000원</b><span>크레딧으로 제공</span><small>처음 결제하기엔 부담</small></div>
<div class="dg-node dg-center"><b>14,900원</b><span>월 2시간</span><small>한 달 쓰기엔 부족</small></div>
<div class="dg-node dg-center"><b>19,900원</b><span>월 4시간</span><small>시간을 늘리니 가격도 오름</small></div>
</div>
</div>
<div class="dg-step"></div>
<div class="dg-node is-mark"><b>폰에서 분석</b><span>서버 비용이 들지 않음</span>
<div class="dg-row dg-in">
<div class="dg-node dg-center"><b>14,900원</b><span>무제한</span><small>지금의 Pro</small></div>
</div>
</div>
</div>
</figure>

가격에는 조건이 두 가지 있었습니다. 서버비와 제 인건비가 구독료에서 나와야 하고, 처음 써 보는 사람도 부담 없이 결제할 수 있어야 했어요. 14,900원은 두 번째 조건에 맞춘 금액입니다.

그런데 영상을 서버에서 분석하던 때에는 두 조건이 부딪쳤어요. 가격을 낮추면 쓸 수 있는 시간이 모자랐고, 시간을 늘리면 가격이 올라갔습니다. 랠리 자르기를 폰으로 옮긴 뒤에야 14,900원으로 되돌리면서 시간 제한도 없앨 수 있었어요.

## 결제로 이어지는 길

요금제를 만든 뒤에는 무료 사용자에게 유료 플랜을 언제 보여 줄지 정해야 했어요.

<figure class="shot">
<ol class="shot-rows">
<li><div><b>홈 화면의 플랜 버튼</b><span>지금 플랜을 표시하고 누르면 플랜 화면으로</span></div>

![홈 화면 위쪽. 지금 플랜을 나타내는 Free 버튼이 있다](./wevolley-billing/entry-home.png)

</li>
<li><div><b>설정의 플랜 카드</b><span>이번 달에 남은 무료 시간을 표시</span></div>

![설정의 플랜 카드. 랠리 자르기 85분 남음과 Pro 버튼이 있다](./wevolley-billing/entry-settings.png)

</li>
<li><div><b>무료 시간 안내 창</b><span>무료 시간을 다 쓴 뒤 새로 분석하려 할 때만</span></div>

![이번 달 120분을 다 썼어요라고 알리는 안내 창. Pro 플랜 버튼이 있다](./wevolley-billing/entry-limit.png)

</li>
</ol>
<figcaption>플랜 화면으로 가는 버튼 세 곳</figcaption>
</figure>

홈과 설정에는 작은 버튼만 두고, 결제를 권하는 창은 무료 시간을 다 쓴 뒤 새 영상을 분석하려 할 때만 띄워요. 정말 필요해진 순간에만 권하고 싶었습니다.

사용량은 '85분 남음'처럼 남은 시간으로 보여 줍니다. '35분 썼어요'라고 적으면 쓸 때마다 거부감이 들 것 같았거든요. 시간이 조금만 남아 있어도 영상 한 편은 끝까지 분석해 줘요.

## 사업자 없이 결제 받는 방법

무엇을 팔지 정했으니 이제 결제를 받을 방법을 찾아야 했어요. 앱에 결제를 붙이는 방법은 보통 세 가지입니다.

<figure class="dg dg-even" aria-label="세 가지 결제 방법. 스토어 인앱 결제는 애플이 한국 개발자에게 사업자등록번호를 요구해 아이폰에서 불가. 국내 결제 대행사(PG)는 가맹 계약에 대부분 사업자등록증이 필요해 대부분 불가. 해외 판매 대행사는 대행사가 판매자라 개인도 가입할 수 있어 가능. 판매 대행 구조에서는 사용자가 웹에서 구독료를 내면 법적인 판매자인 대행사가 결제, 세금, 영수증, 환불을 맡고 수수료를 뺀 금액을 개발자 개인에게 정산한다">
<p class="dg-title">사업자등록 없이 고른 방법은 해외 판매 대행입니다</p>
<p class="dg-sub">세 가지 결제 방법과 판매 대행 구조</p>
<div class="dg-row dg-3">
<div class="dg-node dg-center"><b>스토어 인앱 결제</b><span>애플이 한국 개발자에게 사업자등록번호 요구</span><strong class="is-no">아이폰 불가</strong></div>
<div class="dg-node dg-center"><b>국내 결제 대행사(PG)</b><span>가맹 계약에 대부분 사업자등록증 필요</span><strong class="is-no">대부분 불가</strong></div>
<div class="dg-node is-mark dg-center"><b>해외 판매 대행사</b><span>대행사가 판매자라 개인도 가입 가능</span><strong class="is-yes">가능</strong></div>
</div>
<p class="dg-hop is-last-third"></p>
<div class="dg-node is-ghost"><span>판매 대행(Merchant of Record) 구조</span>
<div class="dg-flow dg-in">
<div class="dg-node dg-center dg-mid"><b>사용자</b><span>웹에서 구독 결제</span></div>
<div class="dg-step">구독료</div>
<div class="dg-node is-mark dg-center dg-mid"><b>판매 대행사</b><span>법적인 판매자</span><span>결제, 세금, 영수증, 환불</span></div>
<div class="dg-step">정산</div>
<div class="dg-node dg-center dg-mid"><b>개발자(개인)</b><span>수수료를 뺀 금액</span></div>
</div>
</div>
</figure>

인앱 결제는 애플이 한국 개발자에게 사업자등록번호를 요구해서 아이폰에서 막히고, 국내 결제 대행사(PG)는 대부분 사업자등록증이 있어야 계약할 수 있어요. 그래서 해외 판매 대행사(Merchant of Record)를 골랐습니다. 대행사가 법적인 판매자가 되어 결제와 세금, 환불을 맡고 수수료를 뺀 금액을 정산해 주는 방식이라, 개인도 가입할 수 있어요. 대신 결제는 앱이 아닌 웹에서 이뤄집니다.

대행사를 고를 때는 한국에 사는 개인이 가입할 수 있는지, 원화로 구독을 받을 수 있는지, 카카오페이와 네이버페이를 지원하는지, 수수료가 과하지 않은지를 봤어요. 조건에 맞는 곳은 많지 않았고, 실제로 연동까지 해 본 곳은 Paddle과 Polar입니다. 지금 기준으로 비교하면 이래요.

<div class="tb-label">

| 기준 | Paddle | Polar |
| --- | --- | --- |
| 개인 가입, 원화 구독 | 가능 | 가능 |
| 국내 결제 수단 | 카카오페이, 네이버페이, 국내 카드 | 카카오페이, 네이버페이, 국내 카드(처음 조사 때는 찾지 못함) |
| 수수료 | 결제액의 5% + 50센트 | 5% + 50센트, 미국 외 카드는 1.5% 추가 |
| 심사 | 사이트와 업종 심사 | 본인 확인 뒤 자동 심사 |

</div>

처음에는 이 조건에 가장 잘 맞는 Paddle을 골랐습니다.

## 첫 번째 시도: 심사에서 막히다

Paddle로 결제 창과 구독 관리, 웹훅까지 연동했어요. 실제 돈이 오가지 않는 시험 환경인 샌드박스에서 검증도 마쳤습니다. 그런데 심사에서 막혔어요.

<figure class="dg dg-even" aria-label="첫 번째 대행사에서 지나온 단계. 가입 신청, 연동 개발, 샌드박스 검증까지 개발과 검증을 끝냈다. 이어진 사이트 심사에서 업종이 반려됐고, 사이트를 수정하고 이의 제기를 했지만 재심사 결과도 그대로여서 심사에서 멈췄다">
<p class="dg-title">연동과 검증을 끝낸 뒤 심사에서 멈췄습니다</p>
<p class="dg-sub">첫 번째 대행사에서 지나온 단계</p>
<p class="dg-sub dg-lab">개발과 검증 완료</p>
<div class="dg-row dg-3 dg-seq">
<div class="dg-node dg-center dg-mid"><b>가입 신청</b></div>
<div class="dg-node dg-center dg-mid"><b>연동 개발</b></div>
<div class="dg-node dg-center dg-mid"><b>샌드박스 검증</b></div>
</div>
<p class="dg-hop"></p>
<p class="dg-sub dg-lab is-no">심사에서 멈춤</p>
<div class="dg-row dg-3 dg-seq">
<div class="dg-node is-stop dg-center"><b>사이트 심사</b><strong class="is-no">업종 반려</strong></div>
<div class="dg-node dg-center"><b>사이트 수정</b><span>이의 제기</span></div>
<div class="dg-node is-stop dg-center"><b>재심사</b><strong class="is-no">결과 그대로</strong></div>
</div>
</figure>

판매 대행사는 자기 이름으로 대신 팔아 주는 만큼, 무엇을 파는 서비스인지 꼼꼼하게 심사해요. 위볼리는 커뮤니티 서비스로 분류됐는데, 커뮤니티는 Paddle이 받지 않는 업종이었습니다. 배구 클럽 정보 앱으로 시작한 터라 사이트 소개와 약관에 커뮤니티라는 말이 남아 있었고, 영상 분석을 판다는 설명은 부족했어요.

소개와 약관을 영상 분석 중심으로 고쳐 이의 제기를 했지만 결과는 그대로였습니다. 그 뒤에 다시 보낸 이의 제기에는 답도 오지 않았어요.

## 두 번째 시도: 대행사를 옮기다

답을 기다리며 다시 조사해 보니, Polar도 원화 구독과 카카오페이, 네이버페이를 지원하고 있었어요. 더 기다리지 않고 옮기기로 했습니다.

옮기는 작업은 크지 않았어요. 앞의 구조처럼 누가 유료 사용자인지는 위볼리의 구독 장부에서 정하고, 대행사는 결제 결과만 알려 주도록 처음부터 역할을 나눠 두었거든요.

<figure class="dg dg-even" aria-label="대행사를 옮기며 그대로 둔 곳과 다시 만든 곳. 그대로 둔 곳은 화면(플랜, 구독 관리)과 구독 장부(유료 사용자 여부를 기록)다. 다시 만든 곳은 셋이다. 결제 창 만들기, 웹훅을 받아 장부에 기록, 해지와 결제 수단 변경 요청. 이 세 곳이 판매 대행사(결제 창, 구독, 정산)와 통신한다">
<p class="dg-title">대행사를 옮기며 다시 만든 곳은 세 곳입니다</p>
<p class="dg-sub">그대로 둔 곳과 다시 만든 곳</p>
<svg class="dg-svg" viewBox="0 0 624 204" aria-hidden="true"><rect x="1" y="1" width="204" height="202" rx="8" class="is-ghost"/><text x="14" y="22" class="is-start">그대로 둔 곳</text><rect x="225" y="1" width="212" height="202" rx="8" class="is-zone"/><text x="238" y="22" class="is-start">다시 만든 곳</text><rect x="13" y="34" width="180" height="54" rx="8"/><text x="103" y="56.5" class="is-name">화면</text><text x="103" y="74.5">플랜, 구독 관리</text><rect x="13" y="136" width="180" height="54" rx="8"/><text x="103" y="158.5" class="is-name">구독 장부</text><text x="103" y="176.5">유료 사용자 여부를 기록</text><path d="M103 136L103 97"/><polygon points="103,90 107,97 99,97"/><text x="112" y="117" class="is-start">조회</text><rect x="237" y="34" width="188" height="44" rx="8" class="is-mark"/><text x="331" y="60" class="is-on">결제 창 만들기</text><rect x="237" y="90" width="188" height="44" rx="8" class="is-mark"/><text x="331" y="116" class="is-on">웹훅을 받아 장부에 기록</text><rect x="237" y="146" width="188" height="44" rx="8" class="is-mark"/><text x="331" y="172" class="is-on">해지, 결제 수단 변경 요청</text><path d="M193 56L228 56"/><polygon points="235,56 228,60 228,52"/><path d="M237 112L215 112L215 163L202 163"/><polygon points="195,163 202,159 202,167"/><rect x="472" y="34" width="151" height="156" rx="8" class="is-base"/><text x="547.5" y="107.5" class="is-name">판매 대행사</text><text x="547.5" y="125.5" class="is-on">결제 창, 구독, 정산</text><path d="M425 56L463 56"/><polygon points="470,56 463,60 463,52"/><path d="M472 112L434 112"/><polygon points="427,112 434,108 434,116"/><path d="M425 168L463 168"/><polygon points="470,168 463,172 463,164"/></svg>
<div class="dg-narrow">
<div class="dg-node is-ghost"><span>그대로 둔 곳</span>
<div class="dg-row dg-in">
<div class="dg-node"><b>화면</b><span>플랜, 구독 관리</span></div>
<div class="dg-node"><b>구독 장부</b><span>유료 사용자 여부를 기록</span></div>
</div>
</div>
<p class="dg-hop is-both"></p>
<div class="dg-node is-zone"><span>다시 만든 곳</span>
<div class="dg-row dg-in">
<div class="dg-node is-mark"><span>결제 창 만들기</span></div>
<div class="dg-node is-mark"><span>웹훅을 받아 장부에 기록</span></div>
<div class="dg-node is-mark"><span>해지, 결제 수단 변경 요청</span></div>
</div>
</div>
<p class="dg-hop is-both"></p>
<div class="dg-node is-base"><b>판매 대행사</b><span>결제 창, 구독, 정산</span></div>
</div>
</figure>

이번에는 심사도 금방 끝났습니다. 무엇을 파는지 사이트에 분명히 적어 둔 덕분인지, 본인 확인을 마치고 신청하자 몇 분 만에 승인됐어요.

## 결제 흐름

웹의 플랜 화면에서 Pro 시작 버튼을 누르면 대행사의 결제 창이 열려요. 결제를 마치면 위볼리로 돌아오고, 앱에도 Pro가 적용됩니다.

<figure class="shot">
<ol class="shot-grid">
<li><div><b>결제 창</b><span>판매 대행사</span></div>

![판매 대행사의 결제 창. 월 14,900원, 국내 카드와 카카오페이, 네이버페이를 고를 수 있다](./wevolley-billing/pay-1-checkout.png)

</li>
<li><div><b>간편결제 승인</b><span>시험용 화면</span></div>

![카카오페이 시험 결제 화면. 승인과 실패 버튼이 있다](./wevolley-billing/pay-2-approve.png)

</li>
<li><div><b>결제 처리</b><span>판매 대행사</span></div>

![주문을 처리하는 중이라고 알리는 판매 대행사 화면](./wevolley-billing/pay-3-processing.png)

</li>
<li><div><b>결제 확인</b><span>위볼리</span></div>

![결제를 확인하고 있어요라고 알리는 위볼리 화면](./wevolley-billing/pay-4-confirming.png)

</li>
<li><div><b>구독 화면</b><span>위볼리</span></div>

![위볼리 구독 화면. Pro, 월 14,900원, 랠리 자르기 무제한, 해지 버튼](./wevolley-billing/pay-5-subscription.png)

</li>
<li><div><b>앱에 적용</b><span>위볼리</span></div>

![위볼리 앱 설정 화면. Pro 플랜과 랠리 자르기 무제한이 적용됐다](./wevolley-billing/pay-6-applied.png)

</li>
</ol>
<figcaption>결제하면서 지나는 여섯 화면. 시험 환경에서 찍었습니다.</figcaption>
</figure>

이때 브라우저와 위볼리 서버, 판매 대행사는 이런 순서로 통신합니다.

<figure class="dg dg-even" aria-label="결제할 때 통신하는 순서. 1, 사용자 브라우저에서 위볼리 서버로 Pro 시작 버튼을 누름. 2, 위볼리 서버에서 판매 대행사로 결제 창 만들기 요청. 3, 판매 대행사에서 위볼리 서버로 결제 창 주소. 4, 위볼리 서버에서 사용자 브라우저로 결제 창으로 이동. 5, 사용자 브라우저에서 판매 대행사로 결제: 카카오페이, 네이버페이, 카드. 6, 판매 대행사에서 위볼리 서버로 웹훅: 서명 확인 뒤 장부에 기록. 7, 판매 대행사에서 사용자 브라우저로 위볼리 구독 화면으로 이동. 8, 사용자 브라우저에서 위볼리 서버로 구독 장부 확인(2초마다). 9, 위볼리 서버에서 사용자 브라우저로 Pro 적용">
<p class="dg-title">유료 플랜은 웹훅의 서명을 확인한 뒤에 켜집니다</p>
<p class="dg-sub">브라우저, 위볼리 서버, 판매 대행사가 주고받는 순서</p>
<div class="dg-lane-top"><div class="dg-node dg-center"><b>사용자 브라우저</b></div><div class="dg-node dg-center is-mark"><b>위볼리 서버</b></div><div class="dg-node dg-center"><b>판매 대행사</b></div></div>
<ol class="dg-lanes">
<li class="to-right" style="--l:1;--r:2"><span>Pro 시작 버튼을 누름</span></li>
<li class="to-right" style="--l:2;--r:3"><span>결제 창 만들기 요청</span></li>
<li class="to-left" style="--l:2;--r:3"><span>결제 창 주소</span></li>
<li class="to-left" style="--l:1;--r:2"><span>결제 창으로 이동</span></li>
<li class="to-right is-long" style="--l:1;--r:3"><span>결제: 카카오페이, 네이버페이, 카드</span></li>
<li class="to-left is-mark" style="--l:2;--r:3"><span>웹훅: 서명 확인 뒤 장부에 기록</span></li>
<li class="to-left is-long" style="--l:1;--r:3"><span>위볼리 구독 화면으로 이동</span></li>
<li class="to-right" style="--l:1;--r:2"><span>구독 장부 확인(2초마다)</span></li>
<li class="to-left" style="--l:1;--r:2"><span>Pro 적용</span></li>
</ol>
</figure>

가장 신경 쓴 것은 유료 플랜을 켜는 시점이에요. 결제 후 돌아오는 주소는 누구나 직접 열 수 있어서, 사용자가 돌아왔다고 바로 켜면 안 됩니다. 그래서 대행사가 보낸 웹훅이 맞는지 서명으로 확인한 뒤에만 켜요. 같은 웹훅이 두 번 올 수도 있어서 알림 번호를 적어 두고 한 번만 처리합니다(멱등성). 사용자가 웹훅보다 먼저 돌아오면 '결제를 확인하고 있어요' 화면에서 잠시 기다립니다.

## 샌드박스에서 끝까지 돌려 보기

구독은 결제한 뒤에도 해지하거나, 해지를 되돌리거나, 환불하는 일이 생겨요. 첫 결제만 확인해서는 부족합니다.

<figure class="dg dg-even" aria-label="구독 상태의 변화. 첫 결제에서 웹훅이 도착하면 구독 중이 되고, 해지하면 해지 예약, 기간이 끝나면 종료된다. 해지 예약에서 되돌리면 구독 중으로 돌아간다. 구독 중에 전액 환불하거나 즉시 종료하면 바로 종료된다. 종료된 뒤 재가입하면 첫 결제부터 다시 시작한다">
<p class="dg-title">구독의 시작부터 종료까지 돌려 봤습니다</p>
<p class="dg-sub">샌드박스에서 돌려 본 구독 상태의 변화</p>
<svg class="dg-svg" viewBox="0 0 624 166" aria-hidden="true"><rect x="0" y="40" width="104" height="40" rx="8"/><text x="52" y="64.5" class="is-name">첫 결제</text><rect x="173" y="40" width="104" height="40" rx="8" class="is-mark"/><text x="225" y="64.5" class="is-name">구독 중</text><rect x="346" y="40" width="104" height="40" rx="8"/><text x="398" y="64.5" class="is-name">해지 예약</text><rect x="520" y="40" width="104" height="40" rx="8"/><text x="572" y="64.5" class="is-name">종료</text><path d="M104 60L164 60"/><polygon points="171,60 164,64 164,56"/><text x="138" y="53">웹훅 도착</text><path d="M277 60L337 60"/><polygon points="344,60 337,64 337,56"/><text x="311" y="53">해지</text><path d="M450 60L511 60"/><polygon points="518,60 511,64 511,56"/><text x="485" y="53">기간 끝</text><path d="M398 40L398 16L225 16L225 31"/><polygon points="225,38 221,31 229,31"/><text x="311.5" y="10">되돌리기</text><path d="M225 80L225 118L552 118L552 89"/><polygon points="552,82 556,89 548,89"/><text x="388.5" y="111">전액 환불, 즉시 종료</text><path d="M594 80L594 156L52 156L52 89"/><polygon points="52,82 56,89 48,89"/><text x="323" y="149">재가입</text></svg>
<div class="dg-narrow">
<div class="dg-node dg-center"><b>첫 결제</b></div>
<p class="dg-hop">웹훅 도착</p>
<div class="dg-node is-mark dg-center"><b>구독 중</b></div>
<p class="dg-hop">해지</p>
<div class="dg-node dg-center"><b>해지 예약</b></div>
<p class="dg-hop">기간 끝</p>
<div class="dg-node dg-center"><b>종료</b></div>
<p class="dg-sub dg-foot">되돌리기 · 해지 예약 → 구독 중<br>전액 환불, 즉시 종료 · 구독 중 → 종료<br>재가입 · 종료 → 첫 결제</p>
</div>
</figure>

문서만 읽었다면 몰랐을 문제도 샌드박스에서 찾았어요.

<div class="tb-label">

| 돌려 본 것 | 찾은 문제 | 고친 방법 |
| --- | --- | --- |
| 요금제 변경(Paddle) | 문서 설명만 보고 고른 청구 방식으로는 다음 달 요금이 두 번 청구됨 | 다음 결제 예정액을 조회해 보고 다시 고름 |
| 첫 결제(Polar) | 구독 웹훅이 결제 웹훅보다 먼저 와서 화면에 금액이 빠짐 | 웹훅 순서와 상관없이 같은 화면이 나오게 수정 |
| 전액 환불(Polar) | 환불 금액이 세금을 뺀 값으로 와서 전액 환불로 인식하지 못함 | 세금을 더해 비교 |

</div>

## 다듬고 싶었던 화면, 지켜야 했던 규정

연동을 마친 뒤에는 결제 창도 위볼리 디자인으로 만들고, 앱에서 버튼 하나로 결제까지 이어지게 하고 싶었습니다. 결제 직전에는 조금만 어색해도 망설이게 되니까요.

하지만 규정이 까다로워서 둘 다 뜻대로 할 수 없었어요. 스토어는 앱 안에 외부 결제 링크를 마음대로 두지 못하게 하고, 대행사는 결제 창을 바꾸지 말고 그대로 쓰라고 합니다.

<figure class="dg dg-even" aria-label="원했던 흐름과 규정에 맞춘 흐름. 원했던 흐름은 앱의 결제 버튼, 위볼리 디자인의 결제 창, 결제 완료. 맞춘 흐름은 앱의 안내 문구(허용된 문구만), 웹 플랜 화면(같은 계정), 대행사 결제 창(제공되는 그대로), 위볼리로 복귀(앱에 바로 적용)">
<p class="dg-title">규정에 맞춰 결제를 웹으로 옮겼습니다</p>
<p class="dg-sub">원했던 흐름과 규정에 맞춘 흐름</p>
<p class="dg-sub dg-lab">원했던 흐름</p>
<div class="dg-row dg-3 dg-seq">
<div class="dg-node is-ghost dg-center dg-mid"><b>앱의 결제 버튼</b></div>
<div class="dg-node is-ghost dg-center dg-mid"><b>위볼리 디자인의 결제 창</b></div>
<div class="dg-node is-ghost dg-center dg-mid"><b>결제 완료</b></div>
</div>
<p class="dg-sub dg-lab">맞춘 흐름</p>
<div class="dg-row dg-4 dg-seq">
<div class="dg-node is-mark dg-center"><b>앱의 안내 문구</b><span>허용된 문구만</span></div>
<div class="dg-node is-mark dg-center"><b>웹 플랜 화면</b><span>같은 계정</span></div>
<div class="dg-node is-mark dg-center"><b>대행사 결제 창</b><span>제공되는 그대로</span></div>
<div class="dg-node is-mark dg-center"><b>위볼리로 복귀</b><span>앱에 바로 적용</span></div>
</div>
</figure>

결국 앱에는 허용된 안내 문구만 두고 결제는 웹에서 하게 했어요. 결제 창에서는 바꿀 수 있는 로고와 상품 이미지, 언어만 위볼리에 맞췄습니다. 사업자등록이 있었다면 인앱 결제로 끝났을 일이라, 사업자 없는 설움을 가장 크게 느낀 순간이었어요.

## 마치며

사업자등록이 없어도 구독 결제는 붙일 수 있었습니다. 대신 결제는 웹에서 받고, 대행사 심사와 스토어 규정에 맞춰야 했어요. 이제 2.0 출시에 맞춰 실제 결제를 시작하는 일만 남았습니다.

결제를 넣으면서 이런 기준을 세웠어요.

- 요금제는 서버 비용이 드는 기능과 들지 않는 기능으로 나눈다.
- 유료 사용자 여부는 대행사에 맡기지 않고 직접 기록한다.
- 유료 플랜은 웹훅의 서명을 확인한 뒤에 켠다.
- 청구 설정은 샌드박스에서 다음 결제 금액까지 확인한다.

사업자등록을 한 뒤에는 인앱 결제도 더할 계획이에요. 결제를 시작한 뒤의 이야기도 이어서 기록하겠습니다.
