import Link from "next/link";
import { MessageSquare, PenLine } from "lucide-react";
import type { FeedItem } from "@/lib/domain/feed";
import { youtubeThumbnailUrl } from "@/lib/domain/youtube";

/** 피드의 곡 카드. 카드 전체는 게시물로, 래퍼 이름은 래퍼 페이지로 간다(링크를 겹치지 않게 나눈다). */
export function WorkCard({ item }: { item: FeedItem }) {
  const { rapper, work, total, comments } = item;
  return (
    <article className="group space-y-2">
      <Link
        href={`/r/${rapper.handle}/w/${work.id}`}
        className="block overflow-hidden rounded-lg border bg-muted focus-visible:outline-2 focus-visible:outline-ring"
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- 외부 유튜브 썸네일. 목록에는 iframe 을 쓰지 않는다 */}
        <img
          src={youtubeThumbnailUrl(work.youtubeId)}
          alt={`${work.title} 썸네일`}
          loading="lazy"
          className="aspect-video w-full object-cover transition-transform group-hover:scale-105"
        />
      </Link>
      <div className="min-w-0 space-y-0.5">
        <h3 className="truncate font-medium">
          <Link href={`/r/${rapper.handle}/w/${work.id}`} className="hover:underline">
            {work.title}
          </Link>
        </h3>
        <p className="truncate text-sm text-muted-foreground">
          <Link href={`/r/${rapper.handle}`} className="hover:text-foreground hover:underline">
            {rapper.name}
          </Link>
          {" · "}
          {new Date(work.postedAt).toLocaleDateString("ko-KR")}
        </p>
        <p className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <PenLine className="size-3.5 text-brand" aria-hidden />
            응원 <span className="font-mono text-foreground">{total}</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <MessageSquare className="size-3.5" aria-hidden />
            댓글 <span className="font-mono text-foreground">{comments}</span>
          </span>
          {total === 0 && <span className="rounded bg-primary/15 px-1.5 text-primary">아직 응원 없음</span>}
        </p>
      </div>
    </article>
  );
}
