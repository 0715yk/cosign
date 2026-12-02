# AGENTS.md — AI 에이전트 작업 규칙

이 저장소에서 작업하는 **모든 AI 에이전트**(Claude Code, Cursor, Codex, Copilot 등)가 따르는 단일 규칙 파일이다.
규칙의 원본은 이 파일 하나다. 플랫폼별 파일(`CLAUDE.md` 등)은 이 파일을 가리키기만 한다.

> 이 프로젝트는 주로 AI 에이전트가 개발한다. **기계 게이트 + reviewer 에이전트 + worklog**로 품질과 맥락을 지킨다.

## 0. 프로젝트 개요

- **Cosign** 은 무명 래퍼와 "먼저 알아본" 팬을 잇는 **개인 토이 프로젝트**다(개인 GitHub, github.com). 회사 자산·이슈 트래커·기획서는 없다.
  - 래퍼: 프로필을 만들고 작업물(유튜브 링크)을 올린다. 월간 **쇼케이스**에 참가해 상금·노출을 얻는다.
  - 팬: 응원("응원")을 보내고 양도 불가 체인 배지 **코시그니처**("○○의 7번째 코시그니처")를 받는다. 쇼케이스에서 무료로 투표하고 발굴 점수·배지·헤드헌터 자격 같은 **비금전 보상**만 받는다([ADR 0003](devdocs/decisions/0003-fan-rewards-non-monetary.md)).
  - 체인: 응원·배지·등록 시각의 **기록**을 올린다. 토이 단계는 테스트넷, 나중에 실결제는 PG + 체인 기록("Web2.5").
- 범위가 애매하면 사용자에게 묻는다. 확정 요구사항 문서는 없다.
- 스택: Next.js 16 App Router + React 19 + TypeScript(저장소 루트), Tailwind CSS v4 + shadcn/ui(Radix), lucide 아이콘, Zustand, Vitest, ESLint. UI 는 한국어만, DB 는 아직 없다([ADR 0002](devdocs/decisions/0002-stack-next-tailwind-shadcn.md)).
  배치는 페이지 `src/app/`, UI `src/components/`(shadcn 복사본은 `src/components/ui/`), 순수 로직·어댑터 `src/lib/`, Zustand 스토어 `src/store/`, 테스트는 대상 옆 `src/**/*.test.ts(x)`, 컨트랙트는 앞으로 `contracts/`.
- 하네스는 asset-market-lab 에서 가져왔다(계보와 무엇을 빼고 더했는지는 [ADR 0001](devdocs/decisions/0001-harness-from-asset-market-lab.md)).

## 1. 명령

| 목적 | 명령 |
|---|---|
| 설치(`초기 세팅` 이 실행) | `npm ci --engine-strict` (권장 Node 는 `.nvmrc`, 허용 범위는 `package.json` 의 `engines`) |
| 개발 서버 | `npm run dev` → `http://localhost:3000` |
| 빠른 검증(하네스 검사 + 앱 경로가 바뀌었으면 lint·타입 검사·테스트) | `sh scripts/check.sh fast` |
| 전체 검증(푸시 전. 위 + 빌드). 푸시는 올릴 브랜치로 옮긴 상태에서 한다(다른 브랜치 푸시는 훅이 막는다) | `sh scripts/check.sh full` |
| 처음 세팅(클론 후 1회. 훅·의존성·로그인) | 에이전트에게 `초기 세팅`(§7). 사람용 순서는 `devdocs/runbooks/onboarding.md` |
| 세팅 점검(고치지 않고 확인만) | 에이전트에게 `세팅 점검`, 또는 `sh scripts/doctor.sh` |
| `sh` 가 PATH 에 없는 셸(Windows PowerShell 등)용 별칭(`초기 세팅` 이 설정) | `git config alias.check '!sh scripts/check.sh'` → `git check fast` |

훅이 활성화돼 있지 않으면 `check.sh` 가 실패한다. 에이전트는 `초기 세팅` 명령을 받았을 때만 훅을 켜고(`git config core.hooksPath .githooks`), 그 밖에는 사용자에게 `초기 세팅` 을 요청한다.

## 2. 작업 순서

1. **맥락 파악**: `worklog/INDEX.md` 와 `devdocs/decisions/README.md` 의 목록을 읽고, 건드릴 영역과 관련된 항목만 연다. 최근 `git log` 의 `유의사항:` 도 본다.
2. **재사용 확인**: 새 로직을 짜기 전에 `devdocs/shared-modules.md` 에 이미 있는지 본다. UI 작업이면 §7 의 "UI 작업 전" 스킬을 먼저 읽는다.
3. **구현**: 아래 §3 원칙을 따른다. 테스트는 같은 커밋에 포함한다(`devdocs/testing.md`).
   요청이 정하지 않은 동작(애매한 요구의 해석, 예: 여러 조건을 AND 로 할지 OR 로 할지)은 사용자에게 묻는다.
   물을 수 없어 기본값을 골랐으면 reviewer 에게 넘기는 의도와 커밋 `유의사항:` 에 "정한 것: …" 으로 적는다.
4. **기록**: 까다로운 버그·함정이 있었으면 `worklog/` 에 항목 1개 추가(§5). 설계 결정을 내렸으면 `devdocs/decisions/` 에 ADR 1개 추가. 기록도 검수 대상이므로 리뷰 전에 쓴다.
5. **검증**: 커밋할 내용을 스테이징한 뒤 `sh scripts/check.sh fast` 통과. 스테이징하지 않은 변경이나 `git add` 하지 않은 새 파일이 남아 있으면 실패한다(`git stash -u` 로 치운다).
   **같은 단계가 3번째 실패하면 멈춘다**(게이트·훅·테스트·푸시·GitHub 호출의 재시도 모두). 4번째 시도는 하지 않고, 실패 출력과 시도한 것을 사람에게 넘긴다. reviewer REDO 상한(§6)과 같은 규칙이다.
6. **리뷰**: **모든 변경**은 `review-loop` 스킬로 reviewer 판정(PASS)을 받는다(§6). 코드뿐 아니라 테스트·문서·worklog·하네스 변경도 대상이다. 생략할 수 있는 경우는 그 스킬의 "리뷰 생략" 절에 적힌 것뿐이다.
   **검수는 사용자가 `리뷰`·`커밋`·`PR 생성` 을 말했을 때(또는 `PR 완료` 가 충돌 해소·의견 반영을 커밋할 때) 돌린다.** 작업을 마쳤다고 미리 돌리지 않는다. 마쳤으면 게이트(5)까지만 돌리고, 바뀐 것과 다음 명령을 알리고 멈춘다.
7. **커밋**: §4의 승인 범위에 따라 요약을 알리고 커밋한다. 이미 받은 승인은 다시 묻지 않는다.
8. **PR**: 생성·리뷰·완료는 `pr-workflow`를 따른다. 원격(`origin`)이 없으면 원격이 필요한 단계는 사용자가 원격을 정한 뒤에 한다.

## 3. 코딩 원칙 (요약 — 상세는 `devdocs/coding-principles.md`)

- **SSoT**: 같은 *지식*(상수·타입·규칙·계산)은 한 곳에만 정의하고 가져다 쓴다.
  단, **비슷해 보이는 코드 ≠ 같은 지식**이다. 환경이 달라 의도적으로 두 벌인 코드는 억지로 합치지 말고,
  그 사실을 주석으로 남기고 **같은 커밋에서 양쪽을 함께 수정**한다.
- **아토믹**: 한 함수는 한 가지 일. 작은 순수 함수를 조합해 기능을 만든다.
- **순수 코어 + 얇은 어댑터**: 판단·변환 로직은 `src/lib/` 의 순수 함수로, 네트워크·체인·파일·시간·UI 는 바깥 얇은 층으로.
- **불변성**: 인자를 변경하지 않고 새 값을 반환한다.
- **규칙보다 구조**: 잘못된 사용이 가능하지 않게 설계한다. 반복되는 실수는 문서가 아니라 테스트·린트·타입으로 막는다.
- **파일 500줄 이하**: 넘으면 쪼갠다(게이트가 검사). 예외는 `scripts/check.sh` 의 `LONG_FILE_ALLOW` 에 등록한다.
- 비밀값·환경별 URL·지갑 키 하드코딩 금지. 디버그 출력 남기지 않기. 저장소 루트 `.env*` 는 열거나 출력하거나 대신 채우지 않는다.
- **블록체인 기록**은 체인이 보장하는 것(기록이 바뀌지 않는다·순서)과 아닌 것(내용이 진실이라는 것)을 문서·화면 문구에서 구분한다. 팬 보상은 비금전(배지·점수·자격)이고 배지는 양도 불가다([ADR 0003](devdocs/decisions/0003-fan-rewards-non-monetary.md)).

**프런트엔드** (원본은 UI 스킬 — §7 "UI 작업 전")

- UI 를 만들거나 고치기 전에 `ui-guard`·`token-guard`·`design-qa`(폼이면 `form-guide`)와 `web-accessibility` 를 읽는다.
- 컴포넌트는 `src/components/ui/` 의 shadcn 컴포넌트를 먼저 쓴다 → 없으면 `npx shadcn@latest add` → 그래도 없으면 Radix 프리미티브를 직접 감싼다 → 마지막에 직접 구현. 다른 UI 킷(MUI·Chakra 등)은 넣지 않는다. shadcn/Radix 에 짝이 있으면 네이티브 `<select>`·`<dialog>` 를 쓰지 않는다.
- 색·간격·라운드·글꼴은 `src/app/globals.css` 의 토큰에 묶인 Tailwind 의미 클래스(`bg-background`·`text-muted-foreground`·`rounded-md` …)만 쓴다. `className` 과 CSS 에 hex·임의 px 를 적지 않는다. 토큰이 없으면 `globals.css` 에 먼저 더한다.
- **다크 테마가 기본**이고 라이트도 깨지지 않아야 한다. 아이콘은 lucide 만.
- **i18n 은 쓰지 않는다**(한국어만). 화면 글은 한국어로 직접 쓰고 next-intl 등을 추가하지 않는다.
- 접근성 규칙(jsx-a11y)은 ESLint 가 error 로 검사한다. 끄지 말고 고친다.

## 4. 커밋

- **사용자 승인 없이 커밋·푸시하지 않는다.** `커밋`은 검수·커밋 승인, `PR 생성`과 같은 뜻의 요청은 해당 작업의 브랜치·검수·커밋·푸시·PR 승인이다. 재승인은 묻지 않는다. 이력 변경(`--amend`, `reset`, `rebase`)은 별도 승인이 필요하다.
  커밋이 잘못 들어갔으면 고치지 말고 무엇이 잘못됐는지와 고칠 방법을 먼저 사용자에게 알린다.
- 훅을 `--no-verify` 로 우회하지 않는다. 실패하면 원인을 고친다. 이 저장소에는 CI 게이트가 없어 로컬 훅이 유일한 게이트다.
- 메시지 양식(`commit-msg` 훅이 검사):

  ```
  type(scope): 한 줄 제목

  - 무엇을, 어디를, 왜 바꿨는지

  유의사항: 다음 작업자가 알아야 할 함정·미완성·후속 작업. 없으면 "없음".

  Review: PASS (code, tests)
  Author-Model: opus
  Reviewer-Model: sonnet
  ```

  - `type`: `feat` `fix` `refactor` `docs` `test` `chore` `style` `perf` `build` `ci` `revert`
  - `유의사항:` 줄은 필수다. 이것이 다음 에이전트로의 인수인계 채널이다.
  - 마지막 문단은 git trailer(꼬리줄)다. **빈 줄 뒤에 꼬리줄끼리만** 모아 적는다(`Co-Authored-By:` 등도 여기에).
    다른 줄과 섞이면 git 이 꼬리줄로 읽지 못하고 훅이 거부한다. `git log --format='%(trailers:key=Reviewer-Model)'` 로 뽑을 수 있다.
  - `Review:` 는 필수다. `PASS (기준표 목록)` 또는 `SKIP (사유)` 만 허용된다. REDO 상태로는 커밋하지 않는다.
  - `Review: PASS` 는 선언만으로 통과하지 않는다. 훅이 reviewer 리포트(`_workspace/review-report.md`)가 PASS 인지,
    리포트의 트리 해시가 지금 스테이징된 내용과 같은지, 기준표 목록이 리포트와 같은지 대조한다. **검수 뒤에 스테이징 내용을 바꾸면 다시 검수받아야 한다.**
  - `Review: SKIP` 도 선언만으로 통과하지 않는다. 훅이 스테이징된 경로와 줄 수로 생략 가능한 변경인지 확인한다(조건은 `review-loop` 스킬).
  - `Author-Model:`·`Reviewer-Model:` 도 필수다. 값은 공백 없는 모델 이름이다(적는 법은 `devdocs/models.md`). 사람이 짰으면 `사람`, 리뷰를 생략했으면 `Reviewer-Model: 없음`.
    `Review: PASS` 면 `Reviewer-Model` 값이 리포트의 `모델:` 줄과 같아야 한다. reviewer 모델 등급은 `devdocs/models.md`.
  - 예외: 실제로 병합 중일 때의 `Merge …` 메시지와 실제로 되돌리기(`git revert`) 중일 때의 `Revert "…"` 메시지는 양식 검사를 건너뛴다. 제목만 그렇게 쓴 것은 검사한다.
- 여러 줄 메시지는 `.commit-msg.txt` 에 쓰고 `git commit -F .commit-msg.txt` 로 커밋한다
  (Windows PowerShell 에서 heredoc·`-m` 여러 줄은 깨진다. 이 파일은 gitignore 대상이고 커밋 뒤 훅이 지운다).

## 5. Worklog

- 위치: `worklog/YYYY-MM-DD-슬러그.md`, **항목 1개 = 파일 1개**. 양식은 `worklog/_template.md`.
- 쓸 때: 까다로운 버그와 원인, 깨지기 쉬운 부분, 외부 제약, 일회성 작업의 완료 기록. 사소한 변경은 커밋 메시지로 충분하다.
- 작성 후 `sh scripts/worklog-index.sh` 로 `worklog/INDEX.md` 를 갱신한다(직접 편집 금지, 훅이 동기화 검사).
- 버그 항목은 **회귀 테스트와 짝**이다. frontmatter `regression_test:` 에 테스트 경로를 적는다.
- worklog 는 **그때 무슨 일이 있었는지**만 적는 시점 기록이다. 앞으로도 따라야 하는 내용은 worklog 에 쓰지 않는다:
  계속 유효한 개발 규칙은 이 파일이나 `devdocs/`, 반복 절차는 `devdocs/runbooks/`, 기술·저장소 설계 결정은 `devdocs/decisions/`의 ADR에 쓴다.

## 6. 작성자 / 리뷰어 분리

작성한 에이전트는 자기 실수를 보지 못하고 처음 관점을 유지한다. 그래서 **만든 쪽과 판정하는 쪽을 항상 나눈다.**

- 모든 산출물은 author 가 만들고, **새 컨텍스트의 reviewer** 가 판정한다. author 는 자기 산출물을 승인하지 않는다.
- reviewer 는 감상이 아니라 **기준표**로 판정한다. 기준표는 `.agents/skills/review-loop/criteria/` 에 영역별로 있다
  (`code` · `tests` · `accessibility` · `docs` · `harness`). 어떤 기준표를 쓸지는 변경된 경로로 정한다(스킬의 라우팅 표).
- 판정은 PASS / REDO 둘뿐이다. **차단 항목이 하나라도 실패하면 REDO**, 판단이 불확실해도 REDO 다.
- reviewer 는 **리포트 외에는 아무것도 고치지 않는다.** 고치는 것은 author 다. REDO 2회 후에도 통과 못 하면 PASS 로 넘기지 말고 사람에게 넘긴다.
- reviewer 는 판정 리포트를 `_workspace/review-report.md` 에 남긴다. `_workspace/` 는 에이전트 사이에 주고받는 중간 산출물 자리이고 커밋하지 않는다(gitignore).
- 서브에이전트 지원 플랫폼은 `reviewer` 에이전트를 호출한다(정의: `.agents/agents/reviewer.md`).
  미지원 플랫폼은 `scripts/review-prompt.sh` 가 출력하는 프롬프트를 새 컨텍스트(비대화형 실행이나 새 세션)에 넘긴다.
- 순서는 author → 기계 게이트(`scripts/check.sh`) → reviewer → 커밋이다. 기계가 잡을 수 있는 것은 reviewer 에게 맡기지 않는다.
- 리뷰에서 같은 지적이 반복되면 기준표에 항목을 추가하거나, 가능하면 훅·테스트로 승격한다.

## 7. 스킬 색인

스킬 원본은 `.agents/skills/<이름>/SKILL.md` 다. 플랫폼이 자동 로드하지 않으면 해당 파일을 직접 열어 따른다.
플랫폼별로 무엇을 어디서 읽는지는 `devdocs/platforms.md` 에 있다.

**명령어**(원본은 이 표): 정확한 명령은 바로 실행한다. PR 관련 표현은 같은 뜻이면 바로 처리하고, 나머지 명령의 유사 표현은 실행할지 한 번 확인한다. PR 별칭·게시 승인은 `pr-workflow`를 따른다. 단독 `리뷰`는 로컬 검수, PR을 특정한 리뷰는 PR 검토다.

| 스킬 | 명령어 | 언제 |
|---|---|---|
| `setup` | `초기 세팅` · `세팅 점검` | 처음 클론한 뒤(훅·Node·의존성·GitHub 로그인), 도구·로그인·훅·의존성이 빠져 막혔을 때 |
| `work-start` | `작업 시작 <주제>` | 작업을 시작할 때 (main 최신화 → `feat/<주제>` · `fix/` · `docs/` 브랜치) |
| `review-loop` | `리뷰` · `커밋` | 모든 변경을 커밋하기 전 (author → reviewer → PASS/REDO) |
| `pr-workflow` | `PR 생성` · `PR 검토` · `PR 완료` | 생성(올려/만들어)·PR 리뷰(확인해)·완료(머지해). 닫아는 비병합 종료. 원격이 정해진 뒤 |
| `regression-test` | | 버그를 고칠 때, 사고가 났을 때 |
| `worklog-entry` | | worklog 항목을 쓸 때 |
| `web-accessibility` | | 사용자에게 보이는 UI 를 만들거나 고칠 때 |

**UI 작업 전**(화면·컴포넌트·스타일을 만들거나 고치기 전에 읽는다):

| 스킬 | 언제 |
|---|---|
| `ui-guard` | 컴포넌트를 고를 때 (shadcn 있는 것 → `shadcn add` → Radix 직접 래핑 → 직접 구현). Select 의 빈 값·테마 규격 |
| `token-guard` | 색·간격·라운드·타이포·아이콘·폰트를 정할 때 (`globals.css` 토큰 + Tailwind 의미 클래스만) |
| `design-qa` | 화면을 마무리하기 전 점검 (간격 리듬·대비 4.5:1·포커스·360px·빈/로딩/오류 상태) |
| `form-guide` | 폼 입력·검증을 만들 때 (제어 입력 + `src/lib` 순수 검증 + aria-describedby. 없는 것은 스킬 머리에 표시) |

## 8. 하네스 자체를 고칠 때

- 스킬·에이전트는 `.agents/` 만 고치고 `sh scripts/sync-agents.sh` 를 돌린다. `.claude/skills`, `.claude/agents` 는 생성물이다.
  `.codex/agents/*.toml` 은 `.agents/agents/` 의 정의를 가리키기만 한다. 지침을 거기에 복사하지 않는다.
- 에이전트가 같은 실수를 반복하면 이 파일에 한 줄 추가하기 전에, 테스트·훅·린트로 막을 수 있는지 먼저 본다.
- 게이트가 `!` 로 시작하는 경고를 내면 넘기지 말고 작업을 마친 뒤 사용자에게 알린다. 모델 표 경고의 처리 절차는 `devdocs/models.md` 의 "표 갱신" 절이다.
- 이 파일은 180줄 이내로 유지한다(게이트가 검사). 길어지면 `devdocs/` 로 내리고 링크한다.
- 훅 파일을 추가·수정하면 `git add --chmod=+x .githooks/*` 로 스테이징한다(게이트가 검사).
- 검수 라우팅의 경로는 `review-loop` 스킬의 표와 `scripts/review-required-criteria.sh`·`scripts/review-skip-check.sh` 가 짝이다. 한쪽을 바꾸면 같은 커밋에서 다른 쪽과 `scripts/selftest.sh` 의 사례도 바꾼다.
