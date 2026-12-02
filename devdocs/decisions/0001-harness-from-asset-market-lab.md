# 0001. 하네스를 asset-market-lab 에서 가져와 Cosign 에 맞게 고친다

- 상태: 수락
- 날짜: 2026-12-02

## 배경

이 저장소(cosign)는 무명 래퍼와 팬을 잇는 개인 토이 프로젝트다(개인 GitHub). 주로 AI 에이전트가 개발하므로 품질·맥락을 지킬 장치가 처음부터 필요하다.
같은 작성자가 다듬어 온 하네스(규칙 파일·스킬·훅·게이트·문서)가 있다. 계보는 **agent-harness-template → game-ontology → asset-market-lab → cosign** 이다.
바로 앞 저장소(asset-market-lab)는 회사 프로젝트라 Jira 연동과 회사 디자인 시스템(react-ui-v3) 규칙이 들어 있다. 그대로 옮기면 이 저장소에 없는 것을 가리키는 규칙·검사가 따라온다.

## 결정

asset-market-lab 의 하네스를 가져오되, 회사 저장소에만 해당하는 것은 빼고 이 저장소의 스택과 성격에 맞춘다.

1. **그대로 가져온 것**: `AGENTS.md` 의 구조(§0~§8), 작성자/리뷰어 분리와 기준표 검수(`review-loop`), 커밋 메시지 양식과 꼬리줄(`Review:`·`Author-Model:`·`Reviewer-Model:`·`유의사항:`),
   커밋·푸시 훅과 게이트(`scripts/check.sh` 의 하네스 검사), 회귀 테스트·worklog·웹 접근성·작업 시작·PR·세팅 스킬, 앱 경로가 바뀌면 `lint`·`typecheck`·`test`(full 은 `build`)를 돌리는 게이트.
2. **원 저장소들에서 정했고 여기서도 유지하는 방침** (원 ADR 번호는 참고로만 적는다. 이 저장소에는 그 파일이 없다)
   - CI 게이트는 두지 않고 로컬 훅이 유일한 게이트다(game-ontology 0005).
   - 커밋 게이트 자체 테스트는 게이트 파일이 바뀌었을 때만 돈다. full 에서도 같다(0006).
   - 같은 단계가 3번째 실패하면 멈추고 사람에게 넘긴다(0021).
   - reviewer 검수는 사용자가 `리뷰`·`커밋`·`PR 생성` 을 말했을 때만 돌린다(0026).
   - 커밋·푸시는 사용자 승인으로만 한다. Windows 에서는 `.commit-msg.txt` 로 여러 줄 메시지를 넘긴다.
3. **뺀 것**
   - **Jira 전부**: `scripts/jira-create.mjs`·`jira-done.mjs` 와 테스트, `ticket-create` 스킬, `work-start` 의 티켓 키 분기와 상태 전환, `pr-workflow` 의 `Jira:` 줄과 "Jira 완료" 단계, `setup`·`scripts/doctor.sh` 의 Jira 인증 확인, `.env` 관련 안내. 이 저장소에는 이슈 트래커가 없다.
   - **사설 레지스트리**: 원 저장소의 사내 패키지 레지스트리 점검. 의존성은 전부 공개 npm 이다.
   - **회사 디자인 시스템 스킬** 네 개(`ui-v3-guard`·`asset-guard`·`design-qa`·`form-guide` 의 react-ui-v3 판). 지정 리뷰어(회사 사람)도 뺐다.
4. **더한 것**
   - shadcn/ui + Tailwind v4 용 UI 스킬 네 개: `ui-guard`(컴포넌트 선택 순서, 네이티브 컨트롤 대체표, Select 규격), `token-guard`(globals.css 토큰·의미 클래스·lucide·Pretendard/Geist Mono), `design-qa`(마무리 체크리스트), `form-guide`(제어 입력 + 순수 검증).
   - trading-frvp-bot 의 `select-dropdown` 규칙을 `ui-guard` 에 일반화해 넣었다. 그 규칙의 `isDark` 분기와 팔레트 클래스(`bg-zinc-800` 등)는 이 저장소의 토큰 방식과 맞지 않아 **의미 클래스로 바꿨고**, 센티넬 빈 값·여백·정렬·빈 항목 금지는 그대로다.
   - `AGENTS.md` §3 에 블록체인 기록(체인이 보장하는 것과 아닌 것의 구분)과 팬 보상 비금전 원칙([ADR 0003](0003-fan-rewards-non-monetary.md)).
   - `scripts/check.sh` 의 `SELFTEST_INPUTS` 에 `.agents/skills/review-loop/criteria` 를 더했다. selftest 가 그 폴더를 읽는데 목록에 빠져 있었다(asset-market-lab 검수 때 지적).
5. **바꾼 경로**: 검수 라우팅의 `code` 에 `contracts/`(앞으로 둘 Solidity)·`postcss.config.mjs`·`components.json`, `accessibility` 에 `src/**/*.tsx` 와 `src/app/globals.css`(SCSS 대신). `ontology/` 는 뺐다.
   게이트의 `APP_INPUTS` 도 같게 맞췄다.

## 버린 대안

- 템플릿(agent-harness-template)에서 새로 시작 — 뒤 저장소들에서 실제 사고로 더해진 검사(검수 리포트 대조, 커밋 내용 = 작업 폴더, 푸시 대상 확인 등)를 다시 겪어야 한다.
- asset-market-lab 을 통째로 복사 — Jira·사설 레지스트리·react-ui-v3 를 가리키는 규칙과 검사가 남아 에이전트가 없는 파일을 찾고, 토이 프로젝트에 회사 절차가 붙는다.

## 결과

- 세 저장소의 하네스는 이제 따로 간다. 앞 저장소에서 하네스가 고쳐져도 자동으로 따라오지 않는다. 가져올 때는 이 ADR 의 "뺀 것" 을 다시 넣지 않는지 본다.
- 코드·스크립트 주석에 "원 하네스에서 가져옴" 으로 적힌 날짜는 그 결정이 생긴 저장소에서의 날짜다.
- 원격·PR 흐름은 개인 GitHub 저장소를 만든 뒤 맞춘다(`pr-workflow` 스킬 머리의 안내). 지정 리뷰어는 두지 않는다.
