"use client";

import Link from "next/link";
import { EyeOff, Plus } from "lucide-react";
import { LedgerPanel } from "@/components/ledger-panel";
import { FirstSupporterList, TopSupporterList } from "@/components/supporter-lists";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { firstSupporters, supporterCount, totalAmount, workTotal } from "@/lib/domain/cosignature";
import { rankSupporters } from "@/lib/domain/ranking";
import { youtubeThumbnailUrl } from "@/lib/domain/youtube";
import { useLedgerStore } from "@/store/ledger-store";

export function RapperProfile({ handle }: { handle: string }) {
  const { hydrated, rappers, supports, fan, owned } = useLedgerStore();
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
  const mine = supports.find((s) => s.rapperHandle === handle && s.fan === fan);
  // 최신 게시물부터
  const works = [...rapper.works].sort((a, b) => b.postedAt.localeCompare(a.postedAt));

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
            {rapper.from && `${rapper.from} · `}등록 {new Date(rapper.registeredAt).toLocaleDateString("ko-KR")} · @{rapper.handle}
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
          <dd className="text-right font-mono text-lg">{supporterCount(supports, handle)}</dd>
          <dt className="text-muted-foreground">받은 응원</dt>
          <dd className="text-right font-mono text-lg">{totalAmount(supports, handle)}</dd>
        </dl>
      </header>

      <p className="text-sm">
        {mine ? (
          <>
            당신은 <span className="font-mono text-brand">{mine.supporterNo}번째</span> 서포터입니다. 어느 곡을 응원해도 번호는 그대로예요.
          </>
        ) : (
          <span className="text-muted-foreground">마음에 드는 곡을 골라 응원하면 코시그니처가 남습니다.</span>
        )}
      </p>

      <section aria-labelledby="works" className="space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <h2 id="works" className="text-lg font-semibold">
            게시물 <span className="font-mono text-sm text-muted-foreground">{works.length}</span>
          </h2>
          {owned.includes(handle) && (
            <div className="ml-auto">
              <Button asChild size="sm">
                <Link href={`/upload?as=${handle}`}>
                  <Plus aria-hidden /> 새 게시물 올리기
                </Link>
              </Button>
            </div>
          )}
        </div>
        {works.length === 0 ? (
          <p className="text-sm text-muted-foreground">아직 올린 게시물이 없습니다.</p>
        ) : (
          // 목록은 썸네일 이미지만(iframe 없음). 재생은 게시물 페이지에서 누를 때만.
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {works.map((w) => (
              <li key={w.id}>
                <Link href={`/r/${handle}/w/${w.id}`} className="group block space-y-1.5 rounded-lg focus-visible:outline-2 focus-visible:outline-ring">
                  <div className="relative aspect-video overflow-hidden rounded-lg border bg-muted">
                    {w.hiddenAt ? (
                      <span className="flex size-full items-center justify-center gap-1.5 text-xs text-muted-foreground">
                        <EyeOff className="size-4" aria-hidden /> 내린 게시물
                      </span>
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element -- 외부 유튜브 썸네일
                      <img src={youtubeThumbnailUrl(w.youtubeId)} alt="" loading="lazy" className="size-full object-cover transition-transform group-hover:scale-105" />
                    )}
                  </div>
                  <p className="truncate text-sm font-medium">{w.title}</p>
                  <p className="text-xs text-muted-foreground">
                    응원 <span className="font-mono text-foreground">{workTotal(supports, handle, w.id)}</span> ·{" "}
                    {new Date(w.postedAt).toLocaleDateString("ko-KR")}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <Separator />

      <Tabs defaultValue="first" className="gap-4">
        <TabsList>
          <TabsTrigger value="first">먼저 알아본 사람들</TabsTrigger>
          <TabsTrigger value="top">탑 서포터</TabsTrigger>
        </TabsList>
        <TabsContent value="first">
          <FirstSupporterList firsts={firstSupporters(supports, handle, 20)} me={fan} />
        </TabsContent>
        <TabsContent value="top" className="space-y-2">
          <p className="text-xs text-muted-foreground">모든 곡에 보낸 응원 합계 순. 같으면 먼저 응원한 사람이 앞입니다. 순위는 바뀔 수 있어요.</p>
          <TopSupporterList ranks={rankSupporters(supports, { rapperHandle: handle }).slice(0, 20)} me={fan} empty="아직 응원이 없습니다." />
        </TabsContent>
      </Tabs>

      <LedgerPanel rapperHandle={handle} />
    </article>
  );
}
