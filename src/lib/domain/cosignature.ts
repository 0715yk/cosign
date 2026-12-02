// 응원·코시그니처·발굴 점수 계산(순수). 저장과 화면은 바깥에서 한다.
import type { Cosignature, Support } from "./types";

/** 이 래퍼를 응원한 적 있는 팬 수. */
export function supporterCount(supports: readonly Support[], rapperHandle: string): number {
  return new Set(supports.filter((s) => s.rapperHandle === rapperHandle).map((s) => s.fan)).size;
}

/** 새 응원이 받을 서포터 번호. 이미 응원한 팬이면 처음 번호를 그대로 쓴다. */
export function nextSupporterNo(supports: readonly Support[], rapperHandle: string, fan: string): number {
  const mine = supports.find((s) => s.rapperHandle === rapperHandle && s.fan === fan);
  return mine ? mine.supporterNo : supporterCount(supports, rapperHandle) + 1;
}

export function totalAmount(supports: readonly Support[], rapperHandle: string): number {
  return supports.filter((s) => s.rapperHandle === rapperHandle).reduce((sum, s) => sum + s.amount, 0);
}

/** 팬이 가진 코시그니처 목록. 래퍼마다 하나, 처음 응원한 순서대로. */
export function cosignaturesOf(
  supports: readonly Support[],
  fan: string,
  rapperName: (handle: string) => string,
): Cosignature[] {
  const seen = new Map<string, Cosignature>();
  for (const s of supports) {
    if (s.fan !== fan || seen.has(s.rapperHandle)) continue;
    seen.set(s.rapperHandle, {
      rapperHandle: s.rapperHandle,
      rapperName: rapperName(s.rapperHandle),
      fan,
      supporterNo: s.supporterNo,
      firstSupportedAt: s.at,
    });
  }
  return [...seen.values()];
}

export function cosignatureLabel(c: Pick<Cosignature, "rapperName" | "supporterNo">): string {
  return `${c.rapperName}의 ${c.supporterNo}번째 코시그니처`;
}

/**
 * 발굴 점수: 내가 응원할 때 몇 번째였나(supporterNo) 대비 지금 서포터가 몇 명인가.
 * 일찍 응원했고 그 뒤로 많이 늘었을수록 높다. 1번째 서포터가 지금 100명이면 99점.
 * 정한 것(2026-12-02): 단순 차이로 둔다. 가중치는 쇼케이스를 붙일 때 다시 본다.
 */
export function discoveryScore(cosignature: Pick<Cosignature, "supporterNo">, currentSupporters: number): number {
  return Math.max(0, currentSupporters - cosignature.supporterNo);
}

/** 그 래퍼를 먼저 알아본 사람들: 팬마다 첫 응원 하나, 서포터 번호 순. */
export function firstSupporters(supports: readonly Support[], rapperHandle: string, limit = Infinity): Support[] {
  const seen = new Set<string>();
  const firsts: Support[] = [];
  for (const s of [...supports].filter((x) => x.rapperHandle === rapperHandle).sort((a, b) => a.at.localeCompare(b.at))) {
    if (seen.has(s.fan)) continue;
    seen.add(s.fan);
    firsts.push(s);
  }
  return firsts.sort((a, b) => a.supporterNo - b.supporterNo).slice(0, limit);
}

/** 응원·댓글 화면에서 고를 수 있는 금액(테스트 토큰). 응원 다이얼로그와 댓글 입력이 같이 쓴다. */
export const SUPPORT_AMOUNTS = [1, 5, 10, 50] as const;

/** 그 곡에 보낸 응원 합계. */
export function workTotal(supports: readonly Support[], rapperHandle: string, workId: string): number {
  return supports.filter((s) => s.rapperHandle === rapperHandle && s.workId === workId).reduce((sum, s) => sum + s.amount, 0);
}
