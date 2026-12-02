#!/bin/sh
# 푸시하려는 커밋이 지금 체크아웃한 커밋(HEAD)인지 확인한다. (.githooks/pre-push 가 호출)
#
# 왜 (2026-11-12): 푸시 게이트(scripts/check.sh full)는 작업 폴더의 파일을 검사한다. 그런데 pre-push 는
# 무엇을 푸시하는지 보지 않아서, main 에 머문 채 `git push origin 다른브랜치` 를 하면 main 을 검사하고
# 다른 브랜치를 올렸다. 검사한 것과 올리는 것이 같도록, HEAD 가 아닌 커밋의 푸시는 막는다.
# 올리려는 브랜치로 옮겨서(git switch) 푸시하면 된다.
#
# 사용: git 이 pre-push 훅에 주는 ref 목록을 표준 입력으로 받는다.
# 출력: 검사가 필요하면 "check", 삭제 푸시뿐이면 "skip". 막을 때는 이유를 표준 오류로 내고 exit 1.
set -eu

head="$(git rev-parse -q --verify 'HEAD^{commit}' 2>/dev/null || true)"
needs=0
bad=""
while read -r local_ref local_sha remote_ref remote_sha; do
    [ -z "${local_sha:-}" ] && continue
    # 브랜치 삭제 푸시는 local_sha 가 전부 0 이다(SHA-1 은 40자, SHA-256 은 64자).
    case "$local_sha" in
        *[!0]*) ;;
        *) continue ;;
    esac
    needs=1
    # 주석 달린 태그는 가리키는 커밋으로 바꿔 비교한다.
    sha="$(git rev-parse -q --verify "$local_sha^{commit}" 2>/dev/null || true)"
    if [ -z "$sha" ] || [ "$sha" != "$head" ]; then
        bad="$bad    $local_ref
"
    fi
done

if [ -n "$bad" ]; then
    {
        echo "✗ 지금 체크아웃한 커밋이 아닌 것을 푸시하려고 합니다:"
        printf '%s' "$bad"
        echo "  푸시 게이트는 작업 폴더를 검사하므로, 올리려는 브랜치로 옮긴 뒤(git switch <브랜치>) 푸시하세요"
    } >&2
    exit 1
fi

if [ "$needs" -eq 1 ]; then
    echo check
else
    echo skip
fi
