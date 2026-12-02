import { describe, expect, it } from "vitest";
import {
  cosignatureLabel,
  cosignaturesOf,
  discoveryScore,
  firstSupporters,
  nextSupporterNo,
  supporterCount,
  totalAmount,
  workTotal,
} from "./cosignature";
import type { Support } from "./types";

const s = (id: string, rapperHandle: string, fan: string, amount: number, supporterNo: number, at = "2026-12-01T00:00:00Z"): Support =>
  ({ id, rapperHandle, fan, amount, at, supporterNo });

const supports: Support[] = [
  s("1", "jay", "fanA", 10, 1, "2026-11-01T00:00:00Z"),
  s("2", "jay", "fanB", 5, 2, "2026-11-02T00:00:00Z"),
  s("3", "jay", "fanA", 20, 1, "2026-11-03T00:00:00Z"), // 같은 팬이 또 응원
  s("4", "mina", "fanB", 7, 1, "2026-11-04T00:00:00Z"),
];

describe("서포터 수와 번호", () => {
  it("같은 팬은 한 명으로 센다", () => {
    expect(supporterCount(supports, "jay")).toBe(2);
    expect(supporterCount(supports, "nobody")).toBe(0);
  });

  it("처음 응원하는 팬은 다음 번호, 이미 응원한 팬은 처음 번호", () => {
    expect(nextSupporterNo(supports, "jay", "fanC")).toBe(3);
    expect(nextSupporterNo(supports, "jay", "fanA")).toBe(1);
    expect(nextSupporterNo(supports, "new", "fanA")).toBe(1);
  });

  it("합계는 그 래퍼 것만 더한다", () => {
    expect(totalAmount(supports, "jay")).toBe(35);
  });
});

describe("코시그니처", () => {
  it("래퍼마다 하나, 처음 응원 시각과 번호를 쓴다", () => {
    const list = cosignaturesOf(supports, "fanA", (h) => h.toUpperCase());
    expect(list).toEqual([
      { rapperHandle: "jay", rapperName: "JAY", fan: "fanA", supporterNo: 1, firstSupportedAt: "2026-11-01T00:00:00Z" },
    ]);
    expect(cosignaturesOf(supports, "fanB", (h) => h).map((c) => c.rapperHandle)).toEqual(["jay", "mina"]);
  });

  it("라벨 문구", () => {
    expect(cosignatureLabel({ rapperName: "제이", supporterNo: 7 })).toBe("제이의 7번째 코시그니처");
  });

  it("발굴 점수는 지금 서포터 수 - 내 번호, 음수는 0", () => {
    expect(discoveryScore({ supporterNo: 1 }, 100)).toBe(99);
    expect(discoveryScore({ supporterNo: 5 }, 5)).toBe(0);
    expect(discoveryScore({ supporterNo: 9 }, 3)).toBe(0);
  });

  it("인자를 바꾸지 않는다", () => {
    const copy = structuredClone(supports);
    cosignaturesOf(supports, "fanA", (h) => h);
    nextSupporterNo(supports, "jay", "fanZ");
    expect(supports).toEqual(copy);
  });
});

describe("먼저 알아본 사람들·곡 합계", () => {
  it("팬마다 첫 응원 하나, 번호 순, limit", () => {
    expect(firstSupporters(supports, "jay").map((x) => [x.fan, x.supporterNo, x.id])).toEqual([
      ["fanA", 1, "1"],
      ["fanB", 2, "2"],
    ]);
    expect(firstSupporters(supports, "jay", 1)).toHaveLength(1);
    expect(firstSupporters(supports, "nobody")).toEqual([]);
  });

  it("곡 합계는 그 곡 응원만", () => {
    const withWork = supports.map((x, i) => ({ ...x, workId: i % 2 ? "w2" : "w1" }));
    expect(workTotal(withWork, "jay", "w1")).toBe(30);
    expect(workTotal(withWork, "jay", "w2")).toBe(5);
  });
});
