# PR 생성

`SKILL.md`의 생성 요청을 받았을 때만 읽는다. GitHub 변수 `<HOST>`, `<REPO>`(HOST/OWNER/REPO), `<OWNER/REPO>`는 확인한 origin 값이다.

## 1. 변경과 브랜치

1. `git status --short --branch`, staged/unstaged diff, 미추적 파일, `git log`, `git remote -v`를 확인한다. 이번 작업과 무관한 변경·비밀값·생성물을 구분한다. 범위가 불명확하면 그 파일만 묻고 삭제·자동 stash하지 않는다.
2. 원격을 fetch하고 현재 브랜치의 열린 PR과 main 대비 커밋을 확인한다. 같은 작업의 열린 PR이 있으면 갱신한다. 이미 머지/폐기된 PR은 다시 열지 않고 새 작업 브랜치를 만든다.
3. 브랜치는 아래와 같이 정한다. `work-start`가 만든 브랜치가 있으면 그것을 쓰고, 없으면 `feat/<주제>`, `fix/<주제>`, `docs/<주제>` 로 직접 짓는다. main에 커밋/푸시하지 않는다.
   - **main에서 변경 중**: 먼저 새 브랜치로 변경을 보존한다(`git switch -c <브랜치>`). 깨끗한 main이면 먼저 `git pull --ff-only` 후 분기한다.
   - **이번 작업 전용 브랜치**: 그대로 쓴다. 아직 PR이 없다는 이유로 브랜치를 또 만들지 않는다.
   - **다른 PR을 기다리는 브랜치에서 새 작업**: 깨끗하면 main을 최신화하고 새 브랜치로 분기한다. 변경이 있으면 보존한 상태에서 별도 작업공간으로 필요한 변경만 옮긴다. 플랫폼에 worktree 도구가 있으면 그 도구를 사용한다. 이전 PR 커밋을 새 PR에 섞지 않는다.
   - **main에 이번 작업의 로컬 커밋이 이미 있음 / detached HEAD**: 커밋을 새 브랜치로 보존한다. main을 강제 reset하지 않는다. 관련 없는 커밋이 섞였으면 새 작업공간에서 필요한 커밋만 옮기고 이력을 확인한다.
4. `git diff origin/main...HEAD`와 미커밋 변경을 합쳐 최종 범위를 확인한다. main이 앞서 있으면 내용을 확인한 뒤 작업 브랜치에 merge로 반영하고 검증한다. 기존 커밋의 rebase/amend·강제 푸시는 별도 지시 없이 하지 않는다. 충돌의 의미가 불명확할 때만 묻는다.

## 2. 검수·커밋·푸시

- 변경에 맞는 지침을 따르고, 필요한 수정·테스트·기록을 마친다. 커밋할 파일을 명시해서 스테이징한다.
- `review-loop`로 fast 게이트와 별도 reviewer의 PASS를 받는다. 이미 같은 스테이징 트리에 유효한 PASS가 있으면 재사용한다. 내용이 바뀌면 다시 검수한다.
- PASS 후 요약을 알리고 `AGENTS.md` §4 양식으로 커밋한다. **PR 생성 요청이 커밋·푸시 승인이다.** 별도의 “커밋할까요?”로 멈추지 않는다.
- 이미 커밋된 변경만 있으면 새 빈 커밋을 만들지 않는다. 커밋들의 검수 근거를 확인하고, 없으면 전체 PR diff를 독립 검수한다(reviewer에게 범위를 명시하고 결과는 기존 `_workspace/review-report.md` 양식으로 남긴다. 이 검수는 과거 커밋의 증명을 소급해 만들지 않으며 이력도 바꾸지 않는다).
- 깨끗한 작업 트리에서 `sh scripts/check.sh full`을 통과시키고 현재 브랜치를 `git push -u origin <브랜치>`로 푸시한다. pre-push가 같은 full 검사를 실행하면 그 성공 결과로 대신한다. 훅을 우회하지 않는다.
- 원격 브랜치 SHA가 로컬 HEAD와 같은지 확인한다. 추적 없는 파일·스테이징 변경이 남으면 완료로 간주하지 않는다. diff가 비어 있으면 PR을 만들지 않는다.

## 3. PR

1. base `main`·같은 head의 열린 PR을 조회한다(`gh pr list -R <REPO> --state open --base main --head <브랜치> --json number,url,headRefName`). 존재하면 본문·제목을 현재 최종 변경에 맞게 갱신한다. 관계없는 PR이면 쓰지 않는다.
2. `SKILL.md`의 짧은 본문을 작성한다. 새 PR은 다음처럼 만든다. 제목·본문을 진행 메시지로 보여주되 재승인은 묻지 않는다.

   ```sh
   gh pr create -R <REPO> --base main --head <브랜치> --title '<제목>' --body-file _workspace/pr-body.md
   ```

3. 성공 응답 또는 원격 조회로 PR URL·base·head SHA를 확인한다. 생성 응답이 유실됐으면 같은 base/head PR을 조회한 후 이어간다. 번호를 추측해서 만들지 않는다.
4. **리뷰어는 요청하지 않는다.** 1인 개인 프로젝트라 지정 리뷰어가 없다. 사용자가 "리뷰어 <로그인>" 을 함께 말했을 때만 `gh pr edit -R <REPO> <번호> --add-reviewer <login>` 으로 그 사람을 넣고 `--json reviewRequests` 로 확인한다. 자기 자신은 리뷰어로 넣을 수 없다. 팀 승인은 머지 조건이 아니다.
5. PR URL·검증 결과를 보고한다. 현재 플랫폼에 PR 연결 도구가 있으면 작업에 연결한다. 이 단계에서는 PR을 머지하지 않는다.
