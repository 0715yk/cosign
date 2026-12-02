#!/bin/sh
# 커밋 메시지 양식 검사 (commit-msg 훅이 호출).
#
# 왜 (2026-11-10): 이 저장소는 주로 AI 에이전트가 개발하고 PR 리뷰가 없다.
# 커밋 메시지의 "유의사항" 이 다음 작업자로의 인수인계 채널이고,
# "Review" 꼬리줄이 reviewer 판정을 거쳤는지의 기록이다. 둘 다 빠지지 않게 강제한다.
# "Author-Model"·"Reviewer-Model" 꼬리줄(만든·검수한 모델)도 강제한다 — 아래 해당 검사의 주석 참고.
#
# 사용: sh scripts/verify-commit-msg.sh <메시지 파일>
set -eu

FILE="${1:?메시지 파일 경로가 필요합니다}"
TYPES='feat|fix|refactor|docs|test|chore|style|perf|build|ci|revert'

# CR 제거는 tr 로 한다(sed 의 \r 은 POSIX 가 아니라 BSD sed 에서 다르게 동작한다).
# 줄 머리 공백도 지운다: AGENTS.md 의 예시가 목록 안에 들여쓰기돼 있어 그대로 복사해도 통과해야 한다.
#
# 왜 (2026-11-10): `git commit -v` 는 가위선(">8") 아래에 diff 를 붙인 채로 이 훅을 부른다.
# 가위선부터 끝까지를 먼저 버리지 않으면, diff 문맥 줄에 들어 있는 "유의사항:"·"Review:" 가
# 필수 줄로 인정돼 본문에 두 줄이 없는 메시지가 통과한다. 가위선 삭제를 빼거나 뒤로 옮기지 말 것.
#
# 왜 (2026-11-11): "#" 로 시작하는 줄은 지우지 않고 그대로 검사한다. git 은 `-F`·`-m` 커밋에서는
# 주석 줄을 지우지 않으므로, 여기서 지우고 검사하면 "# 아무 말" 을 첫 줄에 둔 메시지가
# 양식에 맞는 것으로 통과하고 실제 커밋 제목은 양식을 벗어난다. 주석 줄은 어느 필수 줄 양식에도 맞지 않는다.
SCISSORS=' ------------------------ >8 ------------------------$'
msg="$(tr -d '\r' < "$FILE" | sed "/$SCISSORS/,\$d" | sed 's/^[[:space:]]*//')"
first="$(printf '%s\n' "$msg" | sed -n '/./{p;q;}')"

# git 이 자동으로 만드는 메시지만 양식 검사를 건너뛴다(AGENTS.md §4 의 예외와 짝).
# 제목만 흉내 낸 것은 건너뛰지 않는다: **실제로 그 작업 중**일 때만이다.
# - 병합: 제목이 "Merge " 로 시작하고 MERGE_HEAD 가 있을 때.
# - 되돌리기: 제목이 'Revert "' 로 시작하고 REVERT_HEAD 가 있을 때
#   (`git revert --no-commit` 뒤의 커밋, 충돌 해결 뒤의 `git revert --continue`).
#   git 2.34 에서 충돌 없는 `git revert` 는 이 훅을 부르지 않는 것을 확인했다(2026-11-11).
in_progress() {
    git rev-parse -q --verify "$1" >/dev/null 2>&1
}
case "$first" in
    "Merge "*)
        if in_progress MERGE_HEAD; then
            exit 0
        fi
        ;;
    'Revert "'*)
        if in_progress REVERT_HEAD; then
            exit 0
        fi
        ;;
esac

fail=0

if ! printf '%s\n' "$first" | grep -Eq "^($TYPES)(\([^)]+\))?!?: .+"; then
    echo "✗ 첫 줄 양식: type(scope): 제목   (type: $TYPES)"
    echo "  현재: $first"
    fail=1
fi

if ! printf '%s\n' "$msg" | grep -Eq '^유의 ?사항: *[^ ]'; then
    echo "✗ '유의사항: ...' 줄이 없습니다 (없으면 '유의사항: 없음')"
    fail=1
fi

# 왜 (2026-11-11): 판정·모델 기록은 한글 키 줄("리뷰:", "에이전트:")이었는데 git 이 trailer 로 인식하지 못해
# `git log --format='%(trailers:key=Reviewer-Model)'` 로 뽑을 수 없었고, 그 줄에 바로 붙인
# Co-Authored-By 도 함께 무시됐다. 그래서 ASCII 키 꼬리줄로 바꾸고, 값을 git 의 trailer 파서로 읽는다.
# 파서가 읽지 못하는 자리(마지막 문단이 아니거나 trailer 가 아닌 줄과 섞인 문단)에 적은 것은 없는 것으로 본다.
trailers="$(printf '%s\n' "$msg" | git interpret-trailers --parse)"
trailer() {
    printf '%s\n' "$trailers" | sed -n "s/^$1:[[:space:]]*//p" | sed -n '1p' | sed 's/[[:space:]]*$//'
}
review="$(trailer Review)"
author_model="$(trailer Author-Model)"
reviewer_model="$(trailer Reviewer-Model)"

case "$review" in
    PASS*) verdict=PASS ;;
    SKIP*) verdict=SKIP ;;
    *)     verdict="" ;;
esac
if ! printf '%s\n' "$review" | grep -Eq '^(PASS|SKIP) *\([^ )].*\)$'; then
    echo "✗ 'Review: PASS (기준표, ...)' 또는 'Review: SKIP (사유)' 꼬리줄이 없습니다"
    fail=1
fi

# 왜 (2026-11-11): 나중에 버그를 추적할 때 어떤 모델이 만들고 어떤 모델이 검수했는지를
# git log 만으로 알 수 있게 한다. 값은 자기 신고라 진위는 확인할 수 없지만,
# reviewer 값은 아래에서 리포트의 "모델:" 줄과 대조해 두 기록이 어긋나지 않게 한다.
model_ok() {
    printf '%s\n' "$1" | grep -Eq '^[^[:space:]]+$'
}
if ! model_ok "$author_model" || ! model_ok "$reviewer_model"; then
    echo "✗ 'Author-Model: <모델>' 과 'Reviewer-Model: <모델>' 꼬리줄이 없거나 값이 비었거나 공백이 있습니다"
    echo "  (사람이 짰으면 Author-Model: 사람, 리뷰 생략이면 Reviewer-Model: 없음)"
    fail=1
elif [ "$verdict" = "SKIP" ] && [ "$reviewer_model" != "없음" ]; then
    echo "✗ 리뷰를 생략했으면 Reviewer-Model: 없음 이어야 합니다 (현재: $reviewer_model)"
    fail=1
fi

if [ "$fail" -ne 0 ]; then
    echo
    echo "양식은 AGENTS.md §4 참고. 꼬리줄은 빈 줄 뒤의 마지막 문단에 꼬리줄끼리만 모아 적습니다."
    echo "메시지는 .commit-msg.txt 에 쓰고 git commit -F .commit-msg.txt"
    exit 1
fi

# "Review: PASS" 는 선언만으로 통과하지 않는다. reviewer 리포트와 대조한다.
# "Review: SKIP" 도 선언만으로 통과하지 않는다. 생략이 허용되는 변경인지 스테이징 내용으로 확인한다.
if [ "$verdict" = "PASS" ]; then
    # "PASS (code, tests)" 에서 괄호 안의 기준표 목록만 꺼내 리포트의 "기준표:" 줄과 대조하게 넘긴다.
    criteria="$(printf '%s\n' "$review" | sed 's/^PASS *(\(.*\))$/\1/')"
    sh "$(dirname "$0")/verify-review-report.sh" "$reviewer_model" "$criteria"
else
    sh "$(dirname "$0")/review-skip-check.sh"
fi
