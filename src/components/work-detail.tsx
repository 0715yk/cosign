"use client";

import Link from "next/link";
import { EyeOff } from "lucide-react";
import { CommentSection } from "@/components/comment-section";
import { LedgerPanel } from "@/components/ledger-panel";
import { ReactionBar } from "@/components/reaction-bar";
import { SupportDialog } from "@/components/support-dialog";
import { TopSupporterList } from "@/components/supporter-lists";
import { YoutubePlayer } from "@/components/youtube-player";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { nextSupporterNo, supporterCount, workTotal } from "@/lib/domain/cosignature";
import { rankOf, rankSupporters } from "@/lib/domain/ranking";
import { useLedgerStore } from "@/store/ledger-store";

/** 게시물(곡) 하나. 영상은 누를 때만 불러온다. 응원과 "이 곡 탑 서포터"는 여기서. */
export function WorkDetail({ handle, workId }: { handle: string; workId: string }) {
  const { hydrated, rappers, supports, fan, owned, hideWork } = useLedgerStore();
  if (!hydrated) return <p className="text-sm text-muted-foreground">불러오는 중…</p>;
  const rapper = rappers.find((r) => r.handle === handle);
  const work = rapper?.works.find((w) => w.id === workId);
  if (!rapper || !work) {
    return (
      <div className="space-y-3">
        <h1 className="text-xl font-semibold">그런 게시물이 없습니다</h1>
        <Button asChild variant="outline">
          <Link href={rapper ? `/r/${handle}` : "/"}>돌아가기</Link>
        </Button>
      </div>
    );
  }
  const already = supports.some((s) => s.rapperHandle === handle && s.fan === fan);
  const scope = { rapperHandle: handle, workId };
  const myRank = rankOf(supports, scope, fan);
  const isOwner = owned.includes(handle);

  return (
    <article className="space-y-6">
      {work.hiddenAt ? (
        <div className="flex aspect-video items-center justify-center gap-2 rounded-lg border bg-muted text-sm text-muted-foreground">
          <EyeOff className="size-5" aria-hidden />
          {rapper.name}이(가) {new Date(work.hiddenAt).toLocaleDateString("ko-KR")}에 내린 게시물입니다. 응원 기록은 그대로 남아 있습니다.
        </div>
      ) : (
        <YoutubePlayer id={work.youtubeId} title={work.title} />
      )}

      <header className="flex flex-wrap items-end gap-4">
        <div className="min-w-0 flex-1 space-y-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{work.title}</h1>
            <p className="text-sm text-muted-foreground">{new Date(work.postedAt).toLocaleDateString("ko-KR")}</p>
          </div>
          {/* 래퍼 프로필. 피드에서 들어오기도 하므로 "뒤로가기" 모양이 아니라 프로필로 래퍼 페이지에 간다. */}
          <Link
            href={`/r/${handle}`}
            className="inline-flex items-center gap-3 rounded-full py-1 pr-4 pl-1 transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
          >
            <Avatar className="size-9" aria-hidden>
              <AvatarFallback>{rapper.name.slice(0, 1)}</AvatarFallback>
            </Avatar>
            <span className="min-w-0">
              <span className="block truncate font-medium">{rapper.name}</span>
              <span className="block text-xs text-muted-foreground">서포터 {supporterCount(supports, handle)}명</span>
            </span>
          </Link>
        </div>
        <dl className="text-right text-sm">
          <dt className="text-muted-foreground">이 곡이 받은 응원</dt>
          <dd className="font-mono text-lg">{workTotal(supports, handle, workId)} 토큰</dd>
        </dl>
      </header>

      <div className="flex flex-wrap items-center gap-3">
        {!work.hiddenAt && !isOwner && (
          <SupportDialog rapper={rapper} work={work} nextNo={nextSupporterNo(supports, handle, fan)} already={already} />
        )}
        {isOwner && <p className="text-sm text-muted-foreground">내 곡에는 응원·댓글·반응을 남길 수 없어요.</p>}
        {myRank && (
          <p className="text-sm">
            이 곡에 <span className="font-mono">{myRank.total} 토큰</span> · 이 곡 서포터 중{" "}
            <span className="font-mono text-brand">{myRank.rank}위</span>
          </p>
        )}
        {isOwner && !work.hiddenAt && (
          <Button
            variant="outline"
            size="sm"
            className="ml-auto"
            onClick={() => {
              if (window.confirm("이 게시물을 내릴까요? 영상은 숨겨지지만 응원 기록과 순위는 지워지지 않습니다.")) void hideWork(handle, workId);
            }}
          >
            <EyeOff aria-hidden /> 게시물 내리기
          </Button>
        )}
      </div>

      <ReactionBar rapperHandle={handle} workId={workId} closed={Boolean(work.hiddenAt) || isOwner} />

      <section aria-labelledby="work-top" className="space-y-3">
        <h2 id="work-top" className="text-lg font-semibold">
          이 곡 탑 서포터
        </h2>
        <TopSupporterList ranks={rankSupporters(supports, scope).slice(0, 20)} me={fan} empty="아직 이 곡을 응원한 사람이 없습니다. 1위가 비어 있어요." />
      </section>

      <CommentSection rapperHandle={handle} workId={workId} closed={work.hiddenAt ? "hidden" : isOwner ? "own" : undefined} />

      <LedgerPanel rapperHandle={handle} workId={workId} />
    </article>
  );
}
