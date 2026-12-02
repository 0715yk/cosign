#!/bin/sh
# 지금 스테이징된 경로만 보고도 정해지는 기준표를 한 줄에 하나씩 출력한다. (scripts/verify-review-report.sh 가 호출)
#
# 왜 (2026-11-12, 원 하네스에서 가져옴, ADR 0001): 어떤 기준표로 검수할지는 review-loop 스킬의 표를 보고 에이전트가 골랐고, 훅은 그 선택을
# 확인하지 않았다. 그래서 훅 스크립트를 고친 변경을 docs 기준표로만 검수받아도 커밋됐다.
# 경로만으로 정해지는 최소한은 여기서 계산해 빠지지 않게 한다.
# "버그 수정이면 tests" 처럼 판단이 필요한 것은 여기서 정할 수 없다. 그것은 reviewer 의 라우팅 보정이 맡는다.
# 아래 경로는 .agents/skills/review-loop/SKILL.md 의 라우팅 표와 짝이다. 한쪽을 바꾸면 같은 커밋에서 다른 쪽도 바꾼다.
#
# 사용: sh scripts/review-required-criteria.sh
set -eu

cd "$(dirname "$0")/.."
# --no-renames: 옮긴 파일의 출발 경로도 목록에 나오게 한다(scripts/review-skip-check.sh 와 같은 이유).
paths="$(git -c core.quotepath=false diff --cached --no-renames --name-only)"

TEST_FILE='\.test\.(ts|tsx|js|jsx|mjs)$'

touched() {
    printf '%s\n' "$paths" | grep -Eq "$1"
}

# 테스트 파일을 뺀 경로 중에 일치하는 것이 있으면 참.
touched_non_test() {
    printf '%s\n' "$paths" | grep -Ev "$TEST_FILE" | grep -Eq "$1"
}

if touched '^(AGENTS\.md|CLAUDE\.md|\.agents/|\.codex/|\.githooks/|scripts/|\.gitignore|\.gitattributes|\.claude/settings\.json)'; then
    echo harness
fi
# docs/ 는 제품 문서(기획·용어)다. 검수는 docs 기준표로 받되, 리뷰 생략(review-skip-check.sh)은 허용하지 않는다(내용 무게가 크다).
if touched '^(devdocs/|worklog/|README|docs/)'; then
    echo docs
fi
if touched_non_test '^(src/|contracts/|next\.config\.ts$|eslint\.config\.mjs$|tsconfig\.json$|vitest\.config\.mts$|postcss\.config\.mjs$|components\.json$|package\.json$)'; then
    echo code
fi
if touched "^(src/.*${TEST_FILE}|e2e/)"; then
    echo tests
fi
# 화면은 src/ 아래 모든 .tsx(테스트 제외)와 디자인 토큰 파일이다. 토큰 파일은 색 대비·포커스 표시를 바꾸므로 함께 본다.
if touched_non_test '^(src/.*\.tsx$|src/app/globals\.css$)'; then
    echo accessibility
fi
