#!/bin/sh
# 커밋 메시지 검사, 리뷰 리포트 대조, 리뷰 생략 조건이 실제로 막아야 할 것을 막는지 확인한다.
#
# 왜 (2026-11-10, 원 하네스에서 가져옴, ADR 0001): 이 두 검사는 PR 리뷰를 대신하는 게이트인데 테스트가 없어서,
# `git commit -v` 의 diff 문맥 줄이 필수 줄로 인정되는 구멍이 사람 눈으로만 발견됐다.
# 게이트를 고칠 때 약해지지 않도록 통과·거부 사례를 여기에 고정한다.
# 저장소 밖 임시 저장소에서만 실행하므로 이 저장소의 색인과 작업 트리는 건드리지 않는다.
#
# 사용: sh scripts/selftest.sh
set -eu

SRC="$(cd "$(dirname "$0")/.." && pwd)"

# 훅 안에서 실행되면 git 이 넘긴 환경변수(GIT_INDEX_FILE 등)가 임시 저장소가 아니라
# 이 저장소를 가리킨다. 반드시 먼저 지운다.
unset $(git rev-parse --local-env-vars)

TMP="$(mktemp -d)"
# Windows 에서는 현재 폴더를 지울 수 없으므로 먼저 빠져나온 뒤 지운다.
trap 'cd / && rm -rf "$TMP"' EXIT

mkdir -p "$TMP/scripts" "$TMP/_workspace"
cp "$SRC/scripts/verify-commit-msg.sh" "$SRC/scripts/verify-review-report.sh" "$SRC/scripts/review-skip-check.sh" \
    "$SRC/scripts/review-tree.sh" "$SRC/scripts/review-required-criteria.sh" \
    "$SRC/scripts/worktree-clean-check.sh" "$SRC/scripts/push-refs-check.sh" "$TMP/scripts/"
cd "$TMP"
git init -q
git config core.autocrlf false
echo one > a.txt
git add a.txt scripts

REPORT="_workspace/review-report.md"
SCISSORS='# ------------------------ >8 ------------------------'
TRAILERS_OK='Review: PASS (harness)\nAuthor-Model: m-author\nReviewer-Model: m-rev\n'
OK_TAIL="유의사항: 없음\n\n$TRAILERS_OK"
SKIP_TAIL='유의사항: 없음\n\nReview: SKIP (오탈자만 수정)\nAuthor-Model: m-author\nReviewer-Model: 없음\n'
fails=0

# write_report <판정> <트리> [모델] [기준표]
write_report() {
    printf '판정: %s\n기준표: %s\n회차: 1\n트리: %s\n모델: %s\n' "$1" "${4:-harness}" "$2" "${3:-m-rev}" > "$REPORT"
}

# 사용자 전역 설정(서명 등)과 훅이 임시 커밋에 끼어들지 않게 한다.
tcommit() {
    git -c user.name=selftest -c user.email=selftest@example.invalid -c core.hooksPath=/dev/null \
        -c commit.gpgsign=false commit -q "$@"
}

# expect <pass|fail> <이름> <메시지(printf 이스케이프)>
expect() {
    printf "$3" > "$TMP/msg.txt"
    if sh scripts/verify-commit-msg.sh "$TMP/msg.txt" >/dev/null 2>&1; then
        got=pass
    else
        got=fail
    fi
    if [ "$got" != "$1" ]; then
        echo "✗ $2: 기대 $1, 실제 $got"
        fails=1
    fi
}

# ── 메시지 양식 (리포트는 유효한 상태) ────────────────────────────────
write_report PASS "$(sh scripts/review-tree.sh)"

expect pass "정상 메시지"                 "feat(x): 제목\n\n- 본문\n\n$OK_TAIL"
expect pass "들여쓴 메시지"               "  feat: 제목\n\n  유의사항: 없음\n\n  Review: PASS (harness)\n  Author-Model: m-author\n  Reviewer-Model: m-rev\n"
expect pass "CRLF 메시지"                 "feat: 제목\r\n\r\n유의사항: 없음\r\n\r\nReview: PASS (harness)\r\nAuthor-Model: m-author\r\nReviewer-Model: m-rev\r\n"
expect pass "꼬리줄 순서 바뀜"            "feat: 제목\n\n유의사항: 없음\n\nReviewer-Model: m-rev\nAuthor-Model: 사람\nReview: PASS (harness)\n"
expect pass "Co-Authored-By 와 함께"      "feat: 제목\n\n${OK_TAIL}Co-Authored-By: A <a@example.invalid>\n"
expect fail "Author-Model 없음"           "feat: 제목\n\n유의사항: 없음\n\nReview: PASS (harness)\nReviewer-Model: m-rev\n"
expect fail "Reviewer-Model 없음"         "feat: 제목\n\n유의사항: 없음\n\nReview: PASS (harness)\nAuthor-Model: m-author\n"
expect fail "모델 값에 공백"              "feat: 제목\n\n유의사항: 없음\n\nReview: PASS (harness)\nAuthor-Model: my model\nReviewer-Model: m-rev\n"
expect fail "생략인데 Reviewer-Model 에 모델" "docs: 오탈자\n\n유의사항: 없음\n\nReview: SKIP (오탈자만 수정)\nAuthor-Model: m-author\nReviewer-Model: m-rev\n"
# 2026-11-11 회귀: 꼬리줄이 다른 줄과 한 문단이면 git 이 trailer 로 읽지 못한다. 그 상태로는 통과시키지 않는다.
expect fail "꼬리줄이 유의사항과 한 문단"  "feat: 제목\n\n- 본문\n\n유의사항: 없음\n$TRAILERS_OK"
expect fail "꼬리줄 뒤에 본문 문단"        "feat: 제목\n\n$OK_TAIL\n- 뒤에 붙인 본문\n"
expect fail "옛 양식(한글 키 줄)"          "feat: 제목\n\n유의사항: 없음\n리뷰: PASS (기준: harness)\n에이전트: author=m-author, reviewer=m-rev\n"
expect pass "정상 본문 + 가위선 아래 diff" "feat: 제목\n\n$OK_TAIL$SCISSORS\ndiff --git a/x b/x\n+foo\n"
expect fail "잘못된 type"                 "update: 제목\n\n$OK_TAIL"
expect fail "유의사항 없음"               "feat: 제목\n\n- 본문\n\n$TRAILERS_OK"
expect fail "Review 꼬리줄 없음"          "feat: 제목\n\n유의사항: 없음\n\nAuthor-Model: m-author\nReviewer-Model: m-rev\n"
expect fail "Review REDO"                 "feat: 제목\n\n유의사항: 없음\n\nReview: REDO (harness)\nAuthor-Model: m-author\nReviewer-Model: m-rev\n"
expect fail "기준표 없는 PASS"            "feat: 제목\n\n유의사항: 없음\n\nReview: PASS\nAuthor-Model: m-author\nReviewer-Model: m-rev\n"
expect fail "사유 없는 생략"              "docs: 제목\n\n유의사항: 없음\n\nReview: SKIP ()\nAuthor-Model: m-author\nReviewer-Model: 없음\n"
expect fail "주석 처리된 필수 줄"         "feat: 제목\n\n# 유의사항: 없음\n\n# Review: PASS (harness)\n# Author-Model: m-author\n# Reviewer-Model: m-rev\n"
# 2026-11-11 회귀: 주석 줄을 지우고 검사해서, -F 커밋의 실제 제목이 양식을 벗어난 채 통과했다
expect fail "첫 줄이 주석"                "# 아무 제목\nfeat: 제목\n\n$OK_TAIL"
expect pass "본문 뒤의 편집기 안내 주석"  "feat: 제목\n\n$OK_TAIL\n# Please enter the commit message\n"
# 2026-11-10 회귀: git commit -v 가 붙인 diff 문맥 줄이 필수 줄로 인정되던 구멍
expect fail "필수 줄이 가위선 아래에만"   "feat: 제목\n\n- 본문\n$SCISSORS\ndiff --git a/x b/x\n 유의사항: 없음\n\n Review: PASS (harness)\n Author-Model: m-author\n Reviewer-Model: m-rev\n"
# 2026-11-11 회귀: 사유만 적으면 코드 변경도 생략으로 통과했다 (지금 색인에는 a.txt 와 scripts/ 가 있다)
expect fail "코드가 스테이징됐는데 생략"   "docs: 오탈자\n\n$SKIP_TAIL"

# ── reviewer 모델 대조 ────────────────────────────────────────────────
write_report PASS "$(sh scripts/review-tree.sh)" m-other
expect fail "메시지와 리포트의 reviewer 모델이 다름" "feat: 제목\n\n$OK_TAIL"
printf '판정: PASS\n트리: %s\n' "$(sh scripts/review-tree.sh)" > "$REPORT"
expect fail "리포트에 모델 줄 없음"       "feat: 제목\n\n$OK_TAIL"
write_report PASS "$(sh scripts/review-tree.sh)"
expect fail "PASS 인데 Reviewer-Model: 없음" "feat: 제목\n\n유의사항: 없음\n\nReview: PASS (harness)\nAuthor-Model: m-author\nReviewer-Model: 없음\n"

# ── 기준표 대조 (지금 색인에는 a.txt 와 scripts/ 가 있어 harness 가 필수다) ──
# 2026-11-12 회귀: 리포트는 docs 로 검수했는데 커밋에 "PASS (harness, tests)" 라고 적어도 통과했다
PASS_HT="feat: 제목\n\n유의사항: 없음\n\nReview: PASS (tests, harness)\nAuthor-Model: m-author\nReviewer-Model: m-rev\n"
PASS_D="feat: 제목\n\n유의사항: 없음\n\nReview: PASS (docs)\nAuthor-Model: m-author\nReviewer-Model: m-rev\n"
write_report PASS "$(sh scripts/review-tree.sh)" m-rev "harness, tests"
expect pass "기준표 순서만 다름"          "$PASS_HT"
expect fail "메시지의 기준표가 리포트보다 적음" "feat: 제목\n\n$OK_TAIL"
write_report PASS "$(sh scripts/review-tree.sh)" m-rev "docs"
expect fail "리포트는 docs, 메시지는 harness·tests" "$PASS_HT"
expect fail "경로상 필수인 harness 가 검수에서 빠짐" "$PASS_D"
printf '판정: PASS\n회차: 1\n트리: %s\n모델: m-rev\n' "$(sh scripts/review-tree.sh)" > "$REPORT"
expect fail "리포트에 기준표 줄 없음"     "feat: 제목\n\n$OK_TAIL"

# ── 리뷰 리포트 대조 ──────────────────────────────────────────────────
write_report REDO "$(sh scripts/review-tree.sh)"
expect fail "리포트 판정이 REDO"          "feat: 제목\n\n$OK_TAIL"

# 2026-11-10 회귀: 판정 검사가 아무 줄이나 봐서, REDO 리포트 본문에 PASS 판정 줄이 섞이면 통과했다
write_report REDO "$(sh scripts/review-tree.sh)"
printf '\n수정 지시:\n1. 아래처럼 되면 통과\n판정: PASS\n' >> "$REPORT"
expect fail "REDO 리포트 본문에 PASS 판정 줄" "feat: 제목\n\n$OK_TAIL"

printf '판정: PASS\n기준표: harness\n회차: 1\n' > "$REPORT"
expect fail "리포트에 트리 줄 없음"       "feat: 제목\n\n$OK_TAIL"

printf '판정: PASS\n트리: zzz\n트리: %s\n' "$(sh scripts/review-tree.sh)" > "$REPORT"
expect fail "첫 트리 줄이 해시가 아님"    "feat: 제목\n\n$OK_TAIL"

write_report PASS "$(sh scripts/review-tree.sh)"
echo two > a.txt
git add a.txt
expect fail "검수 뒤에 스테이징 내용 변경" "feat: 제목\n\n$OK_TAIL"

rm -f "$REPORT"
expect fail "리포트 파일 없음"            "feat: 제목\n\n$OK_TAIL"

# ── 양식 검사를 건너뛰는 예외 (병합·되돌리기) ─────────────────────────
expect fail "병합 중이 아닌데 Merge 제목"  "Merge branch 'x'\n"
expect fail "fixup 한 줄 메시지"          "fixup! 아무거나\n"
# 2026-11-11 회귀: 제목이 Revert " 로 시작하기만 하면 필수 줄과 리포트 대조를 모두 건너뛰었다
REVERT_MSG="Revert \"feat: 제목\"\n\nThis reverts commit 0000000.\n"
expect fail "되돌리기 중이 아닌데 Revert 제목" "$REVERT_MSG"
tcommit -m "selftest"
git rev-parse HEAD > .git/MERGE_HEAD
expect pass "병합 중의 Merge 제목"        "Merge branch 'x'\n"
expect fail "병합 중의 Revert 제목"       "$REVERT_MSG"
rm -f .git/MERGE_HEAD
git rev-parse HEAD > .git/REVERT_HEAD
expect pass "되돌리기 중의 Revert 제목"   "$REVERT_MSG"
expect fail "되돌리기 중의 Merge 제목"    "Merge branch 'x'\n"
rm -f .git/REVERT_HEAD

# ── post-commit: 커밋 뒤 메시지 파일 삭제 ─────────────────────────────
# 2026-11-11 회귀: 남은 .commit-msg.txt 로 다음 커밋이 이전 커밋의 메시지를 달고 들어갔다.
# 실제 git 커밋으로 훅이 불리는지까지 본다(이 훅만 둔 폴더를 hooksPath 로 쓴다).
mkdir -p "$TMP/hooks-post"
cp "$SRC/.githooks/post-commit" "$TMP/hooks-post/post-commit"
chmod +x "$TMP/hooks-post/post-commit"
printf 'chore: selftest\n' > .commit-msg.txt
git -c user.name=selftest -c user.email=selftest@example.invalid -c core.hooksPath="$TMP/hooks-post" \
    -c commit.gpgsign=false commit -q --allow-empty -F .commit-msg.txt
if [ -e .commit-msg.txt ]; then
    echo "✗ post-commit 훅이 커밋 뒤에 .commit-msg.txt 를 지우지 않았습니다"
    fails=1
fi

# ── 푸시 대상 확인 (여기서 커밋은 두 개다) ────────────────────────────
# 2026-11-12 회귀: 다른 브랜치를 푸시해도 지금 체크아웃한 내용만 검사하고 통과시켰다
# expect_push <check|skip|fail> <이름> <pre-push 표준 입력(printf 이스케이프)>
expect_push() {
    if out="$(printf "$3" | sh scripts/push-refs-check.sh 2>/dev/null)"; then
        got="$out"
    else
        got=fail
    fi
    if [ "$got" != "$1" ]; then
        echo "✗ $2: 기대 $1, 실제 $got"
        fails=1
    fi
}
Z40=0000000000000000000000000000000000000000
HEAD_SHA="$(git rev-parse HEAD)"
OLD_SHA="$(git rev-parse HEAD~1)"
expect_push check "지금 체크아웃한 커밋 푸시"   "refs/heads/x $HEAD_SHA refs/heads/x $Z40\n"
expect_push skip  "브랜치 삭제 푸시"           "(delete) $Z40 refs/heads/x $HEAD_SHA\n"
expect_push skip  "푸시할 것이 없음"           ""
expect_push fail  "다른 커밋 푸시"             "refs/heads/y $OLD_SHA refs/heads/y $Z40\n"
expect_push fail  "현재 브랜치와 다른 브랜치를 함께 푸시" "refs/heads/x $HEAD_SHA refs/heads/x $Z40\nrefs/heads/y $OLD_SHA refs/heads/y $Z40\n"
expect_push check "삭제와 현재 커밋을 함께 푸시" "(delete) $Z40 refs/heads/z $OLD_SHA\nrefs/heads/x $HEAD_SHA refs/heads/x $Z40\n"

# ── 커밋 내용 = 작업 폴더 (따로 만든 깨끗한 저장소에서) ───────────────
# 2026-11-12 회귀: 깨진 코드를 스테이징하고 작업 파일만 되돌리면 검사를 건너뛰고 깨진 코드가 커밋됐다
# expect_clean <pass|fail> <fast|full> <이름>
expect_clean() {
    if (cd "$TMP/wt" && sh scripts/worktree-clean-check.sh "$2" >/dev/null 2>&1); then
        got=pass
    else
        got=fail
    fi
    if [ "$got" != "$1" ]; then
        echo "✗ $3: 기대 $1, 실제 $got"
        fails=1
    fi
}
mkdir -p "$TMP/wt/scripts"
cp "$SRC/scripts/worktree-clean-check.sh" "$TMP/wt/scripts/"
(
    cd "$TMP/wt"
    git init -q
    git config core.autocrlf false
    echo ok > code.txt
    echo 'ignored.txt' > .gitignore
    git add .
    tcommit -m "wt"
)
expect_clean pass fast "깨끗한 작업 폴더 (fast)"
expect_clean pass full "깨끗한 작업 폴더 (full)"
(cd "$TMP/wt" && echo broken > code.txt && git add code.txt && echo ok > code.txt)
expect_clean fail fast "스테이징한 뒤 작업 파일만 되돌림"
(cd "$TMP/wt" && git add code.txt && echo two > code.txt && git add code.txt)
expect_clean pass fast "전부 스테이징함 (fast)"
expect_clean fail full "커밋하지 않은 스테이징 내용 (full)"
(cd "$TMP/wt" && tcommit -m "wt 2" && echo new > new.txt)
expect_clean fail fast "git add 하지 않은 새 파일"
(cd "$TMP/wt" && rm new.txt && echo x > ignored.txt)
expect_clean pass full "gitignore 된 파일은 상관없음"

# ── 리뷰 생략 조건 (경로·줄 수) ───────────────────────────────────────
# 여기서부터는 HEAD 가 있고 색인이 깨끗하다. 리포트는 없다(생략은 리포트를 보지 않는다).
SKIP_MSG="docs: 오탈자\n\n$SKIP_TAIL"
SKIP_MAX="$(sed -n 's/^SKIP_MAX_LINES=//p' scripts/review-skip-check.sh)"
lines() {
    awk -v n="$1" 'BEGIN { for (i = 1; i <= n; i++) print "줄 " i }'
}
mkdir -p devdocs worklog .claude/skills/x .agents/skills/x
lines "$SKIP_MAX" > devdocs/a.md
git add devdocs/a.md
expect pass "문서만, 상한 이하 — 리포트 없이 생략" "$SKIP_MSG"
# 경로로 정해지는 기준표: 앱 코드·테스트·화면·컨트랙트·설정이 해당 기준표 없이 통과하지 않는다.
# 형식: <경로>:<필수 기준표(+로 구분)>. src/ 아래 테스트가 아닌 .tsx 와 토큰 파일(globals.css)은 code 와 accessibility 가 함께 필수다.
# 컴포넌트 테스트(.test.tsx)는 tests 만 필수다(화면 코드가 아니다).
for pair in src/lib/example.ts:code src/lib/example.test.ts:tests src/components/Example.tsx:code+accessibility \
    src/components/Example.test.tsx:tests src/app/globals.css:code+accessibility contracts/Cosignature.sol:code \
    e2e/example.spec.ts:tests next.config.ts:code components.json:code postcss.config.mjs:code; do
    path="${pair%:*}"
    criteria="$(printf '%s' "${pair##*:}" | sed 's/+/, /g')"
    mkdir -p "$(dirname "$path")"
    lines 1 > "$path"
    git add "$path"
    expect fail "앱 경로는 한 줄이라도 생략 불가 ($path)" "$SKIP_MSG"
    write_report PASS "$(sh scripts/review-tree.sh)" m-rev "docs"
    expect fail "필수 검수 누락 ($path)" "$PASS_D"
    write_report PASS "$(sh scripts/review-tree.sh)" m-rev "docs, $criteria"
    expect pass "필수 검수 포함 ($path)" "feat: 앱\n\n유의사항: 없음\n\nReview: PASS (docs, $criteria)\nAuthor-Model: m-author\nReviewer-Model: m-rev\n"
    git rm -q --cached "$path"
    rm "$path"
done
lines 500 > worklog/INDEX.md
lines 500 > .claude/skills/x/SKILL.md
git add worklog/INDEX.md .claude/skills/x/SKILL.md
expect pass "생성물은 줄 수에 넣지 않음"   "$SKIP_MSG"
echo "한 줄 더" > README.md
git add README.md
expect fail "문서 변경이 상한 초과"        "$SKIP_MSG"
git rm -q --cached README.md
expect pass "상한 이하로 되돌림"           "$SKIP_MSG"
lines 1 > .agents/skills/x/SKILL.md
git add .agents/skills/x/SKILL.md
expect fail "하네스 경로가 섞인 생략"      "$SKIP_MSG"
git rm -q --cached .agents/skills/x/SKILL.md
echo three > a.txt
git add a.txt
expect fail "코드 경로가 섞인 생략"        "$SKIP_MSG"
# 2026-11-11 회귀: rename 감지가 켜진 diff 는 옮긴 파일의 출발 경로를 내지 않아,
# 코드 파일을 문서 폴더로 옮기는(= 코드에서 지우는) 변경이 생략으로 통과했다
tcommit -m "selftest 2"
git mv a.txt devdocs/moved.txt
expect fail "코드 파일을 devdocs/ 로 옮긴 생략" "$SKIP_MSG"

# ── 정합성: 경로로 정해지는 기준표 ↔ 기준표 파일 ──────────────────────
for name in $(sed -n 's/^    echo \([a-z]*\)$/\1/p' "$SRC/scripts/review-required-criteria.sh"); do
    if [ ! -f "$SRC/.agents/skills/review-loop/criteria/$name.md" ]; then
        echo "✗ scripts/review-required-criteria.sh 가 내는 '$name' 기준표 파일이 없습니다"
        fails=1
    fi
done

# ── 정합성: 생략 상한 ↔ 스킬 문서 ─────────────────────────────────────
if ! grep -q "${SKIP_MAX}줄 이하" "$SRC/.agents/skills/review-loop/SKILL.md"; then
    echo "✗ review-loop 스킬의 '리뷰 생략' 절에 상한 '${SKIP_MAX}줄 이하' 가 없습니다 (scripts/review-skip-check.sh 와 짝)"
    fails=1
fi

# ── reviewer 프롬프트 ─────────────────────────────────────────────────
prompt="$(sh "$SRC/scripts/review-prompt.sh" "c-one, c-two" "의도 문장" m-x 2)"
for want in '^# Reviewer' '^- 기준표: c-one, c-two$' '^- 변경 의도: 의도 문장$' '^- 모델: m-x$' '^- 회차: 2$'; do
    if ! printf '%s\n' "$prompt" | grep -q "$want"; then
        echo "✗ review-prompt.sh 출력에 '$want' 가 없습니다"
        fails=1
    fi
done
if printf '%s\n' "$prompt" | grep -q '^tools:'; then
    echo "✗ review-prompt.sh 출력에 frontmatter 가 섞였습니다"
    fails=1
fi
if sh "$SRC/scripts/review-prompt.sh" "c-one" >/dev/null 2>&1; then
    echo "✗ review-prompt.sh 가 인자가 모자란데 성공했습니다"
    fails=1
fi

# ── 정합성: reviewer 출력 양식 ↔ 훅이 읽는 줄 ─────────────────────────
for key in '판정: ' '기준표: ' '트리: ' '모델: '; do
    if ! grep -q "^$key" "$SRC/.agents/agents/reviewer.md"; then
        echo "✗ .agents/agents/reviewer.md 의 출력 양식에 '$key' 줄이 없습니다 (verify-review-report.sh 가 읽는 줄)"
        fails=1
    fi
done

# ── 정합성: reviewer 입력 절 ↔ review-prompt.sh 가 넘기는 항목 ────────
for word in '기준표' '의도' '모델' '회차'; do
    if ! sed -n '/^## 입력/,/^## 절차/p' "$SRC/.agents/agents/reviewer.md" | grep -q "$word"; then
        echo "✗ .agents/agents/reviewer.md 의 '입력' 절에 '$word' 가 없습니다 (review-prompt.sh 가 넘기는 항목)"
        fails=1
    fi
done

if [ "$fails" -ne 0 ]; then
    exit 1
fi
