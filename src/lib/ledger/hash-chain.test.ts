import { describe, expect, it } from "vitest";
import { GENESIS_HASH, appendEntry, canonical, verifyChain, type LedgerEntry } from "./hash-chain";

async function sample(): Promise<LedgerEntry[]> {
  let chain: LedgerEntry[] = [];
  chain = await appendEntry(chain, "rapper.registered", { handle: "jay" }, "2026-11-01T00:00:00Z");
  chain = await appendEntry(chain, "support", { rapper: "jay", fan: "fanA", amount: 10, supporterNo: 1 }, "2026-11-02T00:00:00Z");
  chain = await appendEntry(chain, "support", { rapper: "jay", fan: "fanB", amount: 5, supporterNo: 2 }, "2026-11-03T00:00:00Z");
  return chain;
}

describe("해시 체인", () => {
  it("빈 체인은 통과, 첫 항목은 제네시스 해시를 가리킨다", async () => {
    expect(await verifyChain([])).toEqual({ ok: true, length: 0 });
    const chain = await sample();
    expect(chain[0].prevHash).toBe(GENESIS_HASH);
    expect(chain[2].prevHash).toBe(chain[1].hash);
    expect(await verifyChain(chain)).toEqual({ ok: true, length: 3 });
  });

  it("같은 내용이면 같은 해시(키 순서 무관), 내용이 다르면 다른 해시", async () => {
    const a = await appendEntry([], "x", { b: 1, a: 2 }, "t");
    const b = await appendEntry([], "x", { a: 2, b: 1 }, "t");
    const c = await appendEntry([], "x", { a: 2, b: 2 }, "t");
    expect(a[0].hash).toBe(b[0].hash);
    expect(a[0].hash).not.toBe(c[0].hash);
    expect(canonical({ b: [1, { d: 1, c: 2 }], a: undefined })).toBe('{"b":[1,{"c":2,"d":1}]}');
  });

  it("고정값: 해시 입력 형식이 바뀌면 브라우저에 저장된 체인이 전부 깨지므로 값을 박아 둔다", async () => {
    const chain = await appendEntry([], "support", { rapperHandle: "jay", fan: "fanA", amount: 5, supporterNo: 1 }, "2026-12-02T00:00:00Z");
    expect(chain[0].hash).toBe("74535bac469c1f6ad234877f4df8635c0c5cee1dc94e938b09ce7e5426b725cb");
  });

  it("중간 항목의 금액을 고치면 그 자리에서 어긋난다", async () => {
    const chain = await sample();
    const tampered = chain.map((e, i) => (i === 1 ? { ...e, payload: { ...(e.payload as object), amount: 999 } } : e));
    expect(await verifyChain(tampered)).toEqual({ ok: false, brokenAt: 1, reason: "hash" });
  });

  it("항목을 빼면 연결이 끊긴 자리를 가리킨다", async () => {
    const chain = await sample();
    const removed = [chain[0], { ...chain[2], index: 1 }];
    expect(await verifyChain(removed)).toEqual({ ok: false, brokenAt: 1, reason: "link" });
  });

  it("appendEntry 는 원본 체인을 바꾸지 않는다", async () => {
    const chain = await sample();
    const copy = structuredClone(chain);
    await appendEntry(chain, "support", { x: 1 }, "t");
    expect(chain).toEqual(copy);
  });
});
