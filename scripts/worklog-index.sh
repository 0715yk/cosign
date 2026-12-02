#!/bin/sh
# worklog/*.md 의 frontmatter 로 worklog/INDEX.md 를 만든다.
#
# 왜 (2026-11-10): worklog 를 한 파일에 쌓으면 매 작업마다 전체를 읽게 되고
# 병렬 작업에서 충돌한다. 항목당 파일 1개로 두고, 에이전트는 이 색인만 읽는다.
#
# 사용: sh scripts/worklog-index.sh          INDEX.md 재생성
#       sh scripts/worklog-index.sh --check  최신 여부만 검사 (불일치 시 exit 1)
#       두 경우 모두 파일명·frontmatter 양식을 먼저 검사한다 (어긋나면 exit 1)
set -eu

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
MODE="${1:-}"
OUT="worklog/INDEX.md"

generate() {
    echo "# Worklog 색인"
    echo
    echo "> 자동 생성 파일이다. 직접 고치지 말고 \`sh scripts/worklog-index.sh\` 를 실행한다."
    echo "> 작업 전에 이 색인을 읽고, 건드릴 영역과 관련된 항목만 연다."
    echo
    found=0
    for f in $(ls worklog/[0-9]*.md 2>/dev/null | sort -r); do
        found=1
        awk -v file="$(basename "$f")" '
            { sub(/\r$/, "") }
            NR == 1 && $0 != "---" { exit }
            NR > 1 && $0 == "---" { exit }
            /^title:/ { sub(/^title:[ \t]*/, ""); title = $0 }
            /^type:/  { sub(/^type:[ \t]*/, "");  type = $0 }
            /^area:/  { sub(/^area:[ \t]*/, "");  area = $0 }
            END {
                if (title == "") title = "(제목 없음)"
                if (type == "") type = "?"
                if (area == "") area = "?"
                printf "- %s · `%s` · `%s` — [%s](%s)\n", substr(file, 1, 10), type, area, title, file
            }
        ' "$f"
    done
    if [ "$found" -eq 0 ]; then
        echo "(아직 항목 없음)"
    fi
}

# 왜 (2026-11-10): 날짜로 시작하지 않는 파일은 색인에서 조용히 빠지고, frontmatter 가 빈 항목은
# "?" 로 색인된 채 통과했다. 색인으로 찾을 수 없는 항목은 없는 것과 같으므로 양식을 여기서 막는다.
# type 에 decision 이 없는 것은 의도다: 설계 결정은 worklog 가 아니라 devdocs/decisions/ 의 ADR 에 쓴다.
validate() {
    bad=0
    for f in worklog/*.md; do
        [ -e "$f" ] || continue
        name="$(basename "$f")"
        case "$name" in
            INDEX.md|_template.md) continue ;;
        esac
        if ! printf '%s\n' "$name" | grep -Eq '^[0-9]{4}-[0-9]{2}-[0-9]{2}-[a-z0-9]+(-[a-z0-9]+)*\.md$'; then
            echo "✗ $f: 파일명은 YYYY-MM-DD-슬러그.md (슬러그는 영문 소문자·숫자·하이픈)"
            bad=1
            continue
        fi
        missing="$(awk '
            { sub(/\r$/, "") }
            NR == 1 && $0 != "---" { exit }
            NR > 1 && $0 == "---" { exit }
            /^title:[ \t]*[^ \t]/ { t = 1 }
            /^type:[ \t]*(incident|gotcha|ops)[ \t]*$/ { y = 1 }
            /^area:[ \t]*[^ \t]/  { a = 1 }
            END {
                if (!t) printf " title"
                if (!y) printf " type(incident|gotcha|ops)"
                if (!a) printf " area"
            }
        ' "$f")"
        if [ -n "$missing" ]; then
            echo "✗ $f: frontmatter 에 없거나 잘못된 값 —$missing"
            bad=1
        fi
    done
    return "$bad"
}

validate

if [ "$MODE" = "--check" ]; then
    tmp="$(mktemp)"
    generate > "$tmp"
    if ! diff -q "$tmp" "$OUT" >/dev/null 2>&1; then
        rm -f "$tmp"
        echo "✗ $OUT 가 최신이 아닙니다 — sh scripts/worklog-index.sh 실행 필요"
        exit 1
    fi
    rm -f "$tmp"
else
    generate > "$OUT"
    echo "✓ $OUT 갱신"
fi
