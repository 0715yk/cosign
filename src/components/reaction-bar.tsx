"use client";

import { reactionSummary } from "@/lib/domain/reaction";
import { cn } from "@/lib/utils";
import { useLedgerStore } from "@/store/ledger-store";

/** 무료 반응 문구. 누르면 켜고 다시 누르면 끈다. 응원이 아니라 원장에는 남지 않는다. */
export function ReactionBar({ rapperHandle, workId, closed }: { rapperHandle: string; workId: string; closed: boolean }) {
  const { reactions, fan, react } = useLedgerStore();
  const summary = reactionSummary(reactions, rapperHandle, workId, fan);
  return (
    <div className="space-y-1.5">
      <ul className="flex flex-wrap gap-1.5" aria-label="무료 반응">
        {summary.map((s) => (
          <li key={s.key}>
            <button
              type="button"
              aria-pressed={s.mine}
              disabled={closed}
              onClick={() => react(rapperHandle, workId, s.key)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm transition-colors hover:bg-accent disabled:pointer-events-none disabled:opacity-60",
                s.mine && "border-primary bg-primary/15 text-primary",
              )}
            >
              {s.label}
              <span className="font-mono text-xs text-muted-foreground">{s.count}</span>
            </button>
          </li>
        ))}
      </ul>
      <p className="text-xs text-muted-foreground">반응은 무료예요. 하고 싶은 말이 있으면 응원과 함께 댓글로 남겨 주세요.</p>
    </div>
  );
}
