#!/bin/sh
# scripts/doctor.sh 의 테스트. 실행: sh scripts/doctor.test.sh (게이트가 doctor.sh·doctor.test.sh 가 바뀌었을 때 돌린다)
#
# 왜 (2026-11-13): 세팅 점검이 빠진 준비를 ✓ 로 보이면 온보딩한 사람이 커밋·PR 단계에서 처음 막힌다.
# 저장소 밖 임시 저장소에서 돌리고, 사용자의 git 전역·시스템 설정은 끊는다.
# gh 는 가짜로 바꾼다(외부 경계). git·node 는 실제 것을 쓴다.
set -eu

SRC="$(cd "$(dirname "$0")/.." && pwd)"
unset $(git rev-parse --local-env-vars) 2>/dev/null || true
export GIT_CONFIG_NOSYSTEM=1

TMP="$(mktemp -d)"
trap 'cd / && rm -rf "$TMP"' EXIT
export GIT_CONFIG_GLOBAL="$TMP/global.gitconfig"
: > "$GIT_CONFIG_GLOBAL"

# 가짜 gh: 받은 인자를 기록하고, FAKE_GH_AUTH=ok 일 때만 로그인된 것으로 답한다.
mkdir -p "$TMP/bin"
cat > "$TMP/bin/gh" <<'EOF'
#!/bin/sh
echo "$*" >> "$FAKE_GH_LOG"
[ "${FAKE_GH_AUTH:-}" = "ok" ]
EOF
chmod +x "$TMP/bin/gh"
export PATH="$TMP/bin:$PATH" FAKE_GH_LOG="$TMP/gh.log"

REPO="$TMP/repo"
mkdir -p "$REPO/scripts"
cp "$SRC/scripts/doctor.sh" "$REPO/scripts/"
cd "$REPO"
git init -q
node_major="$(node --version | sed 's/^v//; s/\..*//')"
fails=0

# ready — 모든 준비가 된 상태로 만든다. origin 은 github.com 모양이지만 실제로 접속하지 않는다(gh 가 가짜다).
ready() {
    git config core.hooksPath .githooks
    git remote remove origin 2>/dev/null || true
    git remote add origin https://github.com/someone/cosign.git
    mkdir -p node_modules
    echo "$node_major" > .nvmrc
    export FAKE_GH_AUTH=ok
    : > "$FAKE_GH_LOG"
}

# run — 점검을 돌려 출력과 종료 코드를 남긴다.
run() {
    if sh scripts/doctor.sh > "$TMP/out.txt" 2>&1; then code=0; else code=$?; fi
}

check() {
    if ! eval "$2"; then
        echo "✗ $1"
        sed 's/^/    /' "$TMP/out.txt"
        fails=1
    fi
}
has() { grep -qF -- "$1" "$TMP/out.txt"; }

# ── 다 준비됐으면 통과한다 ─────────────────────────────────────────────
ready
run
check "다 준비됐으면 종료 코드 0" '[ "$code" -eq 0 ]'
check "다 준비됐으면 ✗ 줄이 없다" '! grep -q "^✗" "$TMP/out.txt"'
check "gh 에 origin 의 호스트를 넘긴다" 'grep -qF "auth status --hostname github.com" "$FAKE_GH_LOG"'
check "로그인 줄에 호스트가 보인다" 'has "✓ GitHub 로그인됨 (github.com)"'

# ── 하나씩 빠뜨리면 그 항목이 ✗ 이고 종료 코드 1 ──────────────────────
ready; git config --unset core.hooksPath; run
check "훅이 꺼지면 실패" '[ "$code" -eq 1 ] && has "✗ 커밋·푸시 훅이 꺼져 있습니다"'
ready; rm -rf node_modules; run
check "의존성이 없으면 실패" '[ "$code" -eq 1 ] && has "✗ 의존성이 설치되지 않았습니다"'
ready; export FAKE_GH_AUTH=no; run
check "gh 로그인이 없으면 실패" '[ "$code" -eq 1 ] && has "✗ GitHub 에 로그인되지 않았습니다 (github.com)"'
check "고치는 명령에 호스트가 들어간다" 'has "gh auth login --hostname github.com"'

# ── 이전 하네스의 점검이 되살아나지 않았는지 (Jira·사설 레지스트리는 이 저장소에 없다) ──
ready; run
check "Jira 를 점검하지 않는다" '! grep -qi "jira" "$TMP/out.txt"'
check ".npmrc 를 점검하지 않는다" '! has ".npmrc"'

# ── 경고는 실패가 아니다 ──────────────────────────────────────────────
ready; echo 999 > .nvmrc; run
check "권장 메이저와 다르면 ! 경고만 하고 통과" '[ "$code" -eq 0 ] && has "! Node " && has "권장 메이저는 999"'

ready; git remote remove origin; run
check "origin 이 없으면 ! 경고만 하고 통과" '[ "$code" -eq 0 ] && has "! origin 원격이 아직 없습니다"'
check "origin 이 없으면 gh 에 묻지 않는다" '! grep -q "auth status" "$FAKE_GH_LOG"'

# ── SSH 형식 origin 에서도 호스트를 읽는다 ────────────────────────────
ready; git remote set-url origin git@github.com:someone/cosign.git; run
check "SSH origin 의 호스트를 넘긴다" 'grep -qF "auth status --hostname github.com" "$FAKE_GH_LOG"'

if [ "$fails" -ne 0 ]; then
    exit 1
fi
echo "✓ doctor.sh 테스트 통과"
