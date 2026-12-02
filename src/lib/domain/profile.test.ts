import { describe, expect, it } from "vitest";
import { fanProfile, isFanId } from "./profile";
import type { Rapper, Support } from "./types";

const rapper = (handle: string, name: string): Rapper => ({
  handle, name, tagline: "", from: "", genres: [], works: [], registeredAt: "2026-10-01T00:00:00Z",
});
let n = 0;
const s = (rapperHandle: string, fan: string, amount: number, at: string, supporterNo: number): Support => ({
  id: `s${++n}`, rapperHandle, workId: "w", fan, amount, at, supporterNo,
});

const rappers = [rapper("jay", "제이"), rapper("mina", "미나")];
const supports = [
  s("jay", "me", 10, "2026-11-01T00:00:00Z", 1),
  s("jay", "rival", 30, "2026-11-02T00:00:00Z", 2),
  s("jay", "late", 1, "2026-11-03T00:00:00Z", 3),
  s("mina", "rival", 5, "2026-11-04T00:00:00Z", 1),
  s("mina", "me", 50, "2026-11-05T00:00:00Z", 2),
];

describe("fanProfile", () => {
  it("래퍼별 번호·금액·순위·발굴 점수, 보낸 금액 큰 래퍼부터", () => {
    const p = fanProfile(supports, rappers, "me", "2026-12");
    expect(p.rows.map((r) => [r.rapperName, r.supporterNo, r.total, r.rank, r.supportersNow, r.discovery])).toEqual([
      ["미나", 2, 50, 1, 2, 0],
      ["제이", 1, 10, 2, 3, 2],
    ]);
    expect(p).toMatchObject({ totalGiven: 60, discovery: 2, topNow: 1 });
  });

  it("끝난 달 탑 서포터 기록", () => {
    expect(fanProfile(supports, rappers, "me", "2026-12").rows.find((r) => r.rapperName === "미나")?.topMonths).toEqual(["2026-11"]);
    expect(fanProfile(supports, rappers, "me", "2026-11").rows[0].topMonths).toEqual([]);
  });

  it("응원한 적 없는 사람은 빈 페이지", () => {
    expect(fanProfile(supports, rappers, "nobody", "2026-12")).toEqual({ fan: "nobody", rows: [], totalGiven: 0, discovery: 0, topNow: 0 });
  });
});

describe("isFanId", () => {
  it.each(["fan-early", "fan-93d4ae92"])("허용: %s", (v) => expect(isFanId(v)).toBe(true));
  it.each(["", "early", "fan-", "fan-<script>", "FAN-x"])("거부: %s", (v) => expect(isFanId(v)).toBe(false));
});
