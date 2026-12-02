"use client";

import Link from "next/link";
import { LedgerPanel } from "@/components/ledger-panel";
import { SupportDialog } from "@/components/support-dialog";
import { YoutubeEmbed } from "@/components/youtube-embed";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { nextSupporterNo, supporterCount, totalAmount } from "@/lib/domain/cosignature";
import { useLedgerStore } from "@/store/ledger-store";

export function RapperProfile({ handle }: { handle: string }) {
  const { hydrated, rappers, supports, fan } = useLedgerStore();
  if (!hydrated) return <p className="text-sm text-muted-foreground">불러오는 중…</p>;
  const rapper = rappers.find((r) => r.handle === handle);
  if (!rapper) {
    return (
      <div className="space-y-3">
        <h1 className="text-xl font-semibold">그런 래퍼가 없습니다</h1>
        <Button asChild variant="outline">
          <Link href="/">둘러보기로</Link>
        </Button>
      </div>
    );
  }
  const supporters = supporterCount(supports, handle);
  const mine = supports.find((s) => s.rapperHandle === handle && s.fan === fan);
  const firstSupporters = supports
    .filter((s) => s.rapperHandle === handle)
    .filter((s, i, arr) => arr.findIndex((x) => x.fan === s.fan) === i)
    .sort((a, b) => a.supporterNo - b.supporterNo)
    .slice(0, 10);

  return (
    <article className="space-y-8">
      <header className="flex flex-wrap items-start gap-4">
        <Avatar className="size-16 text-xl">
          <AvatarFallback>{rapper.name.slice(0, 1)}</AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1 space-y-1">
          <h1 className="text-2xl font-bold tracking-tight">{rapper.name}</h1>
          <p className="text-muted-foreground">{rapper.tagline}</p>
          <p className="text-sm text-muted-foreground">
            {rapper.from} · 등록 {new Date(rapper.registeredAt).toLocaleDateString("ko-KR")} · @{rapper.handle}
          </p>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {rapper.genres.map((g) => (
              <Badge key={g} variant="secondary" className="max-w-full truncate" title={g}>
                {g}
              </Badge>
            ))}
          </div>
        </div>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-1 text-sm">
          <dt className="text-muted-foreground">서포터</dt>
          <dd className="text-right font-mono text-lg">{supporters}</dd>
          <dt className="text-muted-foreground">받은 응원</dt>
          <dd className="text-right font-mono text-lg">{totalAmount(supports, handle)}</dd>
        </dl>
      </header>

      <div className="flex flex-wrap items-center gap-3">
        <SupportDialog rapper={rapper} nextNo={nextSupporterNo(supports, handle, fan)} already={Boolean(mine)} />
        {mine && (
          <p className="text-sm">
            당신은 이미 <span className="font-mono text-brand">{mine.supporterNo}번째</span> 서포터입니다. 또 응원해도 번호는 그대로예요.
          </p>
        )}
      </div>

      <Separator />

      <section aria-labelledby="works" className="space-y-3">
        <h2 id="works" className="text-lg font-semibold">
          작업물
        </h2>
        {rapper.works.length === 0 ? (
          <p className="text-sm text-muted-foreground">아직 올린 영상이 없습니다.</p>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2">
            {rapper.works.map((w) => (
              <li key={w.id} className="space-y-1">
                <YoutubeEmbed id={w.youtubeId} title={w.title} />
                <p className="text-sm font-medium">{w.title}</p>
                <p className="text-xs text-muted-foreground">{new Date(w.postedAt).toLocaleDateString("ko-KR")}</p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="supporters" className="space-y-3">
        <h2 id="supporters" className="text-lg font-semibold">
          먼저 알아본 사람들
        </h2>
        {firstSupporters.length === 0 ? (
          <p className="text-sm text-muted-foreground">아직 아무도 사인을 남기지 않았습니다. 1번이 비어 있어요.</p>
        ) : (
          <ol className="grid gap-2 sm:grid-cols-2">
            {firstSupporters.map((s) => (
              <li key={s.fan} className="flex items-center gap-3 rounded-lg border px-3 py-2 text-sm">
                <span className="font-mono text-brand">#{s.supporterNo}</span>
                <span className="font-mono text-xs">{s.fan}</span>
                <span className="ml-auto text-xs text-muted-foreground">{new Date(s.at).toLocaleDateString("ko-KR")}</span>
              </li>
            ))}
          </ol>
        )}
      </section>

      <LedgerPanel rapperHandle={handle} />
    </article>
  );
}
