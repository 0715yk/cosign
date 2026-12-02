// 원장에 올라가는 기록의 모양과, 예시 데이터를 원장 기록으로 바꾸는 일(순수).
// 2026-12-02: 예시 래퍼·응원을 원장에 넣지 않아서 "먼저 알아본 사람들"에는 4명인데 원장에는 내 기록만 있었다.
// 화면에 보이는 모든 응원은 원장에도 있어야 한다.
import type { Rapper, Support } from "@/lib/domain/types";
import { appendEntry, type LedgerEntry } from "./hash-chain";

export const KIND = { registered: "rapper.registered", support: "support" } as const;

export interface RegisteredPayload {
  handle: string;
  name: string;
}
export interface SupportPayload {
  rapperHandle: string;
  fan: string;
  amount: number;
  supporterNo: number;
}

export interface PendingRecord {
  kind: string;
  payload: RegisteredPayload | SupportPayload;
  at: string;
}

export const registeredRecord = (r: Pick<Rapper, "handle" | "name" | "registeredAt">): PendingRecord => ({
  kind: KIND.registered,
  payload: { handle: r.handle, name: r.name },
  at: r.registeredAt,
});

export const supportRecord = (s: Support): PendingRecord => ({
  kind: KIND.support,
  payload: { rapperHandle: s.rapperHandle, fan: s.fan, amount: s.amount, supporterNo: s.supporterNo },
  at: s.at,
});

/** 예시 래퍼 등록과 예시 응원을 시간순 원장 기록으로. 같은 시각이면 등록이 먼저. */
export function sampleRecords(rappers: readonly Rapper[], supports: readonly Support[]): PendingRecord[] {
  const records = [...rappers.map(registeredRecord), ...supports.map(supportRecord)];
  return records
    .map((record, order) => ({ record, order }))
    .sort((a, b) => a.record.at.localeCompare(b.record.at) || a.order - b.order)
    .map(({ record }) => record);
}

/** 기록들을 처음부터 이어 붙여 새 체인을 만든다. */
export async function buildChain(records: readonly PendingRecord[]): Promise<LedgerEntry[]> {
  let chain: LedgerEntry[] = [];
  for (const r of records) chain = await appendEntry(chain, r.kind, r.payload, r.at);
  return chain;
}

/**
 * 원장을 다시 쌓을 기록 목록: 예시 기록을 맨 앞에 두고, 이미 있는 이 브라우저의 기록을 원래 순서대로 뒤에 붙인다.
 * 옛 저장본(예시 없이 내 기록만 있던 체인)을 옮길 때 쓴다.
 */
export function reseedRecords(
  samples: readonly PendingRecord[],
  existing: readonly Pick<LedgerEntry, "kind" | "payload" | "at">[],
): PendingRecord[] {
  return [...samples, ...existing.map((e) => ({ kind: e.kind, payload: e.payload as PendingRecord["payload"], at: e.at }))];
}

/** 이 래퍼와 관련된 기록인가(등록 또는 이 래퍼에게 간 응원). */
export function concernsRapper(entry: Pick<LedgerEntry, "kind" | "payload">, handle: string): boolean {
  const p = entry.payload as Partial<RegisteredPayload & SupportPayload>;
  return entry.kind === KIND.registered ? p.handle === handle : entry.kind === KIND.support && p.rapperHandle === handle;
}
