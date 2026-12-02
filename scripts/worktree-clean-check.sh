#!/bin/sh
# 게이트가 검사하는 내용(작업 폴더)과 실제로 커밋·푸시되는 내용이 같은지 확인한다. (scripts/check.sh 가 호출)
#
# 왜 (2026-11-12): 게이트는 작업 폴더의 파일로 테스트를 돌리고, 커밋에는 스테이징된 내용이 들어간다.
# 둘이 다르면 검사한 것과 커밋되는 것이 달라진다. 실제로 깨진 코드를 스테이징한 뒤 작업 파일만 되돌리면
# "앱 변경 없음" 으로 검사를 건너뛰고 깨진 코드가 커밋됐다. 새 파일을 git add 하지 않은 경우도 같다
# (작업 폴더에서는 테스트가 통과하지만 커밋에는 그 파일이 없다).
# 커밋하지 않을 변경은 치워 두고(git stash -u) 검사한다. 커밋하지 않을 파일이 계속 필요하면 .gitignore 에 넣는다.
#
# 사용: sh scripts/worktree-clean-check.sh fast   스테이징된 내용 = 작업 폴더
#       sh scripts/worktree-clean-check.sh full   마지막 커밋 = 스테이징된 내용 = 작업 폴더 (푸시되는 것은 커밋이다)
set -eu

cd "$(dirname "$0")/.."
MODE="${1:-fast}"
git rev-parse --is-inside-work-tree >/dev/null 2>&1 || exit 0

fail=0
report() {
    echo "✗ $1"
    printf '%s\n' "$2" | sed 's/^/    /'
    fail=1
}

unstaged="$(git -c core.quotepath=false diff --name-only)"
if [ -n "$unstaged" ]; then
    report "스테이징하지 않은 변경이 있습니다 (검사하는 내용과 커밋되는 내용이 달라집니다):" "$unstaged"
fi

untracked="$(git -c core.quotepath=false ls-files --others --exclude-standard)"
if [ -n "$untracked" ]; then
    report "git add 하지 않은 새 파일이 있습니다:" "$untracked"
fi

if [ "$MODE" = "full" ] && git rev-parse -q --verify HEAD >/dev/null 2>&1; then
    staged="$(git -c core.quotepath=false diff --cached --name-only)"
    if [ -n "$staged" ]; then
        report "커밋하지 않은 스테이징 내용이 있습니다 (푸시되는 것은 커밋된 내용입니다):" "$staged"
    fi
fi

if [ "$fail" -ne 0 ]; then
    echo "  커밋할 것이면 git add, 아니면 git stash -u 로 치운 뒤 다시 실행하세요"
    exit 1
fi
