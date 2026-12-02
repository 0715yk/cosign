---
title: 예시 데이터를 고쳐도 한 번 열어 본 브라우저에는 옛 값이 계속 보임
type: incident
area: store
files:
  - src/store/ledger-store.ts
  - src/lib/domain/merge-saved.ts
  - src/lib/domain/sample-data.ts
symptoms:
  - sample-data.ts 의 영상 ID 를 바꿨는데 카드 썸네일과 임베드가 옛 영상 그대로
regression_test: src/lib/domain/merge-saved.test.ts
---

## 증상

예시 래퍼의 영상을 바꿔 달라는 요청에 `sample-data.ts` 를 고쳤지만, 이미 사이트를 열어 본 브라우저에서는 새로고침해도 옛 영상이 나왔다. 처음 여는 브라우저에서는 새 영상이 나왔다.

## 원인

zustand persist 가 `rappers` 를 통째로 localStorage 에 저장하고, 다음 방문 때 그 저장본으로 상태를 덮었다. 첫 방문 때 저장된 예시 래퍼가 그 뒤의 코드 변경을 가렸다.

## 수정

persist 의 `merge` 에서 `mergeRappers` 를 쓴다. 예시 래퍼는 항상 코드의 값을 쓰고, 저장본에서는 예시와 handle 이 겹치지 않는(사용자가 등록한) 래퍼만 이어 붙인다.

## 주의

- 예시 응원(`SAMPLE_SUPPORTS`)은 아직 저장본이 이긴다. 예시 응원을 바꿀 일이 생기면 같은 방식으로 합치거나 저장 키 버전(`cosign.ledger.v1`)을 올린다.
- 사용자가 예시와 같은 handle 로 등록할 수는 없다(`validateJoin` 이 이미 쓰는 주소로 막는다).
