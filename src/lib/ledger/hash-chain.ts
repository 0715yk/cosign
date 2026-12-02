// 로컬 해시 체인(순수). 블록체인이 하는 일 중 "기록을 이어 붙이고, 중간을 바꾸면 티가 난다"만 흉내 낸다.
// 각 항목은 앞 항목의 해시를 품는다. 한 항목을 고치면 그 뒤 모든 해시가 어긋나 verifyChain 이 그 자리를 가리킨다.
// 합의·분산·서명은 없다. 2단계(테스트넷)에서 실제 체인으로 바꾼다(docs/product.md).

export interface LedgerEntry<T = unknown> {
  /** 0부터 */
  index: number;
  at: string;
  kind: string;
  payload: T;
  prevHash: string;
  hash: string;
}

export const GENESIS_HASH = "0".repeat(64);

const encoder = new TextEncoder();

/** 안정적인 JSON: 키를 정렬해 같은 내용이면 같은 문자열이 나오게 한다. */
export function canonical(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonical).join(",")}]`;
  if (value && typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>)
      .filter(([, v]) => v !== undefined)
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
    return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${canonical(v)}`).join(",")}}`;
  }
  return JSON.stringify(value);
}

export async function sha256Hex(text: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function entryHashInput(entry: Omit<LedgerEntry, "hash">): string {
  return canonical({ index: entry.index, at: entry.at, kind: entry.kind, payload: entry.payload, prevHash: entry.prevHash });
}

/** 체인 끝에 항목을 붙인 새 체인을 돌려준다. 원본은 바꾸지 않는다. */
export async function appendEntry<T>(
  chain: readonly LedgerEntry[],
  kind: string,
  payload: T,
  at: string,
): Promise<LedgerEntry[]> {
  const prevHash = chain.length ? chain[chain.length - 1].hash : GENESIS_HASH;
  const draft = { index: chain.length, at, kind, payload, prevHash };
  const hash = await sha256Hex(entryHashInput(draft));
  return [...chain, { ...draft, hash }];
}

export type Verification = { ok: true; length: number } | { ok: false; brokenAt: number; reason: "hash" | "link" | "index" };

/** 처음부터 끝까지 다시 계산해 본다. 처음 어긋난 자리를 알려 준다. */
export async function verifyChain(chain: readonly LedgerEntry[]): Promise<Verification> {
  let prevHash = GENESIS_HASH;
  for (let i = 0; i < chain.length; i++) {
    const entry = chain[i];
    if (entry.index !== i) return { ok: false, brokenAt: i, reason: "index" };
    if (entry.prevHash !== prevHash) return { ok: false, brokenAt: i, reason: "link" };
    const expected = await sha256Hex(entryHashInput(entry));
    if (expected !== entry.hash) return { ok: false, brokenAt: i, reason: "hash" };
    prevHash = entry.hash;
  }
  return { ok: true, length: chain.length };
}

export const shortHash = (hash: string) => `${hash.slice(0, 6)}…${hash.slice(-4)}`;
