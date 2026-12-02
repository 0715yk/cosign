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

interface LedgerState {
  hydrated: boolean;
  /** 이 브라우저의 팬 식별자. 테스트넷 단계부터 지갑 주소로 바뀐다 */
  fan: string;
  rappers: Rapper[];
  supports: Support[];
  chain: LedgerEntry[];
  setHydrated: () => void;
  support: (rapperHandle: string, amount: number) => Promise<Support>;
  registerRapper: (rapper: Omit<Rapper, "registeredAt">) => Promise<Rapper>;
  reset: () => void;
}

const newId = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : String(Date.now()));
const newFan = () => `fan-${newId().slice(0, 8)}`;

const seed = () => ({ fan: newFan(), rappers: [...SAMPLE_RAPPERS], supports: [...SAMPLE_SUPPORTS], chain: [] as LedgerEntry[] });

export const useLedgerStore = create<LedgerState>()(
  persist(
    (set, get): LedgerState => ({
      hydrated: false as boolean,
      ...seed(),
      setHydrated: () => set({ hydrated: true }),

      async support(rapperHandle, amount) {
        const { supports, chain, fan } = get();
        const at = new Date().toISOString();
        const entry: Support = { id: newId(), rapperHandle, fan, amount, at, supporterNo: nextSupporterNo(supports, rapperHandle, fan) };
        const nextChain = await appendEntry(chain, "support", { rapperHandle, fan, amount, supporterNo: entry.supporterNo }, at);
        set({ supports: [...supports, entry], chain: nextChain });
        return entry;
      },

      async registerRapper(draft) {
        const { rappers, chain } = get();
        const at = new Date().toISOString();
        const rapper: Rapper = { ...draft, registeredAt: at };
        const nextChain = await appendEntry(chain, "rapper.registered", { handle: rapper.handle, name: rapper.name }, at);
        set({ rappers: [...rappers, rapper], chain: nextChain });
        return rapper;
      },

      reset() {
        set(seed());
      },
    }),
    {
      name: "cosign.ledger.v1",
      partialize: (s) => ({ fan: s.fan, rappers: s.rappers, supports: s.supports, chain: s.chain }),
      // 예시 래퍼는 항상 코드의 최신 값, 저장본에서는 직접 등록한 래퍼만(mergeRappers 주석 참고).
      merge: (persisted, current) => {
        const saved = (persisted ?? {}) as Partial<LedgerState>;
        return { ...current, ...saved, rappers: mergeRappers(SAMPLE_RAPPERS, saved.rappers) };
      },
      // 저장된 값을 읽은 뒤 hydrated 를 켠다. create() 가 끝나기 전에 불리므로 바깥 변수(useLedgerStore) 대신 상태의 액션을 쓴다.
      onRehydrateStorage: () => (state) => state?.setHydrated(),
    },
  ),
);
