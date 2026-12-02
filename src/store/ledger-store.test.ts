// @vitest-environment jsdom
// 옛 저장본(예시 없는 체인)을 예시 뒤로 다시 쌓는 ensureSeeded 를 지킨다(worklog/2026-12-02-sample-supports-missing-from-ledger.md).
import { beforeEach, describe, expect, it } from "vitest";
import { SAMPLE_RAPPERS, SAMPLE_SUPPORTS } from "@/lib/domain/sample-data";
import { appendEntry, verifyChain } from "@/lib/ledger/hash-chain";
import { KIND } from "@/lib/ledger/records";
import { useLedgerStore } from "./ledger-store";

const SAMPLE_COUNT = SAMPLE_RAPPERS.length + SAMPLE_SUPPORTS.length;

describe("ensureSeeded", () => {
  beforeEach(() => localStorage.clear());

  it("옛 저장본: 예시 기록을 앞에 쌓고 내 기록을 뒤에 다시 붙인다. 두 번 불러도 그대로", async () => {
    const mine = await appendEntry([], KIND.support, { rapperHandle: "jay-k", fan: "fan-me", amount: 50, supporterNo: 4 }, "2026-12-02T03:52:37Z");
    useLedgerStore.setState({ chain: mine, seeded: false });

    await useLedgerStore.getState().ensureSeeded();
    const once = useLedgerStore.getState();
    expect(once.seeded).toBe(true);
    expect(once.chain).toHaveLength(SAMPLE_COUNT + 1);
    expect(once.chain.slice(0, SAMPLE_COUNT).every((e) => e.at < mine[0].at)).toBe(true);
    expect(once.chain.at(-1)?.payload).toEqual(mine[0].payload);
    expect(await verifyChain(once.chain)).toEqual({ ok: true, length: SAMPLE_COUNT + 1 });

    await useLedgerStore.getState().ensureSeeded();
    expect(useLedgerStore.getState().chain.map((e) => e.hash)).toEqual(once.chain.map((e) => e.hash));
  });

  it("처음 상태로 되돌리면 예시 기록만 남는다", async () => {
    await useLedgerStore.getState().reset();
    expect(useLedgerStore.getState().chain).toHaveLength(SAMPLE_COUNT);
  });
});
