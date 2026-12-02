"use client";

import { useState } from "react";
import { ShieldCheck, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { shortHash, verifyChain, type LedgerEntry, type Verification } from "@/lib/ledger/hash-chain";
import { FanLink } from "@/components/fan-link";
import { KIND, concernsRapper, concernsWork } from "@/lib/ledger/records";
import { useLedgerStore } from "@/store/ledger-store";

const KIND_LABEL: Record<string, string> = { [KIND.support]: "응원", [KIND.registered]: "래퍼 등록", [KIND.workHidden]: "게시물 내림", [KIND.workPosted]: "게시물 올림" };

/** 원장 기록. rapperHandle(·workId)을 주면 관련 항목만 보여 주되, 검증은 체인 전체로 한다. */
export function LedgerPanel({ rapperHandle, workId }: { rapperHandle?: string; workId?: string }) {
  const { chain, rappers, fan } = useLedgerStore();
  const [result, setResult] = useState<Verification | null>(null);
  const visible = rapperHandle
    ? chain.filter((e) => (workId ? concernsWork(e, rapperHandle, workId) : concernsRapper(e, rapperHandle)))
    : chain;
  const scopeLabel = workId ? "이 곡 관련" : "이 래퍼 관련";
  const titleOf = (handle: string, id?: string) => rappers.find((r) => r.handle === handle)?.works.find((w) => w.id === id)?.title;

  return (
    <section aria-labelledby="ledger" className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <h2 id="ledger" className="text-lg font-semibold">
          원장 기록
        </h2>
        <span className="text-xs text-muted-foreground">
          {rapperHandle ? `${scopeLabel} ${visible.length}건 · 전체 ${chain.length}건` : `전체 ${chain.length}건`} · 각 기록이 앞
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
            <LedgerRow key={e.hash} entry={e} me={fan} titleOf={titleOf} />
          ))}
        </ol>
      )}
    </section>
  );
}

function LedgerRow({
  entry,
  me,
  titleOf,
}: {
  entry: LedgerEntry;
  me: string;
  titleOf: (handle: string, workId?: string) => string | undefined;
}) {
  const p = entry.payload as Record<string, string | number | undefined>;
  const handle = String(p.rapperHandle ?? p.handle ?? "");
  const title = titleOf(handle, p.workId as string | undefined);
  return (
    <li className="grid gap-1 px-3 py-2 sm:grid-cols-[4.5rem_1fr_auto] sm:items-center">
      <span className="font-mono text-xs text-muted-foreground">기록 {entry.index + 1}</span>
      <span className="min-w-0">
        <span className="mr-2 rounded bg-secondary px-1.5 py-0.5 text-xs">{KIND_LABEL[entry.kind] ?? entry.kind}</span>
        {entry.kind === KIND.support ? (
          <>
            <FanLink fan={String(p.fan)} me={me} /> → {handle}
            {title && ` · ${title}`} · {p.amount} 토큰 · {p.supporterNo}번째
            {p.message && <span className="block truncate text-xs text-muted-foreground">“{p.message}”</span>}
          </>
        ) : entry.kind === KIND.workHidden || entry.kind === KIND.workPosted ? (
          `${handle} · ${p.title}`
        ) : (
          `${p.name} (@${p.handle})`
        )}
      </span>
      <span className="font-mono text-xs text-muted-foreground" title={entry.hash}>
        {shortHash(entry.hash)} · {new Date(entry.at).toLocaleString("ko-KR")}
      </span>
    </li>
  );
}
