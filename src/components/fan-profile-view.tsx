"use client";

import Link from "next/link";
import { Crown, EyeOff, PenLine, Plus } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cosignatureLabel, workTotal } from "@/lib/domain/cosignature";
import { fanProfile } from "@/lib/domain/profile";
import { currentMonthOf, monthLabel } from "@/lib/domain/ranking";
import { youtubeThumbnailUrl } from "@/lib/domain/youtube";
import { useLedgerStore } from "@/store/ledger-store";

/** 사람 페이지 본문. /u/[fan] 과 /me(내 것)가 같이 쓴다. */
export function FanProfileView({ fan }: { fan: string }) {
  const { hydrated, rappers, supports, fan: me, owned } = useLedgerStore();
  if (!hydrated) return <p className="text-sm text-muted-foreground">불러오는 중…</p>;
  const profile = fanProfile(supports, rappers, fan, currentMonthOf(new Date()));
  const isMe = fan === me;
  const myRappers = isMe ? rappers.filter((r) => owned.includes(r.handle)) : [];

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-center gap-4">
        <Avatar className="size-14">
          <AvatarFallback className="font-mono text-xs">{fan.slice(4, 6)}</AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <h1 className="truncate font-mono text-xl font-bold">
            {fan}
            {isMe && <span className="ml-2 rounded bg-primary/15 px-1.5 py-0.5 font-sans text-sm text-primary">나</span>}
          </h1>
          <p className="text-sm text-muted-foreground">계정이 생기기 전이라 팬 ID 로 구분합니다.</p>
        </div>
      </header>

      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="코시그니처" value={profile.rows.length} />
        <Stat label="보낸 응원" value={`${profile.totalGiven} 토큰`} />
        <Stat label="지금 1위인 곳" value={profile.topNow} />
        <Stat label="발굴 점수" value={profile.discovery} />
      </dl>

      {myRappers.length > 0 && (
        <section aria-labelledby="my-works" className="space-y-4">
          <h2 id="my-works" className="text-lg font-semibold">
            내가 올린 게시물
          </h2>
          {myRappers.map((r) => {
            const works = [...r.works].sort((a, b) => b.postedAt.localeCompare(a.postedAt));
            return (
              <div key={r.handle} className="space-y-2">
                <div className="flex flex-wrap items-center gap-3">
                  <Link href={`/r/${r.handle}`} className="text-sm font-medium hover:underline">
                    {r.name} <span className="font-mono text-xs text-muted-foreground">@{r.handle}</span>
                  </Link>
                  <div className="ml-auto">
                    <Button asChild size="sm">
                      <Link href={`/upload?as=${r.handle}`}>
                        <Plus aria-hidden /> 새 게시물 올리기
                      </Link>
                    </Button>
                  </div>
                </div>
                {works.length === 0 ? (
                  <p className="text-sm text-muted-foreground">아직 올린 게시물이 없습니다.</p>
                ) : (
                  <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {works.map((w) => (
                      <li key={w.id}>
                        <Link href={`/r/${r.handle}/w/${w.id}`} className="group block space-y-1 rounded-lg focus-visible:outline-2 focus-visible:outline-ring">
                          <div className="aspect-video overflow-hidden rounded-lg border bg-muted">
                            {w.hiddenAt ? (
                              <span className="flex size-full items-center justify-center gap-1 text-xs text-muted-foreground">
                                <EyeOff className="size-3.5" aria-hidden /> 내린 게시물
                              </span>
                            ) : (
                              // eslint-disable-next-line @next/next/no-img-element -- 외부 유튜브 썸네일
                              <img src={youtubeThumbnailUrl(w.youtubeId)} alt="" loading="lazy" className="size-full object-cover" />
                            )}
                          </div>
                          <p className="truncate text-sm">{w.title}</p>
                          <p className="text-xs text-muted-foreground">
                            응원 <span className="font-mono text-foreground">{workTotal(supports, r.handle, w.id)}</span>
                          </p>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </section>
      )}

      <section aria-labelledby="signed" className="space-y-3">
        <h2 id="signed" className="text-lg font-semibold">
          사인을 남긴 래퍼 <span className="text-sm font-normal text-muted-foreground">보낸 응원이 많은 순</span>
        </h2>
        {profile.rows.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            아직 사인을 남긴 래퍼가 없습니다.{isMe && " 둘러보기에서 마음에 드는 곡을 응원해 보세요."}
          </p>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2">
            {profile.rows.map((r) => (
              <li key={r.rapperHandle}>
                <Card className="h-full border-brand/40">
                  <CardHeader>
                    <CardDescription className="flex items-center gap-1.5 text-brand">
                      <PenLine className="size-3.5" aria-hidden /> Cosignature
                      {r.rank === 1 && (
                        <Badge className="ml-auto gap-1">
                          <Crown className="size-3" aria-hidden /> 탑 서포터
                        </Badge>
                      )}
                    </CardDescription>
                    <CardTitle>
                      <Link href={`/r/${r.rapperHandle}`} className="hover:underline">
                        {cosignatureLabel(r)}
                      </Link>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm">
                    <dl className="grid grid-cols-3 gap-2">
                      <Cell label="보낸 응원" value={`${r.total} 토큰`} />
                      <Cell label="서포터 중" value={`${r.rank}위`} />
                      <Cell label="발굴 점수" value={`${r.discovery}`} />
                    </dl>
                    {r.topMonths.length > 0 && (
                      <ul className="flex flex-wrap gap-1" aria-label="탑 서포터였던 달">
                        {r.topMonths.map((m) => (
                          <li key={m}>
                            <Badge variant="outline" className="gap-1 border-brand/50 text-brand">
                              <Crown className="size-3" aria-hidden /> {monthLabel(m)} 탑 서포터
                            </Badge>
                          </li>
                        ))}
                      </ul>
                    )}
                    <p className="text-xs text-muted-foreground">
                      처음 사인 {new Date(r.firstSupportedAt).toLocaleDateString("ko-KR")} · 그때 {r.supporterNo}번째, 지금 서포터 {r.supportersNow}명 · 양도
                      불가
                    </p>
                  </CardContent>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-lg border p-4">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-1 truncate font-mono text-lg">{value}</dd>
    </div>
  );
}

function Cell({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="font-mono">{value}</dd>
    </div>
  );
}
