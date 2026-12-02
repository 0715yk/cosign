// 첫 화면 곡 피드(순수). 응원·댓글·순위가 곡 단위라 첫 화면도 사람이 아니라 곡을 보여 준다(ADR 0004).
// 정한 것(2026-12-02):
// - 내린 게시물은 피드에 넣지 않는다.
// - 최신: 올린 시각 최신순.
// - 응원 많은: 곡 응원 합계 내림차순, 같으면 최신순.
// - 발굴: 곡 응원 합계 오름차순(아직 아무도 응원 안 한 곡부터), 같으면 최신순. "먼저 알아보기" 를 돕는 정렬이다.
import { commentsOf } from "./comment";
import { workTotal } from "./cosignature";
import type { Rapper, Support, Work } from "./types";

export const FEED_SORTS = [
  { key: "latest", label: "최신" },
  { key: "popular", label: "응원 많은" },
  { key: "discover", label: "발굴" },
] as const;

export type FeedSort = (typeof FEED_SORTS)[number]["key"];

export interface FeedItem {
  rapper: Rapper;
  work: Work;
  total: number;
  comments: number;
}

export function feedOf(rappers: readonly Rapper[], supports: readonly Support[], sort: FeedSort): FeedItem[] {
  const items: FeedItem[] = rappers.flatMap((rapper) =>
    rapper.works
      .filter((work) => !work.hiddenAt)
      .map((work) => ({
        rapper,
        work,
        total: workTotal(supports, rapper.handle, work.id),
        comments: commentsOf(supports, rapper.handle, work.id).length,
      })),
  );
  const newest = (a: FeedItem, b: FeedItem) => b.work.postedAt.localeCompare(a.work.postedAt);
  const by: Record<FeedSort, (a: FeedItem, b: FeedItem) => number> = {
    latest: newest,
    popular: (a, b) => b.total - a.total || newest(a, b),
    discover: (a, b) => a.total - b.total || newest(a, b),
  };
  return items.sort(by[sort]);
}
