---
name: setup
description: "처음 클론한 뒤 작업 환경을 맞추거나(`초기 세팅`) 맞춰졌는지 확인한다(`세팅 점검`). 이 두 명령을 받았을 때, 또는 도구·로그인·훅·의존성이 빠져 커밋·푸시·PR 이 막혔을 때 사용."
---

# Setup

사람이 보는 설명은 `devdocs/runbooks/onboarding.md` 다.
Git·AI 도구 설치와 클론은 이 스킬 전에 사람이 끝냈다고 본다. Windows 에서 `sh` 는 Git 에 딸린 Git Bash 의 것을 쓴다.

## 세팅 점검

`sh scripts/doctor.sh` 를 실행하고 출력을 그대로 보여 준다. **아무것도 고치지 않는다.**
✗ 가 있으면 "`초기 세팅` 으로 이어서 진행할 수 있습니다" 를 덧붙인다.

## 초기 세팅

`초기 세팅` 명령을 받은 것을 아래 설정을 바꾸는 동의로 본다(`AGENTS.md` §1). 프로그램 설치만 따로 확인받는다.
다시 받아도 처음부터 안전하게 돈다. 점검에서 ✓ 인 항목은 건너뛴다.

1. **점검**: `sh scripts/doctor.sh` 로 무엇이 빠졌는지 본다.
2. **프로그램 설치** (Node·GitHub CLI 중 ✗ 인 것만)
   - 설치할 목록과 명령(점검 출력의 `→` 줄)을 보여 주고, 사용자가 "네" 하면 설치한다. Windows 는 `winget`, macOS 는 `brew` 다.
   - `winget`·`brew` 가 없으면 설치하지 말고 공식 페이지를 안내한다: Node `https://nodejs.org`, GitHub CLI `https://cli.github.com`. 다른 출처에서 내려받지 않는다.
   - 설치한 뒤 명령을 찾지 못하면(Windows 는 이미 열린 셸에 PATH 가 반영되지 않는다) 멈추고, "AI 도구를 완전히 껐다 켠 뒤 다시 `초기 세팅`" 이라고 안내한다.
3. **설정** (✗ 인 것만, 이 순서로)
   - `git config core.hooksPath .githooks`
   - `npm ci --engine-strict` (저장소 루트). 실패하면 출력으로 원인을 나눈다.
     - `EBADENGINE`·`Unsupported engine`: Node 가 `package.json` 의 `engines` 범위 밖이다(권장 메이저는 `.nvmrc`). 범위 안의 버전을 설치하도록 안내한다.
     - `package-lock.json` 이 없다는 오류: 아직 lock 파일이 없는 초기 상태다. `npm install` 로 한 번 만든 뒤 lock 파일을 커밋 대상에 넣는다.
     - 그 밖: 출력을 보여 주고 멈춘다.
   - Windows 에서 PowerShell 을 쓰는 사람이면 `git config alias.check '!sh scripts/check.sh'` 도 실행한다(`AGENTS.md` §1).
4. **GitHub 로그인** (✗ 이면. origin 이 아직 없다는 `!` 경고면 건너뛴다 — 원격은 사용자가 정한다)
   - `gh auth login --hostname github.com --web --git-protocol https` 를 **백그라운드로** 실행한다. 승인될 때까지 끝나지 않는다. 호스트는 점검 출력의 것을 쓴다(이 저장소는 github.com).
   - 출력의 한 번 쓰는 코드(`One-time code (XXXX-XXXX)`)와 주소(`https://github.com/login/device`)를 사용자에게 알린다. 비대화형 셸에서는 브라우저가 자동으로 열리지 않으므로 사용자가 주소를 직접 연다.
   - 명령이 끝나면 `gh auth status --hostname github.com` 으로 확인한다. 코드가 만료됐으면 다시 실행한다.
   - 에이전트 셸에서 실행할 수 없으면 같은 명령을 사용자가 자기 터미널에서 실행하도록 안내한다.
   - 토큰을 입력하거나 출력하지 않는다(`--with-token` 을 쓰지 않는다).
5. **마무리**: `sh scripts/doctor.sh` 를 다시 실행해 결과를 보여 준다.
   사람이 할 일(로그인 승인)이 남았으면 그 목록과 "끝나면 `세팅 점검`" 을 알린다.
