// 원장에 올라가는 기록의 모양과, 예시 데이터를 원장 기록으로 바꾸는 일(순수).
// 2026-12-02: 예시 래퍼·응원을 원장에 넣지 않아서 "먼저 알아본 사람들"에는 4명인데 원장에는 내 기록만 있었다.
// 화면에 보이는 모든 응원은 원장에도 있어야 한다.
import type { Rapper, Support } from "@/lib/domain/types";
import { appendEntry, type LedgerEntry } from "./hash-chain";

export const KIND = { registered: "rapper.registered", support: "support", workHidden: "work.hidden", workPosted: "work.posted" } as const;

export interface RegisteredPayload {
  handle: string;
  name: string;
}
export interface SupportPayload {
  rapperHandle: string;
  /** 응원한 곡. 옛 기록에는 없다 */
  workId?: string;
  fan: string;
  amount: number;
  supporterNo: number;
  /** 댓글. 없으면 그냥 응원 */
  message?: string;
}

/** 래퍼가 곡을 올린 기록. "이 영상을 이 날 이 래퍼가 올렸다" 의 증거(ADR 0004) */
export interface WorkPostedPayload {
  rapperHandle: string;
  workId: string;
  title: string;
  youtubeId: string;
}

/** 래퍼가 곡을 내린 기록. 지우지 않고 "내렸다"를 남긴다 */
export interface WorkHiddenPayload {
  rapperHandle: string;
  workId: string;
  title: string;
}

/** 래퍼·곡을 가리키는 기록 종류(래퍼 등록 제외) */
const WORK_KINDS: ReadonlySet<string> = new Set([KIND.support, KIND.workHidden, KIND.workPosted]);

export interface PendingRecord {
  kind: string;
  payload: RegisteredPayload | SupportPayload | WorkHiddenPayload | WorkPostedPayload;
  at: string;
}

export const registeredRecord = (r: Pick<Rapper, "handle" | "name" | "registeredAt">): PendingRecord => ({
  kind: KIND.registered,
  payload: { handle: r.handle, name: r.name },
  at: r.registeredAt,
});

export const supportRecord = (s: Support): PendingRecord => ({
  kind: KIND.support,
  payload: { rapperHandle: s.rapperHandle, workId: s.workId, fan: s.fan, amount: s.amount, supporterNo: s.supporterNo, message: s.message },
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
 * 옛 저장본(원장째 저장하던 시절)의 체인에서 이 브라우저가 남긴 기록만 골라낸다. 원래 순서를 지킨다.
 * 예시 기록(예시 래퍼 등록, 예시 팬의 응원)은 코드에서 다시 만들므로 뺀다.
 */
export function myRecordsFromChain(
  chain: readonly Pick<LedgerEntry, "kind" | "payload" | "at">[],
  sampleRappers: readonly Pick<Rapper, "handle">[],
  sampleSupports: readonly Pick<Support, "fan">[],
): PendingRecord[] {
  const sampleHandles = new Set(sampleRappers.map((r) => r.handle));
  const sampleFans = new Set(sampleSupports.map((s) => s.fan));
  return chain
    .filter((e) => {
      const p = e.payload as Partial<RegisteredPayload & SupportPayload>;
      if (e.kind === KIND.registered) return !sampleHandles.has(p.handle ?? "");
      if (e.kind === KIND.support) return !sampleFans.has(p.fan ?? "");
      return true;
    })
    .map((e) => ({ kind: e.kind, payload: e.payload as PendingRecord["payload"], at: e.at }));
}

/** 이 래퍼와 관련된 기록인가(등록 또는 이 래퍼에게 간 응원). */
export function concernsRapper(entry: Pick<LedgerEntry, "kind" | "payload">, handle: string): boolean {
  const p = entry.payload as Partial<RegisteredPayload & SupportPayload & WorkHiddenPayload>;
  return entry.kind === KIND.registered ? p.handle === handle : WORK_KINDS.has(entry.kind) && p.rapperHandle === handle;
}

/** 이 곡과 관련된 기록인가(그 곡에 간 응원, 그 곡을 내린 기록). */
export function concernsWork(entry: Pick<LedgerEntry, "kind" | "payload">, rapperHandle: string, workId: string): boolean {
  const p = entry.payload as Partial<SupportPayload & WorkHiddenPayload>;
  return WORK_KINDS.has(entry.kind) && p.rapperHandle === rapperHandle && p.workId === workId;
}
