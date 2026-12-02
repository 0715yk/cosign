import { describe, expect, it } from "vitest";
import { currentMonthOf, monthLabel, rankOf, rankSupporters, topSupporterMonths } from "./ranking";
import type { Support } from "./types";

let n = 0;
const s = (fan: string, amount: number, at: string, workId = "w1", rapperHandle = "jay"): Support => ({
  id: `s${++n}`, rapperHandle, workId, fan, amount, at, supporterNo: 1,
});

const supports: Support[] = [
  s("early", 10, "2026-11-01T00:00:00Z"),
  s("big", 30, "2026-11-05T00:00:00Z", "w2"),
  s("early", 25, "2026-11-10T00:00:00Z", "w2"), // early 누적 35
  s("tie", 35, "2026-11-20T00:00:00Z"), // early 와 같은 35, 늦게 시작
  s("dec", 100, "2026-12-01T00:00:00Z"),
  s("other", 999, "2026-11-02T00:00:00Z", "x", "someone-else"),
];

describe("rankSupporters", () => {
  it("래퍼 누적: 금액 내림차순, 같으면 먼저 시작한 팬이 앞, 다른 래퍼 응원은 빼고", () => {
    expect(rankSupporters(supports, { rapperHandle: "jay" }).map((r) => [r.rank, r.fan, r.total, r.count])).toEqual([
      [1, "dec", 100, 1],
      [2, "early", 35, 2],
      [3, "tie", 35, 1],
      [4, "big", 30, 1],
    ]);
  });

  it("곡 단위: 그 곡에 보낸 응원만", () => {
    expect(rankSupporters(supports, { rapperHandle: "jay", workId: "w2" }).map((r) => [r.fan, r.total])).toEqual([
      ["big", 30],
      ["early", 25],
    ]);
  });

  it("월 단위: 그 달 응원만", () => {
    expect(rankSupporters(supports, { rapperHandle: "jay", month: "2026-12" }).map((r) => r.fan)).toEqual(["dec"]);
  });

  it("응원이 없으면 빈 목록, 인자를 바꾸지 않는다", () => {
    const copy = structuredClone(supports);
    expect(rankSupporters(supports, { rapperHandle: "nobody" })).toEqual([]);
    expect(supports).toEqual(copy);
  });
});

describe("rankOf", () => {
  it("내 순위, 없으면 null", () => {
    expect(rankOf(supports, { rapperHandle: "jay" }, "early")?.rank).toBe(2);
    expect(rankOf(supports, { rapperHandle: "jay" }, "stranger")).toBeNull();
  });
});

describe("topSupporterMonths", () => {
  it("끝난 달의 1위만 영구 기록. 진행 중인 달은 빼고", () => {
    expect(topSupporterMonths(supports, "jay", "early", "2026-12")).toEqual(["2026-11"]);
    expect(topSupporterMonths(supports, "jay", "dec", "2026-12")).toEqual([]);
    expect(topSupporterMonths(supports, "jay", "dec", "2027-01")).toEqual(["2026-12"]);
  });

  it("월 라벨과 지금 달", () => {
    expect(monthLabel("2026-11")).toBe("2026년 11월");
    expect(currentMonthOf(new Date("2026-12-02T03:00:00Z"))).toBe("2026-12");
  });
});
