#!/bin/sh
# 품질 게이트. 훅과 에이전트가 직접 호출한다. CI 게이트는 지금 없다(로컬 훅이 유일한 게이트다. devdocs/decisions/0001-harness-from-asset-market-lab.md).
#
# 왜 (2026-11-10): 검증 명령이 훅·CI·문서에 따로 적혀 있으면 서로 어긋난다.
# 게이트의 내용은 이 파일 하나에만 둔다.
#
# 사용: sh scripts/check.sh fast   커밋 전 — 빠른 검사
#       sh scripts/check.sh full   푸시 전 — 전체 검사
set -eu

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
MODE="${1:-fast}"
# 왜 (2026-12-02): 템플릿 기본값은 150줄이다. 원 하네스와 같은 상한을 쓴다. §3 에 프런트엔드 규칙 묶음을 더해서
# 150줄로는 빠듯하다. 하네스 규칙이 늘어나서 넘는 것이면 devdocs/ 로 내린다.
AGENTS_MAX_LINES=180
MODELS_MAX_AGE_DAYS=90
FILE_MAX_LINES=500
# 500줄 상한의 예외. 공백으로 구분한 sh 패턴(case 문 양식)이다. 응집도 때문에 넘겨야 하는 파일은 여기에 등록한다.
LONG_FILE_ALLOW="*.lock *-lock.json *-lock.yaml *.min.* *.snap *.svg *.csv"

case "$MODE" in
    fast|full) ;;
    *)
        echo "✗ 알 수 없는 모드: $MODE (fast 또는 full)"
        exit 2
        ;;
esac

step() {
    echo "▶ $1"
    shift
    "$@"
}

# 왜 (2026-11-10): Windows(core.filemode=false)에서 스테이징하면 훅이 100644 로 기록된다.
# macOS/Linux 의 git 은 실행 권한 없는 훅을 경고만 하고 건너뛰어 게이트가 조용히 꺼진다.
# 그래서 색인에 기록된 모드를 직접 검사한다. 아직 추적되지 않는 훅은 검사 대상이 아니다.
check_hook_modes() {
    git rev-parse --is-inside-work-tree >/dev/null 2>&1 || return 0
    bad="$(git ls-files -s -- .githooks | awk '$1 != "100755" { print $4 }')"
    if [ -n "$bad" ]; then
        echo "✗ 실행 권한 없이 기록된 훅:"
        echo "$bad" | sed 's/^/    /'
        echo "  고치기: git add --chmod=+x .githooks/*"
        return 1
    fi
}

# 왜 (2026-11-10): AGENTS.md 는 매 세션 통째로 읽힌다. 길어지면 devdocs/ 로 내린다(AGENTS.md §8).
check_agents_length() {
    lines="$(awk 'END { print NR }' AGENTS.md)"
    if [ "$lines" -gt "$AGENTS_MAX_LINES" ]; then
        echo "✗ AGENTS.md 가 ${lines}줄입니다 (상한 ${AGENTS_MAX_LINES}줄) — 상세는 devdocs/ 로 내리고 링크"
        return 1
    fi
}

# 왜 (2026-11-11): 훅은 클론마다 사람이 켜야 하는데, 꺼져 있어도 아무 신호가 없어 커밋 게이트 전체가
# 조용히 빠졌다. CI 에는 훅이 없으므로(CI 환경변수) 거기서는 검사하지 않는다.
check_hooks_enabled() {
    [ -n "${CI:-}" ] && return 0
    git rev-parse --is-inside-work-tree >/dev/null 2>&1 || return 0
    path="$(git config core.hooksPath || true)"
    if [ "${path%/}" != ".githooks" ]; then
        echo "✗ 훅이 활성화돼 있지 않습니다 (core.hooksPath='${path}')"
        echo "  에이전트에게 '초기 세팅' 을 요청하거나 직접 실행: git config core.hooksPath .githooks"
        return 1
    fi
}

# 왜 (2026-11-11): 500줄 상한이 reviewer 의 권고 항목으로만 있어서 기계가 셀 수 있는 것을 사람(모델)이 셌다.
# 추적 중인 텍스트 파일만 센다(`git grep -I` 가 바이너리를 뺀다). 작업 트리 기준이다.
long_file_allowed() {
    # set -f: 패턴이 현재 폴더의 파일 이름으로 펼쳐지지 않게 한다(함수가 서브셸 안에서 불리므로 밖에 영향이 없다).
    set -f
    for pattern in $LONG_FILE_ALLOW; do
        # shellcheck disable=SC2254
        case "$1" in
            $pattern|*/$pattern) return 0 ;;
        esac
    done
    return 1
}
check_file_lengths() {
    git rev-parse --is-inside-work-tree >/dev/null 2>&1 || return 0
    # `git grep -c ''` 는 "경로:줄수" 를 낸다. 빈 파일만 있으면 일치가 없어 exit 1 이므로 실패를 무시한다.
    bad="$( (git -c core.quotepath=false grep -I -c '' || true) \
        | awk -F: -v max="$FILE_MAX_LINES" '$NF > max' \
        | while IFS= read -r entry; do
            long_file_allowed "${entry%:*}" || echo "    ${entry%:*} (${entry##*:}줄)"
        done)"
    if [ -n "$bad" ]; then
        echo "✗ ${FILE_MAX_LINES}줄을 넘는 파일:"
        printf '%s\n' "$bad"
        echo "  쪼개거나, 예외라면 scripts/check.sh 의 LONG_FILE_ALLOW 에 등록"
        return 1
    fi
}

# 왜 (2026-11-11): devdocs/models.md 의 등급 → 모델 표는 플랫폼이 모델을 바꾸면 낡는데, 낡아도 아무 신호가 없었다.
# 낡은 표를 따르면 종료된 모델 이름이 Reviewer-Model 에 적히거나 상위 등급 검수가 실제로는 낮은 모델로 돈다.
# 표의 "기준일:" 이 오래되면 알린다. 표가 낡은 것은 지금 커밋하려는 변경의 결함이 아니므로 막지 않고 경고만 낸다.
# 기준일 줄이 없거나 형식이 어긋나면 이 검사가 조용히 꺼지므로 그 경우는 실패시킨다.
# 날짜 차이는 awk 로 계산한다(`date -d` 는 GNU 전용이라 macOS 에서 동작하지 않는다).
check_models_freshness() {
    stamp="$(tr -d '\r' < devdocs/models.md | sed -n 's/^기준일: *\([0-9]\{4\}-[0-9]\{2\}-[0-9]\{2\}\) *$/\1/p' | sed -n '1p')"
    if [ -z "$stamp" ]; then
        echo "✗ devdocs/models.md 에 '기준일: YYYY-MM-DD' 줄이 없거나 형식이 어긋납니다"
        return 1
    fi
    age="$(awk -v a="$stamp" -v b="$(date +%Y-%m-%d)" '
        # 그레고리력 날짜를 일련번호로 바꾼다(두 날짜의 차이만 쓴다).
        function days(s,    p, y, m, d) {
            split(s, p, "-"); y = p[1] + 0; m = p[2] + 0; d = p[3] + 0
            if (m <= 2) { y -= 1; m += 12 }
            return 365 * y + int(y / 4) - int(y / 100) + int(y / 400) + int((153 * (m - 3) + 2) / 5) + d
        }
        BEGIN { print days(b) - days(a) }')"
    if [ "$age" -gt "$MODELS_MAX_AGE_DAYS" ]; then
        echo "! 모델 등급 표가 ${age}일 전 기준입니다 (기준일 ${stamp}, 상한 ${MODELS_MAX_AGE_DAYS}일) — 커밋은 계속됩니다"
        echo "  에이전트: 작업을 마친 뒤 사용자에게 알리고 devdocs/models.md 의 '표 갱신' 절대로 갱신하세요"
    fi
}

# ── 하네스 자체 검사 (모든 프로젝트 공통) ─────────────────────────────
step "스킬·에이전트 사본 일치" sh scripts/sync-agents.sh --check
step "worklog 색인·양식"      sh scripts/worklog-index.sh --check
step "훅 활성화"               check_hooks_enabled
step "훅 실행 권한"            check_hook_modes
step "커밋 내용 = 작업 폴더"   sh scripts/worktree-clean-check.sh "$MODE"
step "AGENTS.md 길이"          check_agents_length
step "파일 길이"               check_file_lengths
step "모델 표 기준일"          check_models_freshness

# 비교 기준 커밋을 출력한다. fast 는 마지막 커밋, full 은 origin/main 과 갈라진 지점이다.
# 기준을 정할 수 없으면(CI, 저장소 밖, 커밋 없음, origin/main 없음) 실패한다. 호출한 쪽은 그때 검사를 돌린다.
change_base() {
    [ -n "${CI:-}" ] && return 1
    git rev-parse --is-inside-work-tree >/dev/null 2>&1 || return 1
    if [ "$MODE" = "fast" ]; then
        base="HEAD"
    else
        base="$(git merge-base HEAD origin/main 2>/dev/null)" || return 1
    fi
    git rev-parse --verify -q "$base" >/dev/null 2>&1 || return 1
    echo "$base"
}

# changed_since_base <경로...> — 기준 커밋과 작업 트리 사이에 그 경로가 바뀌었으면 참. 기준을 정할 수 없어도 참.
# 작업 트리와 비교해도 되는 것은 위의 "커밋 내용 = 작업 폴더" 검사가 둘이 같다는 것을 먼저 확인하기 때문이다.
changed_since_base() {
    base="$(change_base)" || return 0
    if git diff --quiet "$base" -- "$@" 2>/dev/null; then
        return 1
    fi
    return 0
}

# 왜 (2026-11-10): 자체 테스트는 Windows 에서 수십 초 걸린다. 그래서 커밋 게이트 관련 파일이 바뀌었을 때만 돌린다.
# 왜 (2026-11-11): full 에서 항상 돌렸더니 문서만 고친 푸시도 매번 90초가 걸렸다. 자체 테스트는 게이트를
# 고칠 때 약해지지 않게 하려는 것이므로 full 에서도 바뀌었을 때만 돌린다(devdocs/decisions/0001-harness-from-asset-market-lab.md 의 "물려받은 결정").
# 목록은 selftest.sh 가 읽는 파일 전부다. selftest.sh 가 읽는 파일을 늘리면 여기에도 더한다.
# 왜 (2026-12-02): 기준표 파일(criteria/)도 selftest 가 읽는다(경로로 정해지는 기준표 이름 ↔ 파일 존재 대조). 이전 하네스에서는
# 목록에 빠져 있어 기준표 파일을 지워도 자체 테스트가 돌지 않았다.
SELFTEST_INPUTS="scripts/verify-commit-msg.sh scripts/verify-review-report.sh scripts/review-skip-check.sh scripts/review-prompt.sh scripts/review-tree.sh scripts/review-required-criteria.sh scripts/worktree-clean-check.sh scripts/push-refs-check.sh scripts/selftest.sh .agents/agents/reviewer.md .agents/skills/review-loop/SKILL.md .agents/skills/review-loop/criteria .githooks/commit-msg .githooks/post-commit"
selftest_needed() {
    # shellcheck disable=SC2086
    changed_since_base $SELFTEST_INPUTS
}
if selftest_needed; then
    step "커밋 게이트 자체 테스트" sh scripts/selftest.sh
fi

# 왜 (2026-11-13): 세팅 점검(scripts/doctor.sh)은 임시 저장소를 여러 번 만들어 Windows 에서 20초쯤 걸리므로
# 두 파일 중 하나가 바뀌었을 때만 돌린다.
if changed_since_base scripts/doctor.sh scripts/doctor.test.sh; then
    step "세팅 점검 스크립트 테스트" sh scripts/doctor.test.sh
fi

# ── 프로젝트 검사 ────────────────────────────────────────────────────
# 하나라도 실패하면 전체가 실패한다(set -e).
#
# 왜 (2026-12-02): 문서·하네스만 고치는 작업에서 lint·타입 검사·테스트를 매번 돌리면 커밋이 느려진다.
# 앱에 영향을 주는 경로가 바뀌었을 때만 돌린다. 기준을 정할 수 없으면 돌린다(change_base).
# 앱 테스트는 지금 전부 빠른 테스트로 본다. 커밋 게이트가 수십 초를 넘으면 느린 것을 표시해 full 로 옮긴다.
# contracts/ 는 앞으로 둘 Solidity 자리다(아직 없음). 그 안의 검사(컴파일·테스트)는 생기면 여기에 더한다.
APP_INPUTS="src contracts package.json package-lock.json tsconfig.json next.config.ts eslint.config.mjs vitest.config.mts postcss.config.mjs components.json"

require_node_modules() {
    if [ ! -d node_modules ]; then
        echo "✗ node_modules 가 없습니다 — 'npm ci --engine-strict' 를 실행하거나 에이전트에게 '초기 세팅' 을 요청하세요"
        return 1
    fi
}

# shellcheck disable=SC2086
if changed_since_base $APP_INPUTS; then
    step "의존성 설치 확인" require_node_modules
    step "lint"           npm run --silent lint
    step "타입 검사"      npm run --silent typecheck
    step "단위 테스트"    npm test --silent
    if [ "$MODE" = "full" ]; then
        step "빌드"       npm run --silent build
    fi
else
    echo "· 앱 경로 변경 없음 — lint·타입 검사·테스트 건너뜀"
fi

echo "✓ check ($MODE) 통과"
