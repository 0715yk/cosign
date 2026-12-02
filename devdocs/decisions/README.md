# 설계 결정 (ADR)

결정 1건 = 파일 1개. `NNNN-슬러그.md`, 번호는 순서대로. 양식은 `0000-template.md`.

- **수락된 결정은 고쳐 쓰지 않는다.** 결정이 바뀌면 새 ADR 을 쓰고, 이전 것은 상태만 `대체됨 → NNNN` 으로 바꾼다. 일부 항목만 바뀌었으면 상태에 어느 항목이 대체됐는지 적는다.
- 에이전트는 ADR 을 그대로 따른다. 낡은 ADR 이 "수락" 으로 남아 있으면 낡은 설계가 유지된다. 더 이상 맞지 않으면 바로 대체한다.
- worklog 와의 차이: worklog 는 그때 무슨 일이 있었는지, ADR 은 지금 유효한 설계가 무엇이고 왜 그런지. 설계 결정은 worklog 에 쓰지 않는다.

## 목록

<!-- 새 ADR 을 추가하면 한 줄 등록 -->

| 번호 | 제목 | 상태 |
|---|---|---|
| [0001](0001-harness-from-asset-market-lab.md) | 하네스를 asset-market-lab 에서 가져와 Cosign 에 맞게 고친다 | 수락 |
| [0002](0002-stack-next-tailwind-shadcn.md) | 스택: Next.js 16 + React 19 + Tailwind v4 + shadcn/ui, 다크 기본, i18n·DB 없음 | 수락 |
| [0003](0003-fan-rewards-non-monetary.md) | 팬 보상은 비금전: 돈·양도 가능한 자산을 결과에 걸지 않는다 | 수락 |
| [0004](0004-support-per-work-paid-comments.md) | 응원은 곡에, 코시그니처는 래퍼 단위, 댓글은 유료·반응은 무료, 게시물은 내리기만 | 수락 |
