---
name: review-loop
description: "변경을 커밋하기 전에 author → 기계 게이트 → reviewer 순서로 돌려 PASS / REDO 판정을 받는다. 코드·테스트·문서·worklog·하네스 등 모든 변경에 사용. `리뷰`·`커밋` 명령, '검수', 'review' 요청을 받았을 때 사용. 작업을 마쳤다는 이유만으로는 돌리지 않는다."
---

# Review Loop

작성한 쪽과 판정하는 쪽을 나눈다. reviewer 는 새 컨텍스트에서, 기준표로만 판정한다.

## 0. 명령어

이 스킬은 아래 명령을 받았을 때만 돈다. 사용자가 시킨 수정을 마쳤다는 이유로 먼저 돌리지 않는다. 마쳤으면 `sh scripts/check.sh fast` 까지만 돌리고, 바뀐 것과 "`PR 생성`(또는 `커밋`·`리뷰`)이라고 하면 검수부터 진행합니다" 를 알리고 멈춘다. 사용자가 이어서 더 고치라고 하면 검수 없이 고친다.
`PR 생성`·`PR 완료`(충돌 해소·의견 반영 커밋)는 `pr-workflow` 안에서 이 스킬을 부른다.

- 단독 `리뷰`: 아래 §2 의 1~6 을 돌려 로컬 판정만 보고한다. 커밋하지 않는다. PR을 특정한 리뷰 요청은 `pr-workflow`로 처리한다.
- `커밋`: 같은 순서를 돌리고 PASS 면 묻지 않고 커밋한다. 이 명령이 커밋 확인이다(`AGENTS.md` §4). 커밋한 뒤 메시지를 보고한다.
  - 현재 브랜치가 `main` 이면 멈추고 `작업 시작 <주제>` 를 안내한다.
  - 1번 스테이징의 대상은 이 작업으로 바뀐 파일 전부다. 이 작업과 무관해 보이는 변경이 섞여 있으면 스테이징 전에 묻는다.
  - 이미 받은 PASS 리포트의 `트리:` 가 지금 스테이징 내용과 같으면(`sh scripts/review-tree.sh`) 검수를 다시 하지 않는다.
  - REDO 는 §2 의 5·6 대로 고치며 다시 돈다. 상한에 걸리면 커밋하지 않고 멈춘다.

## 1. 기준표 고르기 (라우팅)

스테이징된 경로를 보고 해당하는 것을 **모두** 고른다(`git diff --cached --name-only`, 첫 커밋 전에도 동작한다).
reviewer 도 이 표를 직접 다시 적용해, 빠진 기준표가 있으면 더해서 검수한다(`라우팅 보정:` 줄). 커밋 메시지의 `Review: PASS (…)` 에는 리포트의 `기준표:` 줄을 그대로 옮긴다.

| 변경된 것 | 기준표 |
|---|---|
| 소스 코드: `src/` 아래 테스트가 아닌 파일(`src/app`, `src/components`, `src/lib` 등), 컨트랙트 `contracts/`, 설정 파일(`next.config.ts`, `eslint.config.mjs`, `tsconfig.json`, `vitest.config.mts`, `postcss.config.mjs`, `components.json`, `package.json`) | `code` |
| 테스트 파일(`src/**/*.test.ts(x)`, `e2e/`), 또는 버그 수정·동작 변경 | `tests` |
| 사용자에게 보이는 UI(마크업·스타일·상호작용): `src/**/*.tsx`(테스트 제외), 디자인 토큰 `src/app/globals.css` | `accessibility` |
| `devdocs/`, `worklog/`, `README*`, `docs/` 등 개발 문서 | `docs` |
| `AGENTS.md`, `CLAUDE.md`, `.agents/`, `.codex/`, `.githooks/`, `scripts/`, `.gitignore`, `.gitattributes`, `.claude/settings.json` | `harness` |

`src/` 아래 테스트가 아닌 `.tsx` 와 `src/app/globals.css` 는 `code` 와 `accessibility` 가 함께 적용된다.

기준표 파일: `criteria/<이름>.md` (이 스킬 폴더 안).

경로만 봐도 정해지는 기준표(이 표의 경로 칸)는 `scripts/review-required-criteria.sh` 가 계산하고, 커밋 훅이 리포트에 빠졌는지 검사한다
(이 표와 짝이므로 경로를 바꾸면 같은 커밋에서 그 스크립트도 바꾼다). "버그 수정·동작 변경이면 `tests`" 처럼 판단이 필요한 것은 훅이 보지 못한다.

## 2. 순서

1. **스테이징**: 커밋할 내용을 전부 스테이징한다(worklog·ADR·생성물 포함). reviewer 는 스테이징된 내용을 검수한다.
   커밋하지 않을 변경이나 `git add` 하지 않은 새 파일이 남아 있으면 게이트가 실패한다(검사하는 내용과 커밋되는 내용이 달라지기 때문이다).
   먼저 치운다(`git stash -u`). 계속 둘 파일이면 `.gitignore` 에 넣는다.
2. **기계 게이트**: `sh scripts/check.sh fast`. 실패하면 author 가 고친다. reviewer 를 부르지 않는다.
3. **reviewer 호출**: 새 컨텍스트로 실행한다. 넘기는 것은 다섯 가지뿐이다.
   - 검수 범위(보통 스테이징된 내용 전체 — `git diff --cached`)
   - 기준표 이름 목록
   - 변경 의도 한두 문장. 요청이 정하지 않아 author 가 정한 동작이 있으면 "정한 것: …" 으로 함께 적는다(`AGENTS.md` §2)
   - reviewer 가 쓰는 모델 이름(리포트의 `모델:` 줄에 적힌다)
   - 회차(처음이면 1). 2 이상이면 reviewer 는 이전 리포트의 REDO 항목과 그 뒤에 바뀐 부분만 다시 본다
   작성 과정의 대화·추론은 넘기지 않는다.
   모델은 1번에서 고른 기준표로 `devdocs/models.md` 의 reviewer 등급을 정해 고른다.
4. **리포트**: reviewer 가 `_workspace/review-report.md` 에 판정과 검수한 내용의 트리 해시를 남긴다(양식은 `.agents/agents/reviewer.md`).
   이 파일은 커밋하지 않는다. 리포트는 author 가 쓰거나 고치지 않는다.
   reviewer 가 `리포트 저장 실패` 를 알려 오면 호출자도 대신 쓰지 않는다. 원인(쓰기 권한 등)을 해결하거나 사용자에게 알리고, reviewer 를 다시 부른다.
5. **판정 분기**
   - PASS → 사용자에게 요약과 리포트를 알린다. `AGENTS.md` §4의 승인이 있으면 커밋까지 진행하고, 없을 때만 커밋 여부를 묻는다. `리뷰`만 요청받았으면 판정만 보고한다. 커밋 메시지 꼬리줄에 `Review: PASS (기준표 목록)`,
     `Author-Model: <모델>`, `Reviewer-Model: <리포트의 모델>`(양식은 `AGENTS.md` §4).
     커밋 훅이 리포트와 스테이징 내용을 대조한다. PASS 뒤에 스테이징 내용을 바꾸면 커밋이 거부되므로 1번부터 다시 한다.
     기준표 목록도 대조한다. 메시지의 목록이 리포트의 `기준표:` 줄과 다르면(순서는 상관없다) 커밋이 거부된다.
   - REDO → author 가 리포트의 수정 지시를 읽고 고친 뒤 1번부터 다시(회차를 1 올려 넘긴다). 리포트는 지우지 않는다. reviewer 가 재검수 범위를 정하는 데 쓴다.
6. **상한**: REDO 가 2회 나온 뒤 3번째 검수도 REDO 면 멈춘다. PASS 로 넘기지 않는다.
   남은 지적과 양쪽 입장을 정리해 사용자에게 판단을 넘긴다.

## 3. 플랫폼별 실행

- 서브에이전트 지원(Claude Code, Cursor): `reviewer` 에이전트를 호출한다. 구현을 서브에이전트에 맡길 때는 `author` 를 쓴다.
- Codex: custom agent `reviewer`·`author` 를 호출한다(`.codex/agents/*.toml`. 정의는 `.agents/agents/` 를 가리킨다). 호출할 수 없으면 아래 방식을 쓴다.
- 미지원(Copilot 등): `sh scripts/review-prompt.sh <기준표> <의도> <모델> [회차]` 가 reviewer 지침과 위 입력을 합친 프롬프트를 출력한다.
  이것을 그 플랫폼의 비대화형 실행에 넘기거나(예는 `devdocs/models.md`), 새 세션에 붙여 넣는다.
- 메인 세션이 직접 구현했다면 메인 세션이 author 다. 그 경우에도 reviewer 는 반드시 별도 컨텍스트다.

## 4. 리뷰 생략

생략 가능 여부는 사유 문장이 아니라 **스테이징된 경로와 크기**로 정한다. 둘 다 만족해야 한다.

- 바뀐 경로가 전부 `devdocs/`, `worklog/`, 저장소 루트의 `README*`, 또는 생성물(`.claude/skills`, `.claude/agents`)이다. 코드·테스트·컨트랙트·설정·하네스 경로가 하나라도 있으면 생략할 수 없다.
- 문서 변경(생성물과 `worklog/INDEX.md` 제외)이 추가·삭제 합쳐 30줄 이하다.

조건의 원본은 `scripts/review-skip-check.sh` 이고 커밋 훅이 실행한다(이 절과 짝이므로 한쪽을 바꾸면 같은 커밋에서 다른 쪽도 바꾼다).
조건을 만족해도 새 ADR 이나 규칙처럼 내용의 무게가 큰 문서는 검수받는다.
생략하면 커밋 메시지 꼬리줄에 `Review: SKIP (사유)` 와 `Reviewer-Model: 없음` 을 적는다. 사유 없는 생략은 훅이 거부한다.

## 5. 기준표를 키우는 법

- 리뷰에서 같은 지적이 두 번 나오면 기준표에 항목으로 추가한다.
- 항목은 "확인 방법"이 있어야 한다. 확인할 수 없는 항목("깔끔할 것")은 넣지 않는다.
- 기계로 검사할 수 있게 되면 `scripts/check.sh` 로 옮기고 기준표에서 지운다.
