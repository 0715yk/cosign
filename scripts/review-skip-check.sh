#!/bin/sh
# 지금 스테이징된 변경이 reviewer 검수를 생략해도 되는 변경인지 확인한다.
# (커밋 메시지가 "Review: SKIP" 일 때 scripts/verify-commit-msg.sh 가 호출)
#
# 왜 (2026-11-11, 원 하네스에서 가져옴, ADR 0001): 생략 조건이 "오탈자만 고친 문서"처럼 글로만 있어서, 한쪽으로는 한 줄짜리 문서 수정에도
# 검수 한 번(새 컨텍스트에 규칙·기준표·diff 를 다시 싣는 비용)이 나갔고, 다른 쪽으로는 사유만 적으면
# 코드 변경도 생략으로 통과했다. 생략 가능 여부를 사유 문장이 아니라 경로와 크기로 정한다.
# 조건은 .agents/skills/review-loop/SKILL.md 의 "리뷰 생략" 절과 짝이다. 한쪽을 바꾸면 같은 커밋에서 다른 쪽도 바꾼다.
#
# 사용: sh scripts/review-skip-check.sh
set -eu

cd "$(dirname "$0")/.."
SKIP_MAX_LINES=30

# 경로에 한글 등이 있어도 따옴표·이스케이프 없이 출력되게 한다.
# 허용: 문서(devdocs/, worklog/, 저장소 루트의 README*)와 생성물(.claude/skills, .claude/agents).
# 생성물의 원본(.agents/)이 함께 바뀌었으면 그 경로가 허용 목록에 없어 여기서 걸린다.
ALLOWED='^(devdocs/|worklog/|README|\.claude/skills/|\.claude/agents/)'
#
# 왜 (2026-11-11): --no-renames 를 빼지 말 것. rename 감지가 켜져 있으면 옮긴 파일의 출발 경로가
# 목록에 나오지 않아, 코드 파일을 devdocs/ 로 옮기는(= 코드에서 지우는) 변경이 생략으로 통과한다.
bad="$(git -c core.quotepath=false diff --cached --no-renames --name-only | grep -Ev "$ALLOWED" || true)"
if [ -n "$bad" ]; then
    echo "✗ 리뷰를 생략할 수 없는 경로가 스테이징돼 있습니다 — reviewer 검수를 받으세요 (review-loop 스킬)"
    printf '%s\n' "$bad" | sed 's/^/    /'
    echo "  생략은 devdocs/·worklog/·README 와 생성물(.claude/skills, .claude/agents)만 바뀐 변경에만 허용됩니다"
    exit 1
fi

# 생성물(색인, .claude 사본)은 줄 수에 넣지 않는다. 바이너리("-")는 셀 수 없으므로 상한을 넘긴 것으로 친다.
lines="$(git -c core.quotepath=false diff --cached --no-renames --numstat -- devdocs worklog 'README*' ':!worklog/INDEX.md' \
    | awk -v max="$SKIP_MAX_LINES" '{ if ($1 == "-") n += max + 1; else n += $1 + $2 } END { print n + 0 }')"
if [ "$lines" -gt "$SKIP_MAX_LINES" ]; then
    echo "✗ 문서 변경이 ${lines}줄입니다 (리뷰 생략 상한 ${SKIP_MAX_LINES}줄) — reviewer 검수를 받으세요"
    exit 1
fi
