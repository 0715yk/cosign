---
title: 응원 후 "닫기" 버튼으로 닫으면 다시 응원할 수 없음
type: incident
area: ui
files:
  - src/components/support-dialog.tsx
symptoms:
  - 응원 버튼을 다시 눌러도 "사인이 남았습니다" 완료 화면만 나옴
regression_test: src/components/support-dialog.test.tsx
---

## 증상

응원을 마친 뒤 완료 화면의 "닫기" 버튼으로 닫으면, 다시 열어도 완료 화면이 그대로 나와 두 번째 응원을 할 수 없었다. X·Esc·바깥 클릭으로 닫으면 됐다.

## 원인

완료 상태(`done`)를 닫힐 때 지웠는데, 그 처리가 Radix 의 `onOpenChange` 에만 있었다. "닫기" 버튼은 `setOpen(false)` 를 직접 불러 그 길을 건너뛰었다.

## 수정

닫을 때가 아니라 **열 때** 완료 상태를 지운다(`changeOpen`). 닫는 길이 여럿이어도 열 때는 하나라 빠뜨릴 수 없다. "닫기" 버튼도 같은 함수를 쓴다.

## 주의

회귀 테스트는 jsdom 으로 "응원 → 닫기 버튼/Esc → 다시 열기" 를 돈다. 이 저장소에서 처음 들인 DOM 테스트다.
