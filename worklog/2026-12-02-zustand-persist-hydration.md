---
title: zustand persist 의 onRehydrateStorage 안에서 스토어 변수를 쓰면 hydrated 가 영영 안 켜짐
type: gotcha
area: store
files:
  - src/store/ledger-store.ts
symptoms:
  - 둘러보기·래퍼 페이지가 "불러오는 중…" 에서 멈추고 카드가 안 나옴
  - 콘솔에는 오류가 보이지 않음
regression_test: "없음 — 브라우저 하이드레이션 타이밍이라 node 단위 테스트로 재현되지 않는다. 헤드리스 크롬 점검(카드가 보이는지)으로 확인"
---

## 증상

첫 뼈대를 띄웠을 때 홈과 래퍼 페이지가 하이드레이션 전 상태("불러오는 중…")에서 멈췄다. 콘솔 오류는 없었다.

## 원인

`persist` 의 `onRehydrateStorage` 콜백에서 `useLedgerStore.setState({ hydrated: true })` 를 불렀다.
localStorage 는 동기라 이 콜백이 `create()` 가 끝나기 **전에** 실행되는데, 그 시점에 `useLedgerStore` 상수는 아직 초기화되지 않아(TDZ) ReferenceError 가 나고, persist 가 이를 삼켜 조용히 실패했다.

## 수정

스토어 안에 `setHydrated` 액션을 두고 콜백에서는 인자로 받은 `state?.setHydrated()` 만 부른다. 바깥 변수를 참조하지 않는다.

## 주의

- `onRehydrateStorage` 안에서는 모듈 상수(스토어 훅)를 쓰지 않는다. 콜백 인자 `state` 의 액션만 쓴다.
- 하이드레이션 전 화면은 "불러오는 중…" 한 줄이라 서버 렌더와 클라이언트 첫 렌더가 같다. 이 분기를 없애면 수화 불일치 경고가 난다.
