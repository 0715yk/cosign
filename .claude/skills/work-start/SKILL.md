---
name: work-start
description: "작업을 시작할 브랜치로 옮긴다. '작업 시작 <주제>'(예: '작업 시작 래퍼 프로필 화면') 명령을 받았을 때 사용. main 을 최신화하고 feat/·fix/·docs/ 브랜치를 만든다."
---

# Work Start

작업은 이 명령으로 시작한다. 만든 브랜치를 `PR 생성` 이 그대로 쓴다. 이 저장소에는 이슈 트래커가 없다. 브랜치 이름은 주제로만 짓는다.

| 명령 | 브랜치 |
|---|---|
| `작업 시작 <주제>` | `feat/<주제를 줄인 영어 kebab-case>` · 버그 수정이면 `fix/` · 문서만이면 `docs/` |

1. **명령 읽기**: `작업 시작` 뒤가 주제다. 주제가 없으면 묻는다. 주제를 지어내지 않는다.
2. **작업 트리 확인**: `git status --porcelain` 이 비어 있지 않으면 멈추고, 남은 파일과 "먼저 `커밋` 하거나 치워 주세요" 를 알린다. stash·reset 으로 치우지 않는다.
3. **main 최신화**: `git switch main` → `git pull --ff-only`. 실패하면 멈추고 출력을 보여 준다. `origin` 이 아직 없으면(`git remote get-url origin` 실패) pull 은 건너뛰고 그 사실을 알린다.
4. **브랜치**: 주제를 2~4 단어 영어로 줄인다(예: `작업 시작 래퍼 프로필 화면` → `feat/rapper-profile`). 접두어는 위 표.
   - 로컬에 이미 있으면(`git show-ref --verify --quiet refs/heads/<브랜치>`) 새로 만들지 않고 `git switch <브랜치>` 한 뒤, 이어서 작업한다고 알린다. 같은 작업인지 확실하지 않으면 묻는다.
   - 원격에만 있으면(`git ls-remote --exit-code --heads origin <브랜치>`) `git fetch origin <브랜치>` 뒤 `git switch <브랜치>`.
   - 둘 다 없으면 `git switch -c <브랜치>`.
5. **보고**: 지금 브랜치 이름과 다음 순서(작업 → `커밋` 또는 `PR 생성`)를 알린다. `PR 생성` 이 검수·커밋·푸시까지 처리하며, 중간 저장만 필요하면 `커밋` 을 쓴다.
