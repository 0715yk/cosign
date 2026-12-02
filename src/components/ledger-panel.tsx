"use client";

import { useState } from "react";
import { ShieldCheck, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { shortHash, verifyChain, type LedgerEntry, type Verification } from "@/lib/ledger/hash-chain";
import { KIND, concernsRapper } from "@/lib/ledger/records";
import { useLedgerStore } from "@/store/ledger-store";

const KIND_LABEL: Record<string, string> = { [KIND.support]: "응원", [KIND.registered]: "래퍼 등록" };

/** 원장 기록. rapperHandle 을 주면 그 래퍼와 관련된 항목만 보여 주되, 검증은 체인 전체로 한다. */
export function LedgerPanel({ rapperHandle }: { rapperHandle?: string }) {
  const chain = useLedgerStore((s) => s.chain);
  const [result, setResult] = useState<Verification | null>(null);
  const visible = rapperHandle ? chain.filter((e) => concernsRapper(e, rapperHandle)) : chain;

  return (
    <section aria-labelledby="ledger" className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <h2 id="ledger" className="text-lg font-semibold">
          원장 기록
        </h2>
        <span className="text-xs text-muted-foreground">
          {rapperHandle ? `이 래퍼 관련 ${visible.length}건 · 전체 ${chain.length}건` : `전체 ${chain.length}건`} · 각 기록이 앞
          기록의 해시를 품습니다
        </span>
        <Button size="sm" variant="outline" className="ml-auto" onClick={async () => setResult(await verifyChain(chain))}>
          검증하기
        </Button>
      </div>
      {result && (
        <p role="status" className="flex items-center gap-2 text-sm">
          {result.ok ? (
            <>
              <ShieldCheck className="size-4 text-brand" aria-hidden /> 전체 기록 {result.length}건이 끊김 없이 이어져 있습니다.
            </>
          ) : (
            <>
              <ShieldAlert className="size-4 text-destructive" aria-hidden /> 기록 {result.brokenAt + 1}에서 어긋났습니다(
              {result.reason}).
            </>
          )}
        </p>
      )}
      {rapperHandle && visible.length < chain.length && (
        <p className="text-xs text-muted-foreground">
          기록 번호는 전체 장부 기준이라 건너뛰어 보일 수 있습니다. 사이에 다른 래퍼의 기록이 있다는 뜻입니다.
        </p>
      )}
      {visible.length === 0 ? (
        <p className="text-sm text-muted-foreground">아직 기록이 없습니다.</p>
      ) : (
        <ol className="divide-y rounded-lg border text-sm">
          {[...visible].reverse().map((e) => (
            <LedgerRow key={e.hash} entry={e} />
          ))}
        </ol>
      )}
    </section>
  );
}

function LedgerRow({ entry }: { entry: LedgerEntry }) {
  const p = entry.payload as Record<string, unknown>;
  const summary =
    entry.kind === KIND.support
      ? `${p.fan} → ${p.rapperHandle} · ${p.amount} 토큰 · ${p.supporterNo}번째`
      : `${p.name} (@${p.handle})`;
  return (
    <li className="grid gap-1 px-3 py-2 sm:grid-cols-[4.5rem_1fr_auto] sm:items-center">
      <span className="font-mono text-xs text-muted-foreground">기록 {entry.index + 1}</span>
      <span>
        <span className="mr-2 rounded bg-secondary px-1.5 py-0.5 text-xs">{KIND_LABEL[entry.kind] ?? entry.kind}</span>
        {summary}
      </span>
      <span className="font-mono text-xs text-muted-foreground" title={entry.hash}>
        {shortHash(entry.hash)} · {new Date(entry.at).toLocaleString("ko-KR")}
      </span>
    </li>
  );
}
