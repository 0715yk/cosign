import { describe, expect, it } from "vitest";
import { SAMPLE_RAPPERS, SAMPLE_SUPPORTS } from "@/lib/domain/sample-data";
import type { Rapper, Support } from "@/lib/domain/types";
import { verifyChain } from "./hash-chain";
import { KIND, buildChain, concernsRapper, reseedRecords, sampleRecords, type PendingRecord } from "./records";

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

describe("reseedRecords", () => {
  it("예시를 앞에, 내 기록을 원래 순서대로 뒤에", () => {
    const samples: PendingRecord[] = [{ kind: KIND.registered, payload: { handle: "a", name: "A" }, at: "2026-11-01" }];
    const mine = [
      { kind: KIND.support, payload: { rapperHandle: "a", fan: "me", amount: 5, supporterNo: 1 }, at: "2026-12-02T01" },
      { kind: KIND.registered, payload: { handle: "me-rapper", name: "Me" }, at: "2026-12-02T02" },
    ];
    expect(reseedRecords(samples, mine)).toEqual([...samples, ...mine]);
    expect(reseedRecords(samples, [])).toEqual(samples);
  });
});

describe("concernsRapper", () => {
  it("그 래퍼의 등록과 그 래퍼에게 간 응원만", () => {
    expect(concernsRapper({ kind: KIND.registered, payload: { handle: "a", name: "A" } }, "a")).toBe(true);
    expect(concernsRapper({ kind: KIND.support, payload: { rapperHandle: "a", fan: "f", amount: 1, supporterNo: 1 } }, "a")).toBe(true);
    expect(concernsRapper({ kind: KIND.support, payload: { rapperHandle: "b", fan: "f", amount: 1, supporterNo: 1 } }, "a")).toBe(false);
    expect(concernsRapper({ kind: "other", payload: { handle: "a" } }, "a")).toBe(false);
  });
});
