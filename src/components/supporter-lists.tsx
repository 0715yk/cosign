"use client";

import { Crown } from "lucide-react";
import { FanLink } from "@/components/fan-link";
import type { SupporterRank } from "@/lib/domain/ranking";
import type { Support } from "@/lib/domain/types";
import { cn } from "@/lib/utils";

const row = "flex items-center gap-3 rounded-lg border px-3 py-2 text-sm";

export function FirstSupporterList({ firsts, me }: { firsts: readonly Support[]; me: string }) {
  if (firsts.length === 0) return <p className="text-sm text-muted-foreground">아직 아무도 사인을 남기지 않았습니다. 1번이 비어 있어요.</p>;
  return (
    <ol className="grid gap-2 sm:grid-cols-2">
      {firsts.map((s) => (
        <li key={s.fan} className={cn(row, s.fan === me && "border-primary/50")}>
          <span className="w-8 font-mono text-brand">#{s.supporterNo}</span>
          <FanLink fan={s.fan} me={me} />
          <span className="ml-auto text-xs text-muted-foreground">{new Date(s.at).toLocaleDateString("ko-KR")}</span>
        </li>
      ))}
    </ol>
  );
}

export function TopSupporterList({ ranks, me, empty }: { ranks: readonly SupporterRank[]; me: string; empty: string }) {
  if (ranks.length === 0) return <p className="text-sm text-muted-foreground">{empty}</p>;
  return (
    <ol className="grid gap-2">
      {ranks.map((r) => (
        <li key={r.fan} className={cn(row, r.fan === me && "border-primary/50")}>
          <span className="flex w-8 items-center gap-1 font-mono">
            {r.rank === 1 ? (
              <>
                <Crown className="size-4 text-brand" aria-hidden />
                <span className="sr-only">1위</span>
              </>
            ) : (
              `${r.rank}`
            )}
          </span>
          <FanLink fan={r.fan} me={me} />
          <span className="ml-auto text-xs text-muted-foreground">{r.count}회</span>
          <span className="w-20 text-right font-mono">{r.total} 토큰</span>
        </li>
      ))}
    </ol>
  );
}
