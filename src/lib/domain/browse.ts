// 둘러보기 정렬(순수). 정한 것(2026-12-02): 서포터 수 내림차순 → 같으면 등록 최신순.
import { supporterCount } from "./cosignature";
import type { Rapper, Support } from "./types";

export interface BrowseRow {
  rapper: Rapper;
  supporters: number;
}

export function sortForBrowse(rappers: readonly Rapper[], supports: readonly Support[]): BrowseRow[] {
  return rappers
    .map((rapper) => ({ rapper, supporters: supporterCount(supports, rapper.handle) }))
    .sort((a, b) => b.supporters - a.supporters || b.rapper.registeredAt.localeCompare(a.rapper.registeredAt));
}
