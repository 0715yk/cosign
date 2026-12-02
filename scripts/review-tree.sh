#!/bin/sh
# 지금 스테이징된 내용(= 커밋될 내용)의 트리 해시를 출력한다.
#
# 왜 (2026-11-10): reviewer 가 리포트에 적는 값과 commit-msg 훅이 대조하는 값은
# 같은 방법으로 계산돼야 한다. 계산 방법은 이 파일에만 둔다.
# 검수 뒤에 스테이징 내용이 한 글자라도 바뀌면 값이 달라져, 재검수 없이는 커밋되지 않는다.
#
# 사용: sh scripts/review-tree.sh
set -eu

cd "$(dirname "$0")/.."
git write-tree
