#!/bin/sh
# 세팅 점검 — 이 저장소에서 작업하는 데 필요한 도구·로그인·설정이 갖춰졌는지 ✓/✗ 로 알린다. 아무것도 고치지 않는다.
# `세팅 점검`·`초기 세팅` 명령이 실행한다(.agents/skills/setup/SKILL.md). 고치는 순서와 방법은 그 스킬에 있다.
#
# 왜 (2026-11-13): 준비가 하나라도 빠지면 커밋·푸시·PR 단계에서 처음 실패해 원인을 찾기 어려웠다.
# 비개발자도 같은 절차로 세팅하도록 한 번에 점검한다.
# 왜 (2026-12-02): 이 저장소는 개인 GitHub(github.com)의 토이 프로젝트다. 이전 하네스의 Jira 인증·사설 레지스트리 점검은 뺐다.
#
# 사용: sh scripts/doctor.sh
# 종료 코드: 0 모두 통과(! 경고는 통과로 본다) · 1 하나 이상 실패
set -u

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
fails=0

ok() { echo "✓ $1"; }
bad() {
    echo "✗ $1"
    echo "  → $2"
    fails=$((fails + 1))
}
warn() {
    echo "! $1"
    echo "  → $2"
}

# origin 주소에서 GitHub 호스트를 꺼낸다. https://host/… 와 git@host:… 를 모두 받는다.
origin_host() {
    url="$(git remote get-url origin 2>/dev/null || true)"
    case "$url" in
        *://*) printf '%s\n' "$url" | sed 's#^[a-zA-Z+]*://\([^/@]*@\)\{0,1\}\([^/:]*\).*#\2#' ;;
        *@*:*) printf '%s\n' "$url" | sed 's#^[^@]*@\([^:]*\):.*#\1#' ;;
        *) echo "" ;;
    esac
}

# ── 커밋·푸시 훅 ──────────────────────────────────────────────────────
hooks="$(git config core.hooksPath 2>/dev/null || true)"
if [ "${hooks%/}" = ".githooks" ]; then
    ok "커밋·푸시 훅 켜짐"
else
    bad "커밋·푸시 훅이 꺼져 있습니다 (core.hooksPath='${hooks}')" "git config core.hooksPath .githooks"
fi

# ── Node 와 의존성 ────────────────────────────────────────────────────
# 버전의 원본은 .nvmrc(권장 메이저)와 package.json 의 engines(허용 범위)다. 범위 판단은 npm 에 맡긴다
# (npm ci --engine-strict 가 범위 밖이면 실패한다). 여기서는 권장 메이저와 다르면 경고만 한다.
want="$(tr -d '\r\n ' < .nvmrc 2>/dev/null || true)"
if command -v node >/dev/null 2>&1; then
    version="$(node --version 2>/dev/null || true)"
    major="${version#v}"
    major="${major%%.*}"
    if [ "$major" = "$want" ]; then
        ok "Node $version"
    else
        warn "Node $version — 권장 메이저는 ${want:-(.nvmrc 없음)} (.nvmrc)" "npm ci --engine-strict 가 통과하면 그대로 써도 됩니다"
    fi
else
    bad "Node 가 없습니다" "Windows: winget install --id OpenJS.NodeJS.LTS -e · macOS: brew install node"
fi

if [ -d node_modules ]; then
    ok "의존성 설치됨 (node_modules)"
else
    bad "의존성이 설치되지 않았습니다" "npm ci --engine-strict"
fi

# ── GitHub CLI ────────────────────────────────────────────────────────
# 왜 (2026-12-02): origin 이 아직 없으면 PR 단계 전까지는 막히지 않으므로 경고만 한다. 호스트는 origin 에서 읽는다
# (이 저장소는 github.com 이지만 값을 박지 않는다. 포크나 미러에서도 그대로 쓰기 위해서다).
host="$(origin_host)"
if ! command -v gh >/dev/null 2>&1; then
    bad "GitHub CLI(gh) 가 없습니다" "Windows: winget install --id GitHub.cli -e · macOS: brew install gh"
elif [ -z "$host" ]; then
    warn "origin 원격이 아직 없습니다 — PR 단계 전에 정해야 합니다" "git remote add origin <저장소 주소> 뒤에 다시 점검하세요"
elif gh auth status --hostname "$host" >/dev/null 2>&1; then
    ok "GitHub 로그인됨 ($host)"
else
    bad "GitHub 에 로그인되지 않았습니다 ($host)" "gh auth login --hostname $host --web --git-protocol https"
fi

echo
if [ "$fails" -eq 0 ]; then
    echo "✓ 세팅 점검 통과"
    exit 0
fi
echo "✗ ${fails}개 항목이 준비되지 않았습니다 — '초기 세팅' 명령으로 이어서 진행할 수 있습니다"
exit 1
