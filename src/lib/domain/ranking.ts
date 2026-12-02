// 후원 순위(순수). 응원 기록에서 누적 금액 순위를 계산한다.
// 정한 것(2026-12-02):
// - 순위는 누적 금액 내림차순, 같으면 먼저 응원을 시작한 팬이 앞(일찍 알아본 쪽을 우대).
// - 지금 순위는 바뀔 수 있다. 영구 기록으로 남는 것은 "끝난 달의 탑 서포터"뿐이다.
// - 보상은 비금전이므로 "대주주" 같은 지분 표현을 쓰지 않고 "탑 서포터" 라고 부른다(ADR 0003).
import type { Support } from "./types";

export interface SupporterRank {
  rank: number;
  fan: string;
  total: number;
  count: number;
  firstAt: string;
}

export interface RankScope {
  rapperHandle: string;
  /** 주면 그 곡에 보낸 응원만 센다 */
  workId?: string;
  /** "2026-11" 처럼 주면 그 달(UTC)에 보낸 응원만 센다 */
  month?: string;
}

const inScope = (s: Support, scope: RankScope) =>
  s.rapperHandle === scope.rapperHandle &&
  (scope.workId === undefined || s.workId === scope.workId) &&
  (scope.month === undefined || s.at.slice(0, 7) === scope.month);

export function rankSupporters(supports: readonly Support[], scope: RankScope): SupporterRank[] {
  const byFan = new Map<string, Omit<SupporterRank, "rank">>();
  for (const s of supports) {
    if (!inScope(s, scope)) continue;
    const prev = byFan.get(s.fan);
    byFan.set(s.fan, {
      fan: s.fan,
      total: (prev?.total ?? 0) + s.amount,
      count: (prev?.count ?? 0) + 1,
      firstAt: prev && prev.firstAt < s.at ? prev.firstAt : s.at,
    });
  }
  return [...byFan.values()]
    .sort((a, b) => b.total - a.total || a.firstAt.localeCompare(b.firstAt))
    .map((row, i) => ({ ...row, rank: i + 1 }));
}

/** 이 팬의 순위. 응원한 적 없으면 null. */
export function rankOf(supports: readonly Support[], scope: RankScope, fan: string): SupporterRank | null {
  return rankSupporters(supports, scope).find((r) => r.fan === fan) ?? null;
}

/** 이 팬이 그 래퍼의 "월간 탑 서포터"였던 달(오래된 순). 진행 중인 달(currentMonth)은 빼서 끝난 달만 영구 기록이 된다. */
export function topSupporterMonths(
  supports: readonly Support[],
  rapperHandle: string,
  fan: string,
  currentMonth: string,
): string[] {
  const months = [...new Set(supports.filter((s) => s.rapperHandle === rapperHandle).map((s) => s.at.slice(0, 7)))]
    .filter((m) => m < currentMonth)
    .sort();
  return months.filter((month) => rankSupporters(supports, { rapperHandle, month })[0]?.fan === fan);
}

/** "2026-11" → "2026년 11월" */
export const monthLabel = (month: string) => `${month.slice(0, 4)}년 ${Number(month.slice(5, 7))}월`;

/** 지금 달("2026-12"). 화면에서만 부른다(시간은 바깥에서 주입). */
export const currentMonthOf = (date: Date) => date.toISOString().slice(0, 7);
