---
title: 새 저장소 cosign 을 만들고 asset-market-lab 하네스를 옮김
type: ops
area: harness
files:
  - AGENTS.md
  - scripts/check.sh
  - scripts/review-required-criteria.sh
  - scripts/doctor.sh
  - .agents/skills/
symptoms:
  - 없음 (일회성 작업의 완료 기록)
regression_test: scripts/selftest.sh
---

## 증상

해당 없음. 2026-12-02 에 빈 저장소(`git init -b main`)를 만들고 하네스를 옮긴 작업의 기록이다.

## 원인

해당 없음.

## 수정

- asset-market-lab 의 하네스(규칙·스킬·에이전트 정의·훅·게이트 스크립트·개발 문서)를 복사하고 Cosign 에 맞게 고쳤다. 계보는 agent-harness-template → game-ontology → asset-market-lab → cosign. 무엇을 왜 빼고 더했는지는 [ADR 0001](../devdocs/decisions/0001-harness-from-asset-market-lab.md).
- 뺀 것: Jira 전부(`scripts/jira-*.mjs`, `ticket-create` 스킬, `work-start`·`pr-workflow`·`setup` 의 Jira 단계, 세팅 점검의 Jira 인증·사설 레지스트리 확인), 회사 디자인 시스템(react-ui-v3) 스킬 네 개.
- 더한 것: shadcn/ui + Tailwind v4 용 UI 스킬 네 개(`ui-guard`·`token-guard`·`design-qa`·`form-guide`), trading-frvp-bot 의 Select 규칙을 `ui-guard` 에 일반화해 넣음, 팬 보상 비금전 원칙([ADR 0003](../devdocs/decisions/0003-fan-rewards-non-monetary.md)).
- 검수 라우팅(`review-loop` 표, `scripts/review-required-criteria.sh`, `scripts/selftest.sh` 사례)의 경로를 `src/`·`contracts/`·설정 파일(`components.json`·`postcss.config.mjs` 포함)·`src/app/globals.css` 로 바꿨다. `check.sh` 의 `SELFTEST_INPUTS` 에 `review-loop/criteria` 를 더했다(이전 하네스에서 빠져 있었다).
- 앱 파일(`package.json`·설정 파일·`src/`)은 같은 날 다른 작업이 따로 만들었다. 이 작업은 앱 파일을 만들지 않았다.

## 주의

- 첫 커밋 전에 `초기 세팅` 으로 훅을 켜야 한다. 훅이 꺼져 있거나 추적되지 않은 파일이 있으면 `sh scripts/check.sh` 는 실패한다.
- 원격(`origin`)은 개인 GitHub(github.com)에 만든 뒤 `git remote add origin <주소>` 로 붙인다. 지정 리뷰어는 없다(1인 프로젝트).
- 앱 스캐폴드가 같은 날 따로 들어와 `src/components/ui/` 에 shadcn 컴포넌트 11개가 있다. UI 스킬의 "있는 것" 목록(`ui-guard` §2)은 그 시점 기준이다. `ls src/components/ui` 가 원본이고 스킬은 뒤따라 고친다.
