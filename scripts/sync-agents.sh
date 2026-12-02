#!/bin/sh
# .agents/ (원본) → .claude/ (Claude Code 용 사본) 동기화.
#
# 왜 (2026-11-10): 스킬·에이전트 정의를 플랫폼마다 따로 두면 내용이 어긋난다.
# 원본은 .agents/ 하나로 두고, 자체 경로만 읽는 플랫폼에는 사본을 만들어 준다.
# 심볼릭 링크는 Windows 에서 깨지기 쉬워 복사 + 일치 검사 방식을 쓴다.
#
# 사용: sh scripts/sync-agents.sh          사본을 다시 만든다
#       sh scripts/sync-agents.sh --check  일치 여부만 검사 (불일치 시 exit 1)
set -eu

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
MODE="${1:-}"
status=0

sync_dir() {
    src="$1"
    dst="$2"
    if [ ! -d "$src" ]; then
        # 원본도 사본도 없으면 할 일이 없다. 사본만 남았으면 원본이 지워진 것이므로 실패시킨다.
        if [ -e "$dst" ]; then
            echo "✗ 원본 $src 가 없는데 사본 $dst 가 남아 있습니다 — 원본을 복구하거나 사본을 지우세요"
            status=1
        fi
        return 0
    fi
    if [ "$MODE" = "--check" ]; then
        if ! diff -r "$src" "$dst" >/dev/null 2>&1; then
            echo "✗ $dst 가 $src 와 다릅니다 — sh scripts/sync-agents.sh 실행 필요"
            status=1
        fi
    else
        rm -rf "$dst"
        mkdir -p "$(dirname "$dst")"
        cp -R "$src" "$dst"
        echo "✓ $src → $dst"
    fi
}

sync_dir .agents/skills .claude/skills
sync_dir .agents/agents .claude/agents

exit "$status"
