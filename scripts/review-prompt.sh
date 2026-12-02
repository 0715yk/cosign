#!/bin/sh
# reviewer 를 새 컨텍스트에서 돌릴 때 넘길 프롬프트를 표준 출력으로 낸다.
#
# 왜 (2026-11-11): 서브에이전트가 없는 플랫폼(Codex, Copilot 등)에서는 커밋마다 사람이 새 세션을 열고
# reviewer 지침과 입력을 손으로 붙여 넣어야 했다. 프롬프트 조립을 여기 한 곳에 두면, 그 플랫폼의
# 비대화형 실행(예는 devdocs/models.md)에 그대로 넘길 수 있다. 어떤 CLI 로 실행할지는 이 파일이 정하지 않는다.
# 입력 항목(기준표·의도·모델·회차)은 .agents/agents/reviewer.md 의 "입력" 절과 짝이다.
# scripts/selftest.sh 가 그 절에 네 항목이 있는지와 이 스크립트의 출력 줄을 확인한다.
#
# 사용: sh scripts/review-prompt.sh <기준표 목록> <변경 의도> <모델 이름> [회차]
#   예: sh scripts/review-prompt.sh "code, tests" "로그인 재시도 버그 수정" sonnet
set -eu

CRITERIA="${1:?기준표 목록이 필요합니다 (예: \"code, tests\")}"
INTENT="${2:?변경 의도 한두 문장이 필요합니다}"
MODEL="${3:?reviewer 모델 이름이 필요합니다}"
ROUND="${4:-1}"

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
ROLE="$ROOT/.agents/agents/reviewer.md"

# frontmatter(첫 "---" 부터 다음 "---" 까지)는 플랫폼 설정이므로 빼고 본문만 싣는다.
awk 'NR == 1 && $0 == "---" { skip = 1; next } skip && $0 == "---" { skip = 0; next } !skip' "$ROLE"

cat <<PROMPT

---

# 이번 검수의 입력

- 검수 범위: 스테이징된 내용 전체 (git diff --cached)
- 기준표: $CRITERIA
- 변경 의도: $INTENT
- 모델: $MODEL
- 회차: $ROUND
PROMPT
