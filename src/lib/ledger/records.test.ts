import { describe, expect, it } from "vitest";
import { SAMPLE_RAPPERS, SAMPLE_SUPPORTS } from "@/lib/domain/sample-data";
import type { Rapper, Support } from "@/lib/domain/types";
import { verifyChain } from "./hash-chain";
import { KIND, buildChain, concernsRapper, concernsWork, myRecordsFromChain, sampleRecords } from "./records";

const rapper = (handle: string, registeredAt: string): Rapper => ({
  handle, name: handle, tagline: "", from: "", genres: [], works: [], registeredAt,
});
const support = (rapperHandle: string, fan: string, at: string, supporterNo: number): Support => ({
  id: fan, rapperHandle, fan, amount: 1, at, supporterNo,
});

describe("sampleRecords", () => {
  it("등록과 응원을 시간순으로 섞고, 같은 시각이면 등록이 먼저", () => {
    const records = sampleRecords(
      [rapper("a", "2026-11-02T00:00:00Z"), rapper("b", "2026-11-01T00:00:00Z")],
      [support("a", "f1", "2026-11-02T00:00:00Z", 1), support("b", "f2", "2026-11-01T12:00:00Z", 1)],
    );
    expect(records.map((r) => [r.kind, r.at])).toEqual([
      [KIND.registered, "2026-11-01T00:00:00Z"],
      [KIND.support, "2026-11-01T12:00:00Z"],
      [KIND.registered, "2026-11-02T00:00:00Z"],
      [KIND.support, "2026-11-02T00:00:00Z"],
    ]);
  });

  it("회귀: 화면의 예시 응원은 모두 원장 기록이 된다", async () => {
    const chain = await buildChain(sampleRecords(SAMPLE_RAPPERS, SAMPLE_SUPPORTS));
    expect(chain).toHaveLength(SAMPLE_RAPPERS.length + SAMPLE_SUPPORTS.length);
    expect(chain.filter((e) => concernsRapper(e, "jay-k") && e.kind === KIND.support)).toHaveLength(
      SAMPLE_SUPPORTS.filter((s) => s.rapperHandle === "jay-k").length,
    );
    expect(await verifyChain(chain)).toEqual({ ok: true, length: chain.length });
  });
});

describe("myRecordsFromChain", () => {
  it("옛 체인에서 예시 등록·예시 팬 응원을 빼고 내 기록만 순서대로", () => {
    const chain = [
      { kind: KIND.registered, payload: { handle: "jay-k", name: "J" }, at: "1" },
      { kind: KIND.support, payload: { rapperHandle: "jay-k", fan: "fan-early", amount: 10, supporterNo: 1 }, at: "2" },
      { kind: KIND.support, payload: { rapperHandle: "jay-k", fan: "me", amount: 50, supporterNo: 4 }, at: "3" },
      { kind: KIND.registered, payload: { handle: "b-rave", name: "B" }, at: "4" },
      { kind: KIND.workHidden, payload: { rapperHandle: "b-rave", workId: "w", title: "t" }, at: "5" },
    ];
    expect(myRecordsFromChain(chain, [{ handle: "jay-k" }], [{ fan: "fan-early" }]).map((r) => r.at)).toEqual(["3", "4", "5"]);
    expect(myRecordsFromChain([], [{ handle: "jay-k" }], [{ fan: "fan-early" }])).toEqual([]);
  });
});

describe("concernsRapper", () => {
  it("그 래퍼의 등록과 그 래퍼에게 간 응원만", () => {
    expect(concernsRapper({ kind: KIND.registered, payload: { handle: "a", name: "A" } }, "a")).toBe(true);
    expect(concernsRapper({ kind: KIND.support, payload: { rapperHandle: "a", fan: "f", amount: 1, supporterNo: 1 } }, "a")).toBe(true);
    expect(concernsRapper({ kind: KIND.support, payload: { rapperHandle: "b", fan: "f", amount: 1, supporterNo: 1 } }, "a")).toBe(false);
    expect(concernsRapper({ kind: KIND.workHidden, payload: { rapperHandle: "a", workId: "w", title: "t" } }, "a")).toBe(true);
    expect(concernsRapper({ kind: "other", payload: { handle: "a" } }, "a")).toBe(false);
  });
});

describe("concernsWork", () => {
  it("그 곡의 응원·내림 기록만", () => {
    const sup = (rapperHandle: string, workId?: string) => ({ kind: KIND.support, payload: { rapperHandle, workId, fan: "f", amount: 1, supporterNo: 1 } });
    expect(concernsWork(sup("a", "w1"), "a", "w1")).toBe(true);
    expect(concernsWork(sup("a", "w2"), "a", "w1")).toBe(false);
    expect(concernsWork(sup("b", "w1"), "a", "w1")).toBe(false);
    expect(concernsWork(sup("a"), "a", "w1")).toBe(false);
    expect(concernsWork({ kind: KIND.workHidden, payload: { rapperHandle: "a", workId: "w1", title: "t" } }, "a", "w1")).toBe(true);
    expect(concernsWork({ kind: KIND.registered, payload: { handle: "a", name: "A" } }, "a", "w1")).toBe(false);
    expect(concernsWork({ kind: KIND.workPosted, payload: { rapperHandle: "a", workId: "w1", title: "t", youtubeId: "y" } }, "a", "w1")).toBe(true);
    expect(concernsRapper({ kind: KIND.workPosted, payload: { rapperHandle: "a", workId: "w1", title: "t", youtubeId: "y" } }, "a")).toBe(true);
  });
});
