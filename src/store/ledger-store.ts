"use client";

// 토이 단계의 저장소: 래퍼·응원·원장(해시 체인)을 브라우저 localStorage 에 둔다.
// 서버도 블록체인도 아직 없다. 2단계에서 응원·배지 기록을 테스트넷으로 옮긴다(docs/product.md).
//
// 원장 = 예시 기록(코드에서 매번 다시 만든다) + 이 브라우저의 기록(mine, 저장한다).
// 2026-12-02: 예시를 원장째로 저장했더니 예시 데이터를 바꿀 때마다 저장본의 원장과 화면 데이터가 어긋났다.
// 그래서 원장은 저장하지 않고 열 때 다시 쌓는다. 로컬 POC 라 예시가 바뀌면 내 기록의 해시도 다시 계산되는 것을 허용한다.
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { nextSupporterNo } from "@/lib/domain/cosignature";
import { fillLegacyWork, guessWorkId } from "@/lib/domain/legacy-work";
import { mergeRappers, mergeSupports } from "@/lib/domain/merge-saved";
import { toggleReaction, type Reaction, type ReactionKey } from "@/lib/domain/reaction";
import { SAMPLE_RAPPERS, SAMPLE_SUPPORTS } from "@/lib/domain/sample-data";
import type { Rapper, Support, Work } from "@/lib/domain/types";
import { appendEntry, type LedgerEntry } from "@/lib/ledger/hash-chain";
import {
  KIND,
  buildChain,
  myRecordsFromChain,
  registeredRecord,
  sampleRecords,
  supportRecord,
  type PendingRecord,
  type SupportPayload,
} from "@/lib/ledger/records";

interface LedgerState {
  hydrated: boolean;
  /** 이 브라우저의 팬 식별자. 테스트넷 단계부터 지갑 주소로 바뀐다 */
  fan: string;
  rappers: Rapper[];
  supports: Support[];
  /** 이 브라우저에서 등록한 래퍼(곡 내리기 같은 래퍼 본인 기능을 이 브라우저에서만 보인다). 계정이 생기면 바뀐다 */
  owned: string[];
  /** 무료 반응. 응원이 아니라 원장에 넣지 않는다(reaction.ts) */
  reactions: Reaction[];
  /** 이 브라우저에서 남긴 원장 기록(저장한다) */
  mine: PendingRecord[];
  /** 화면에 보이는 원장. 예시 기록 + mine 으로 열 때마다 다시 쌓는다(저장하지 않는다) */
  chain: LedgerEntry[];
  setHydrated: () => void;
  rebuildChain: () => Promise<void>;
  /** message 를 주면 댓글이 붙은 응원(댓글은 응원과 함께만 쓴다) */
  support: (rapperHandle: string, workId: string, amount: number, message?: string) => Promise<Support>;
  registerRapper: (rapper: Omit<Rapper, "registeredAt">) => Promise<Rapper>;
  hideWork: (rapperHandle: string, workId: string) => Promise<void>;
  react: (rapperHandle: string, workId: string, key: ReactionKey) => void;
  /** 래퍼 본인이 새 곡을 올린다. 올린 기록이 원장에 남는다 */
  postWork: (rapperHandle: string, work: Pick<Work, "title" | "youtubeId">) => Promise<Work>;
  reset: () => Promise<void>;
}

const newId = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : String(Date.now()));
const newFan = () => `fan-${newId().slice(0, 8)}`;

const seed = () => ({
  fan: newFan(),
  rappers: [...SAMPLE_RAPPERS],
  supports: [...SAMPLE_SUPPORTS],
  owned: [] as string[],
  reactions: [] as Reaction[],
  mine: [] as PendingRecord[],
  chain: [] as LedgerEntry[],
});

/** 원장 기록 중 곡 없는 옛 응원에 곡을 채운다(응원 목록과 같은 규칙: guessWorkId). */
function fillLegacyRecord(record: PendingRecord, rappers: readonly Rapper[]): PendingRecord {
  if (record.kind !== KIND.support) return record;
  const payload = record.payload as SupportPayload;
  if (payload.workId) return record;
  const workId = guessWorkId(rappers, payload.rapperHandle, record.at);
  return workId ? { ...record, payload: { ...payload, workId } } : record;
}

/** 내 기록 중 래퍼 등록 기록의 handle. */
const ownedFromRecords = (records: readonly PendingRecord[]) =>
  records.filter((r) => r.kind === KIND.registered).map((r) => (r.payload as { handle: string }).handle);

/** 본인 래퍼(이 브라우저에서 만든 래퍼)에는 응원·댓글·반응을 못 한다(ADR 0004 결정 11). 화면이 막지만 우회되지 않게 여기서도 거부한다. */
export class OwnRapperError extends Error {
  constructor() {
    super("내 래퍼에게는 응원·댓글·반응을 남길 수 없습니다.");
  }
}

/** 내 래퍼가 아닌데 곡을 올리려 할 때. */
export class NotOwnerError extends Error {
  constructor() {
    super("내 래퍼에만 게시물을 올릴 수 있습니다.");
  }
}

/** 옛 저장본(원장째 저장하던 v1)의 모양. mine 이 없으면 chain 에서 내 기록만 골라낸다 */
type Saved = Partial<LedgerState> & { chain?: LedgerEntry[] };

export const useLedgerStore = create<LedgerState>()(
  persist(
    (set, get): LedgerState => ({
      hydrated: false as boolean,
      ...seed(),
      setHydrated: () => set({ hydrated: true }),

      async rebuildChain() {
        const chain = await buildChain([...sampleRecords(SAMPLE_RAPPERS, SAMPLE_SUPPORTS), ...get().mine]);
        set({ chain });
      },

      async support(rapperHandle, workId, amount, message) {
        const { supports, chain, mine, fan, owned } = get();
        if (owned.includes(rapperHandle)) throw new OwnRapperError();
        const at = new Date().toISOString();
        const entry: Support = {
          id: newId(), rapperHandle, workId, fan, amount, at, supporterNo: nextSupporterNo(supports, rapperHandle, fan),
          ...(message?.trim() ? { message: message.trim() } : {}),
        };
        const record = supportRecord(entry);
        const nextChain = await appendEntry(chain, record.kind, record.payload, at);
        set({ supports: [...supports, entry], mine: [...mine, record], chain: nextChain });
        return entry;
      },

      async registerRapper(draft) {
        const { rappers, chain, mine, owned } = get();
        const at = new Date().toISOString();
        const rapper: Rapper = { ...draft, registeredAt: at };
        const record = registeredRecord(rapper);
        const nextChain = await appendEntry(chain, record.kind, record.payload, at);
        set({ rappers: [...rappers, rapper], owned: [...owned, rapper.handle], mine: [...mine, record], chain: nextChain });
        return rapper;
      },

      async hideWork(rapperHandle, workId) {
        const { rappers, chain, mine } = get();
        const work = rappers.find((r) => r.handle === rapperHandle)?.works.find((w) => w.id === workId);
        if (!work || work.hiddenAt) return;
        const at = new Date().toISOString();
        const record: PendingRecord = { kind: KIND.workHidden, payload: { rapperHandle, workId, title: work.title }, at };
        const nextChain = await appendEntry(chain, record.kind, record.payload, at);
        set({
          rappers: rappers.map((r) =>
            r.handle === rapperHandle ? { ...r, works: r.works.map((w) => (w.id === workId ? { ...w, hiddenAt: at } : w)) } : r,
          ),
          mine: [...mine, record],
          chain: nextChain,
        });
      },

      react(rapperHandle, workId, key) {
        const { reactions, fan, owned } = get();
        if (owned.includes(rapperHandle)) return;
        set({ reactions: toggleReaction(reactions, { rapperHandle, workId, fan, key, at: new Date().toISOString() }) });
      },

      async postWork(rapperHandle, input) {
        const { rappers, chain, mine, owned } = get();
        // 곡은 래퍼 본인만 올린다(남의 래퍼에 곡을 붙이지 못하게 스토어에서도 막는다).
        if (!owned.includes(rapperHandle)) throw new NotOwnerError();
        const at = new Date().toISOString();
        const work: Work = { id: `w-${newId().slice(0, 8)}`, title: input.title, youtubeId: input.youtubeId, postedAt: at };
        const record: PendingRecord = {
          kind: KIND.workPosted,
          payload: { rapperHandle, workId: work.id, title: work.title, youtubeId: work.youtubeId },
          at,
        };
        const nextChain = await appendEntry(chain, record.kind, record.payload, at);
        set({
          rappers: rappers.map((r) => (r.handle === rapperHandle ? { ...r, works: [...r.works, work] } : r)),
          mine: [...mine, record],
          chain: nextChain,
        });
        return work;
      },

      async reset() {
        set(seed());
        await get().rebuildChain();
      },
    }),
    {
      name: "cosign.ledger.v1",
      partialize: (s) => ({ fan: s.fan, rappers: s.rappers, supports: s.supports, owned: s.owned, reactions: s.reactions, mine: s.mine }),
      // 예시 래퍼·응원은 항상 코드의 최신 값, 저장본에서는 이 브라우저에서 만든 것만(merge-saved.ts 주석 참고).
      merge: (persisted, current) => {
        const saved = (persisted ?? {}) as Saved;
        const rappers = mergeRappers(SAMPLE_RAPPERS, saved.rappers);
        const mine = (saved.mine ?? myRecordsFromChain(saved.chain ?? [], SAMPLE_RAPPERS, SAMPLE_SUPPORTS)).map((r) =>
          fillLegacyRecord(r, rappers),
        );
        return {
          ...current,
          fan: saved.fan ?? current.fan,
          // 내 기록에 "래퍼 등록" 이 있으면 내 래퍼다. owned 가 생기기 전 저장본도 이걸로 되찾는다(worklog legacy-support-without-work).
          owned: [...new Set([...(saved.owned ?? []), ...ownedFromRecords(mine)])],
          reactions: saved.reactions ?? [],
          mine,
          rappers,
          // 곡 단위 응원 이전의 응원에는 곡을 채운다(legacy-work.ts). 응원 목록과 원장(mine)에 같은 규칙을 쓴다.
          supports: fillLegacyWork(mergeSupports(SAMPLE_SUPPORTS, saved.supports), rappers),
        };
      },
      // 저장된 값을 읽은 뒤 원장을 다시 쌓고 hydrated 를 켠다. create() 가 끝나기 전에 불리므로 상태의 액션만 쓴다.
      onRehydrateStorage: () => (state) => {
        if (!state) return;
        state.rebuildChain().finally(() => state.setHydrated());
      },
    },
  ),
);
