# 온보딩 — 처음 세팅하고 작업하는 순서

거의 모든 일은 AI 에이전트(Claude Code·Codex·Cursor)에게 **명령어**를 말해서 한다.
명령어 전체 목록과 각 명령이 실행하는 스킬은 [AGENTS.md §7](../../AGENTS.md) 의 표가 원본이다. 이 문서는 그 명령을 언제 쓰는지 순서대로 적는다.
하네스를 어디서 가져왔고 무엇을 뺐는지는 [ADR 0001](../decisions/0001-harness-from-asset-market-lab.md) 에 있다.

## 언제 쓰나

- 이 저장소를 처음 클론했을 때
- 새 PC 로 옮겼을 때
- 커밋·푸시·PR 이 "훅이 꺼져 있다", "node_modules 가 없다", "GitHub 에 로그인되지 않았다" 같은 이유로 막혔을 때

## 1. 시작 전 (사람이 직접)

- Git 과 AI 도구를 설치하고, 이 저장소를 클론한 뒤(`git clone <주소>`), AI 도구로 그 폴더를 연다.
- Windows 는 Git 을 설치하면 Git Bash(`sh`)가 함께 들어온다. macOS 는 `sh` 가 기본으로 있다.

## 2. 초기 세팅

에이전트에게 **`초기 세팅`** 이라고 말한다. 에이전트가 아래를 순서대로 한다. 다시 말해도 안전하고, 이미 된 것은 건너뛴다.

1. 빠진 것을 점검한다(`sh scripts/doctor.sh`).
2. 빠진 프로그램(Node·GitHub CLI)을 보여 주고, "네" 하면 설치한다(Windows `winget`, macOS `brew`). 권장 Node 메이저는 `.nvmrc`(24), 허용 범위는 `package.json` 의 `engines` 다.
   - 설치한 뒤 "명령을 찾을 수 없다" 고 하면 AI 도구를 **완전히 껐다 켜고** 다시 `초기 세팅` 을 말한다.
3. 훅 켜기와 의존성 설치(`npm ci --engine-strict`)를 한다.
   - 훅은 커밋 전 검사·메시지/검수 확인·푸시 전 전체 검증을 자동 실행한다. 클론만으로 켜지지 않아 `git config core.hooksPath .githooks` 를 한 번 설정하며, 브랜치마다 반복하지 않는다.
4. **GitHub 로그인** (원격이 정해진 뒤에만): 에이전트가 주소(`https://github.com/login/device`)와 코드(`XXXX-XXXX`)를 알려 주면 브라우저로 열어 승인한다. 개인 GitHub 계정으로 로그인한다.
   - 원격(`origin`)이 아직 없으면 점검은 `! origin 원격이 아직 없습니다` 경고를 내고 통과한다. GitHub 에 빈 저장소를 만들고 `git remote add origin <주소>` 뒤에 다시 `초기 세팅`.

**성공 확인**: 에이전트에게 **`세팅 점검`** 이라고 말해 마지막 줄이 `✓ 세팅 점검 통과` 인지 본다.
`!` 줄(Node 권장 버전과 다름, 원격 없음)은 경고일 뿐 통과다.

**앱 실행**: `npm run dev` 후 브라우저로 `http://localhost:3000` 을 연다.

## 3. 하루 작업 흐름

1. **`작업 시작 <주제>`** — main 을 최신화하고 `feat/<주제>` 브랜치를 연다(버그면 `fix/`, 문서만이면 `docs/`). 원격이 없는 동안에는 main 최신화(`git pull`)를 건너뛰고 그 사실을 알려 준다.
2. 에이전트에게 평소처럼 작업을 시킨다. 에이전트는 수정을 마치면 바뀐 것과 다음 명령(`커밋`·`리뷰`)을 알리고 멈춘다. 더 고칠 게 있으면 이어서 말하면 된다.
3. **`커밋`** — 게이트·독립 검수(reviewer)·커밋까지 처리한다. 커밋 없이 검수 결과만 보려면 **`리뷰`**.
4. 원격이 생긴 뒤: **`PR 생성`** → 확인 → **`PR 완료`**(머지·브랜치 정리). 절차는 [pr-workflow](../../.agents/skills/pr-workflow/SKILL.md). 1인 프로젝트라 지정 리뷰어는 없다.

## 막혔을 때

| 증상 | 할 일 |
|---|---|
| "훅이 활성화돼 있지 않습니다" | `초기 세팅` |
| "node_modules 가 없습니다" | `npm ci --engine-strict` 또는 `초기 세팅` |
| `npm ci` 가 `EBADENGINE` | Node 버전이 `package.json` 의 `engines` 범위 밖이다. 범위 안의 버전(권장은 `.nvmrc`)을 설치한다 |
| `npm ci` 가 lock 파일이 없다고 함 | 아주 초기 상태다. `npm install` 로 `package-lock.json` 을 만들고 커밋에 포함한다 |
| "GitHub 에 로그인되지 않았습니다" | `초기 세팅` 의 4번. 또는 직접 `gh auth login --hostname github.com --web` |
| 무엇이 문제인지 모르겠음 | `세팅 점검` 결과를 보여 준다 |

## 되돌리기

세팅은 이 클론과 이 PC 에만 영향을 준다. 훅을 끄려면 `git config --unset core.hooksPath`, GitHub 로그인을 풀려면 `gh auth logout --hostname github.com`.
설치한 프로그램은 `winget uninstall` / `brew uninstall` 로 지운다.
