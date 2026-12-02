// 사람 페이지(/u/[fan])의 데이터(순수). 지금은 계정이 없어 "사람" = 팬 ID 하나다.
// 누구를 몇 번째로 알아봤는지, 누구에게 얼마를 보냈는지, 어디서 몇 위인지, 끝난 달 탑 서포터 기록을 모은다.
import { cosignaturesOf, discoveryScore, supporterCount } from "./cosignature";
import { rankOf, topSupporterMonths } from "./ranking";
import type { Rapper, Support } from "./types";

export interface ProfileRow {
  rapperHandle: string;
  rapperName: string;
  supporterNo: number;
  firstSupportedAt: string;
  total: number;
  /** 그 래퍼의 누적 후원 순위 */
  rank: number;
  supportersNow: number;
  discovery: number;
  /** 그 래퍼의 탑 서포터였던 끝난 달 */
  topMonths: string[];
}

export interface FanProfile {
  fan: string;
  rows: ProfileRow[];
  totalGiven: number;
  discovery: number;
  /** 어느 래퍼에서든 지금 1위인 수 */
  topNow: number;
}

/** 정한 것(2026-12-02): 목록은 보낸 금액이 큰 래퍼부터(같으면 먼저 알아본 순). */
export function fanProfile(
  supports: readonly Support[],
  rappers: readonly Rapper[],
  fan: string,
  currentMonth: string,
): FanProfile {
  const nameOf = (h: string) => rappers.find((r) => r.handle === h)?.name ?? h;
  const rows = cosignaturesOf(supports, fan, nameOf)
    .map((c): ProfileRow => {
      const supportersNow = supporterCount(supports, c.rapperHandle);
      const mine = rankOf(supports, { rapperHandle: c.rapperHandle }, fan);
      return {
        rapperHandle: c.rapperHandle,
        rapperName: c.rapperName,
        supporterNo: c.supporterNo,
        firstSupportedAt: c.firstSupportedAt,
        total: mine?.total ?? 0,
        rank: mine?.rank ?? 0,
        supportersNow,
        discovery: discoveryScore(c, supportersNow),
        topMonths: topSupporterMonths(supports, c.rapperHandle, fan, currentMonth),
      };
    })
    .sort((a, b) => b.total - a.total || a.firstSupportedAt.localeCompare(b.firstSupportedAt));
  return {
    fan,
    rows,
    totalGiven: rows.reduce((sum, r) => sum + r.total, 0),
    discovery: rows.reduce((sum, r) => sum + r.discovery, 0),
    topNow: rows.filter((r) => r.rank === 1).length,
  };
}

/** 팬 ID 가 URL 에 들어가도 되는 모양인가(브라우저가 만든 "fan-xxxxxxxx", 예시 "fan-early" 등). */
export const isFanId = (value: string) => /^fan-[a-z0-9-]{1,40}$/.test(value);
