// 곡 단위 응원(ADR 0004) 이전에 저장된 응원에 곡(workId)을 채운다(순수).
// 2026-12-02: 옛 응원은 workId 가 없어 래퍼 순위에는 잡히는데 곡 페이지에서는 0 토큰으로 보였다
// (worklog/2026-12-02-legacy-support-without-work.md).
// 정한 것: 그 래퍼의 곡 중 응원 시각 이전에 올라온 가장 최근 곡(그때 보고 응원했을 곡). 그런 곡이 없으면
// 곡이 하나뿐일 때만 그 곡, 아니면 비워 둔다(래퍼 전체 응원으로 남는다).
import type { Rapper } from "./types";

export function guessWorkId(rappers: readonly Rapper[], rapperHandle: string, at: string): string | undefined {
  const works = rappers.find((r) => r.handle === rapperHandle)?.works ?? [];
  const before = works.filter((w) => w.postedAt <= at).sort((a, b) => b.postedAt.localeCompare(a.postedAt));
  if (before.length > 0) return before[0].id;
  return works.length === 1 ? works[0].id : undefined;
}

/** workId 가 없는 응원에만 채운 새 배열. 이미 있으면 그대로 둔다. */
export function fillLegacyWork<T extends { rapperHandle: string; at: string; workId?: string }>(
  items: readonly T[],
  rappers: readonly Rapper[],
): T[] {
  return items.map((item) => {
    if (item.workId) return item;
    const workId = guessWorkId(rappers, item.rapperHandle, item.at);
    return workId ? { ...item, workId } : item;
  });
}
