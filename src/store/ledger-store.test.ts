// @vitest-environment jsdom
// 원장 = 예시 기록(매번 다시 쌓음) + 내 기록(mine). 응원·내리기·등록이 원장과 상태에 같이 남는지 지킨다
// (worklog/2026-12-02-sample-supports-missing-from-ledger.md, worklog/2026-12-02-ledger-rebuilt-from-samples.md).
import { beforeEach, describe, expect, it } from "vitest";
import { SAMPLE_RAPPERS, SAMPLE_SUPPORTS } from "@/lib/domain/sample-data";
import { verifyChain } from "@/lib/ledger/hash-chain";
import { KIND } from "@/lib/ledger/records";
import { useLedgerStore } from "./ledger-store";

const SAMPLE_COUNT = SAMPLE_RAPPERS.length + SAMPLE_SUPPORTS.length;

describe("옛 저장본 이전(persist merge)", () => {
  it("v1(원장째 저장, workId 없는 응원)을 열면 내 기록·팬 ID 는 남고 예시는 코드 값, 원장 검증 통과", async () => {
    localStorage.setItem(
      "cosign.ledger.v1",
      JSON.stringify({
        state: {
          fan: "fan-old00001",
          rappers: [{ handle: "b-rave", name: "B", tagline: "", from: "", genres: [], works: [], registeredAt: "2026-12-02T03:56:33Z" }],
          supports: [
            { id: "s1", rapperHandle: "jay-k", fan: "fan-early", amount: 10, at: "2026-11-19T10:00:00Z", supporterNo: 1 },
            { id: "x1", rapperHandle: "jay-k", fan: "fan-old00001", amount: 50, at: "2026-12-02T03:52:37Z", supporterNo: 4 },
          ],
          chain: [
            { index: 0, at: "2026-11-19T10:00:00Z", kind: KIND.support, payload: { rapperHandle: "jay-k", fan: "fan-early", amount: 10, supporterNo: 1 }, prevHash: "0", hash: "a" },
            { index: 1, at: "2026-12-02T03:52:37Z", kind: KIND.support, payload: { rapperHandle: "jay-k", fan: "fan-old00001", amount: 50, supporterNo: 4 }, prevHash: "a", hash: "b" },
            { index: 2, at: "2026-12-02T03:56:33Z", kind: KIND.registered, payload: { handle: "b-rave", name: "B" }, prevHash: "b", hash: "c" },
          ],
          seeded: true,
        },
        version: 0,
      }),
    );
    await useLedgerStore.persist.rehydrate();
    await useLedgerStore.getState().rebuildChain();
    const s = useLedgerStore.getState();
    expect(s.fan).toBe("fan-old00001");
    expect(s.mine.map((r) => r.at)).toEqual(["2026-12-02T03:52:37Z", "2026-12-02T03:56:33Z"]);
    // 회귀: owned 가 없던 저장본도 내 기록의 래퍼 등록(b-rave)으로 내 래퍼를 되찾는다
    expect(s.owned).toEqual(["b-rave"]);
    expect(s.reactions).toEqual([]);
    expect(s.supports.find((x) => x.id === "s1")?.workId).toBe("w1");
    expect(s.supports.some((x) => x.id === "x1")).toBe(true);
    expect(s.rappers.some((r) => r.handle === "b-rave")).toBe(true);
    // 회귀: 곡 없는 옛 응원(x1, 12-02 03:52)은 그 시각 이전 제이케이의 가장 최근 곡(w3 막차, 11-27)으로 채워진다
    expect(s.supports.find((x) => x.id === "x1")?.workId).toBe("w3");
    expect((s.mine[0].payload as { workId?: string }).workId).toBe("w3");
    expect(s.chain).toHaveLength(SAMPLE_COUNT + 2);
    expect(await verifyChain(s.chain)).toEqual({ ok: true, length: SAMPLE_COUNT + 2 });
  });
});

describe("ledger store", () => {
  beforeEach(async () => {
    localStorage.clear();
    await useLedgerStore.getState().reset();
  });

  it("처음 상태: 원장은 예시 기록만, 검증 통과", async () => {
    const { chain } = useLedgerStore.getState();
    expect(chain).toHaveLength(SAMPLE_COUNT);
    expect(await verifyChain(chain)).toEqual({ ok: true, length: SAMPLE_COUNT });
  });

  it("응원은 곡을 가리키고 원장 끝에 붙는다. 다시 쌓아도 해시가 같다", async () => {
    const s = await useLedgerStore.getState().support("jay-k", "w3", 50);
    expect(s).toMatchObject({ workId: "w3", amount: 50 });
    const before = useLedgerStore.getState().chain;
    expect(before.at(-1)?.payload).toMatchObject({ rapperHandle: "jay-k", workId: "w3", amount: 50 });

    await useLedgerStore.getState().rebuildChain();
    const after = useLedgerStore.getState().chain;
    expect(after.map((e) => e.hash)).toEqual(before.map((e) => e.hash));
    expect(await verifyChain(after)).toEqual({ ok: true, length: SAMPLE_COUNT + 1 });
  });

  it("곡 내리기: 원장에 '내림' 기록 한 번, 곡에는 hiddenAt 만 생기고 응원 기록은 그대로", async () => {
    await useLedgerStore.getState().support("jay-k", "w1", 5);
    await useLedgerStore.getState().hideWork("jay-k", "w1");
    await useLedgerStore.getState().hideWork("jay-k", "w1");
    const { chain, rappers, supports } = useLedgerStore.getState();
    expect(chain.filter((e) => e.kind === KIND.workHidden)).toHaveLength(1);
    expect(rappers.find((r) => r.handle === "jay-k")?.works.find((w) => w.id === "w1")?.hiddenAt).toBeTruthy();
    expect(supports.filter((x) => x.workId === "w1").length).toBeGreaterThan(1);
  });

  it("무료 반응은 켜고 끌 수 있고 원장에는 들어가지 않는다", () => {
    const before = useLedgerStore.getState().chain.length;
    useLedgerStore.getState().react("jay-k", "w1", "fire");
    expect(useLedgerStore.getState().reactions).toHaveLength(1);
    useLedgerStore.getState().react("jay-k", "w1", "fire");
    expect(useLedgerStore.getState().reactions).toHaveLength(0);
    expect(useLedgerStore.getState().chain).toHaveLength(before);
  });

  it("댓글은 응원으로 원장에 남는다(메시지 포함)", async () => {
    await useLedgerStore.getState().support("jay-k", "w1", 1, "  좋다  ");
    const last = useLedgerStore.getState().chain.at(-1);
    expect(last?.payload).toMatchObject({ amount: 1, message: "좋다" });
  });

  it("새 게시물: 내 래퍼에는 곡이 생기고 '올림' 기록이 원장에 남는다. 남의 래퍼에는 못 올린다", async () => {
    await expect(useLedgerStore.getState().postWork("jay-k", { title: "남의 곡", youtubeId: "jNQXAC9IVRw" })).rejects.toThrow("내 래퍼");
    await useLedgerStore.getState().registerRapper({ handle: "poster", name: "P", tagline: "", from: "", genres: [], works: [] });
    const work = await useLedgerStore.getState().postWork("poster", { title: "새 곡", youtubeId: "jNQXAC9IVRw" });
    const { rappers, chain } = useLedgerStore.getState();
    expect(rappers.find((r) => r.handle === "poster")?.works.at(-1)).toEqual(work);
    expect(chain.at(-1)).toMatchObject({ kind: KIND.workPosted, payload: { rapperHandle: "poster", workId: work.id, youtubeId: "jNQXAC9IVRw" } });
    expect(await verifyChain(chain)).toMatchObject({ ok: true });
  });

  it("내 래퍼에게는 응원·댓글·반응이 안 된다(원장·상태 그대로)", async () => {
    await useLedgerStore.getState().registerRapper({ handle: "me-rap", name: "Me", tagline: "", from: "", genres: [], works: [] });
    const work = await useLedgerStore.getState().postWork("me-rap", { title: "내 곡", youtubeId: "jNQXAC9IVRw" });
    const before = useLedgerStore.getState();
    await expect(before.support("me-rap", work.id, 5)).rejects.toThrow("내 래퍼");
    await expect(before.support("me-rap", work.id, 1, "셀프 댓글")).rejects.toThrow("내 래퍼");
    before.react("me-rap", work.id, "fire");
    const after = useLedgerStore.getState();
    expect(after.supports).toHaveLength(before.supports.length);
    expect(after.reactions).toHaveLength(0);
    expect(after.chain).toHaveLength(before.chain.length);
  });

  it("래퍼 등록은 이 브라우저 소유(owned)로 남는다", async () => {
    await useLedgerStore.getState().registerRapper({ handle: "b-rave", name: "B", tagline: "", from: "", genres: [], works: [] });
    expect(useLedgerStore.getState().owned).toEqual(["b-rave"]);
  });
});
