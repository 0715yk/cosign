"use client";

import { RapperCard } from "@/components/rapper-card";
import { sortForBrowse } from "@/lib/domain/browse";
import { useLedgerStore } from "@/store/ledger-store";

export function RapperGrid() {
  const { hydrated, rappers, supports } = useLedgerStore();
  if (!hydrated) return <p className="text-sm text-muted-foreground">불러오는 중…</p>;
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {sortForBrowse(rappers, supports).map(({ rapper, supporters }) => (
        <li key={rapper.handle}>
          <RapperCard rapper={rapper} supporters={supporters} />
        </li>
      ))}
    </ul>
  );
}
