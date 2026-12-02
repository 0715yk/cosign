"use client";

// 토이 단계의 저장소: 래퍼·응원·원장(해시 체인)을 브라우저 localStorage 에 둔다.
// 서버도 블록체인도 아직 없다. 2단계에서 응원·배지 기록을 테스트넷으로 옮긴다(docs/product.md).
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { nextSupporterNo } from "@/lib/domain/cosignature";
import { mergeRappers } from "@/lib/domain/merge-saved";
import { SAMPLE_RAPPERS, SAMPLE_SUPPORTS } from "@/lib/domain/sample-data";
import type { Rapper, Support } from "@/lib/domain/types";
import { appendEntry, type LedgerEntry } from "@/lib/ledger/hash-chain";
import { buildChain, registeredRecord, reseedRecords, sampleRecords, supportRecord } from "@/lib/ledger/records";

interface LedgerState {
  hydrated: boolean;
  /** 이 브라우저의 팬 식별자. 테스트넷 단계부터 지갑 주소로 바뀐다 */
  fan: string;
  rappers: Rapper[];
  supports: Support[];
  chain: LedgerEntry[];
  /** 예시 데이터가 원장에 들어갔는가(저장한다). 옛 저장본은 false 라 처음 열 때 한 번 다시 쌓는다 */
  seeded: boolean;
  setHydrated: () => void;
  /** 원장 맨 앞에 예시 기록을 넣고 그 뒤에 이 브라우저의 기록을 다시 이어 붙인다 */
  ensureSeeded: () => Promise<void>;
  support: (rapperHandle: string, amount: number) => Promise<Support>;
  registerRapper: (rapper: Omit<Rapper, "registeredAt">) => Promise<Rapper>;
  reset: () => Promise<void>;
}

const newId = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : String(Date.now()));
const newFan = () => `fan-${newId().slice(0, 8)}`;

const seed = () => ({
  fan: newFan(),
  rappers: [...SAMPLE_RAPPERS],
  supports: [...SAMPLE_SUPPORTS],
  chain: [] as LedgerEntry[],
  seeded: false,
});


export const useLedgerStore = create<LedgerState>()(
  persist(
    (set, get): LedgerState => ({
      hydrated: false as boolean,
      ...seed(),
      setHydrated: () => set({ hydrated: true }),

      async ensureSeeded() {
        if (get().seeded) return;
        // 옛 저장본(예시 없이 내 기록만 있는 체인)도 예시 뒤에 그대로 다시 이어 붙인다. 로컬 POC 라 해시가 새로 계산되는 것을 허용한다.
        const chain = await buildChain(reseedRecords(sampleRecords(SAMPLE_RAPPERS, SAMPLE_SUPPORTS), get().chain));
        set({ chain, seeded: true });
      },

      async support(rapperHandle, amount) {
        const { supports, chain, fan } = get();
        const at = new Date().toISOString();
        const entry: Support = { id: newId(), rapperHandle, fan, amount, at, supporterNo: nextSupporterNo(supports, rapperHandle, fan) };
        const { kind, payload } = supportRecord(entry);
        const nextChain = await appendEntry(chain, kind, payload, at);
        set({ supports: [...supports, entry], chain: nextChain });
        return entry;
      },

      async registerRapper(draft) {
        const { rappers, chain } = get();
        const at = new Date().toISOString();
        const rapper: Rapper = { ...draft, registeredAt: at };
        const { kind, payload } = registeredRecord(rapper);
        const nextChain = await appendEntry(chain, kind, payload, at);
        set({ rappers: [...rappers, rapper], chain: nextChain });
        return rapper;
      },

      async reset() {
        set(seed());
        await get().ensureSeeded();
      },
    }),
    {
      name: "cosign.ledger.v1",
      partialize: (s) => ({ fan: s.fan, rappers: s.rappers, supports: s.supports, chain: s.chain, seeded: s.seeded }),
      // 예시 래퍼는 항상 코드의 최신 값, 저장본에서는 직접 등록한 래퍼만(mergeRappers 주석 참고).
      merge: (persisted, current) => {
        const saved = (persisted ?? {}) as Partial<LedgerState>;
        return { ...current, ...saved, rappers: mergeRappers(SAMPLE_RAPPERS, saved.rappers) };
      },
      // 저장된 값을 읽은 뒤 hydrated 를 켠다. create() 가 끝나기 전에 불리므로 바깥 변수(useLedgerStore) 대신 상태의 액션을 쓴다.
      // 예시 기록을 쌓는 일은 해시 계산(비동기)이라 hydrated 를 켜기 전에 끝낸다.
      onRehydrateStorage: () => (state) => {
        if (!state) return;
        state.ensureSeeded().finally(() => state.setHydrated());
      },
    },
  ),
);
