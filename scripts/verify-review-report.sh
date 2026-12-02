#!/bin/sh
# reviewer 리포트가 있고, PASS 이고, 지금 커밋하려는 내용을 검수한 것인지 확인한다.
# (커밋 메시지가 "Review: PASS" 일 때 scripts/verify-commit-msg.sh 가 호출)
#
# 왜 (2026-11-10): 커밋 메시지의 판정 줄("Review: PASS")만으로는 리뷰가 실제로 돌았는지 알 수 없었다.
# 리뷰 없이 줄만 적는 것과, 검수 뒤에 고치고 재검수 없이 커밋하는 것을 둘 다 막는다.
# 리포트의 "판정:"·"기준표:"·"트리:"·"모델:" 줄 양식은 .agents/agents/reviewer.md 의 출력 양식과 짝이다.
# 한쪽을 바꾸면 같은 커밋에서 다른 쪽도 바꾼다(scripts/selftest.sh 가 대조한다).
#
# 사용: sh scripts/verify-review-report.sh [커밋 메시지의 reviewer 모델] [커밋 메시지의 기준표 목록]
#       모델을 주면 리포트의 첫 "모델:" 줄과 같은지도 확인한다.
#       기준표 목록(예: "code, tests")을 주면 리포트의 첫 "기준표:" 줄과 같은지도 확인한다(순서는 상관없다).
set -eu
EXPECTED_MODEL="${1:-}"
EXPECTED_CRITERIA="${2:-}"

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
REPORT="_workspace/review-report.md"

if [ ! -f "$REPORT" ]; then
    echo "✗ $REPORT 가 없습니다 — reviewer 검수를 먼저 받으세요 (review-loop 스킬)"
    exit 1
fi

report="$(tr -d '\r' < "$REPORT")"

# 판정도 트리도 **첫 번째 `판정:`·`트리:` 줄만** 본다. 그 줄이 양식에 안 맞으면 거부하고,
# 리포트 본문(수정 지시·인용)에 있는 같은 모양의 줄은 보지 않는다.
verdict="$(printf '%s\n' "$report" | sed -n 's/^판정: *//p' | sed -n '1p' | sed 's/ *$//')"
if [ "$verdict" != "PASS" ]; then
    echo "✗ $REPORT 의 판정이 PASS 가 아닙니다 — REDO 상태로는 커밋하지 않습니다"
    exit 1
fi

reviewed="$(printf '%s\n' "$report" | sed -n 's/^트리: *//p' | sed -n '1p' | sed 's/ *$//')"
if ! printf '%s\n' "$reviewed" | grep -Eq '^[0-9a-f]{40,64}$'; then
    echo "✗ $REPORT 의 첫 '트리:' 줄이 없거나 해시가 아닙니다"
    exit 1
fi

if [ -n "$EXPECTED_MODEL" ]; then
    reported_model="$(printf '%s\n' "$report" | sed -n 's/^모델: *//p' | sed -n '1p' | sed 's/ *$//')"
    if [ -z "$reported_model" ]; then
        echo "✗ $REPORT 에 '모델:' 줄이 없습니다"
        exit 1
    fi
    if [ "$reported_model" != "$EXPECTED_MODEL" ]; then
        echo "✗ 커밋 메시지의 Reviewer-Model 과 리포트의 모델이 다릅니다"
        echo "  메시지: $EXPECTED_MODEL"
        echo "  리포트: $reported_model"
        exit 1
    fi
fi

# 왜 (2026-11-12): 판정·트리·모델만 대조하고 기준표는 보지 않아서, 리포트는 docs 로 검수했는데 커밋에는
# "PASS (harness, tests)" 라고 적어도 통과했다. 기록이 실제 검수와 같도록 목록을 대조하고,
# 바뀐 경로만 봐도 필요한 기준표(scripts/review-required-criteria.sh)가 리포트에 빠져 있으면 거부한다.
# normalize: 쉼표로 나눈 이름을 한 줄에 하나씩, 앞뒤 공백 없이, 정렬해서 낸다.
normalize() {
    printf '%s\n' "$1" | tr ',' '\n' | sed 's/^[[:space:]]*//; s/[[:space:]]*$//' | sed '/^$/d' | sort -u
}
reported_criteria="$(normalize "$(printf '%s\n' "$report" | sed -n 's/^기준표: *//p' | sed -n '1p')")"
if [ -z "$reported_criteria" ]; then
    echo "✗ $REPORT 에 '기준표:' 줄이 없거나 비었습니다"
    exit 1
fi
if [ -n "$EXPECTED_CRITERIA" ] && [ "$(normalize "$EXPECTED_CRITERIA")" != "$reported_criteria" ]; then
    echo "✗ 커밋 메시지의 Review 기준표와 리포트의 기준표가 다릅니다 — 리포트의 '기준표:' 줄을 그대로 옮기세요"
    echo "  메시지: $(normalize "$EXPECTED_CRITERIA" | tr '\n' ' ')"
    echo "  리포트: $(printf '%s\n' "$reported_criteria" | tr '\n' ' ')"
    exit 1
fi
missing=""
for need in $(sh scripts/review-required-criteria.sh); do
    if ! printf '%s\n' "$reported_criteria" | grep -qx "$need"; then
        missing="$missing $need"
    fi
done
if [ -n "$missing" ]; then
    echo "✗ 바뀐 경로에 필요한 기준표가 검수에서 빠졌습니다:$missing — 그 기준표를 넣어 다시 검수받으세요"
    exit 1
fi

current="$(sh scripts/review-tree.sh)"
if [ "$reviewed" != "$current" ]; then
    echo "✗ 검수받은 내용과 커밋하려는 내용이 다릅니다 — 다시 검수받으세요"
    echo "  리포트: $reviewed"
    echo "  현재:   $current"
    exit 1
fi
