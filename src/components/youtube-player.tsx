"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import { youtubeEmbedUrl, youtubeThumbnailUrl } from "@/lib/domain/youtube";

/**
 * 누를 때만 유튜브 iframe 을 붙인다. 처음엔 썸네일 이미지 한 장이라 가볍다.
 * (iframe 하나가 수백 KB 의 스크립트를 불러오므로 목록에는 절대 iframe 을 쓰지 않는다.)
 */
export function YoutubePlayer({ id, title }: { id: string; title: string }) {
  const [playing, setPlaying] = useState(false);
  return (
    <div className="relative aspect-video overflow-hidden rounded-lg border bg-muted">
      {playing ? (
        <iframe
          src={`${youtubeEmbedUrl(id)}?autoplay=1`}
          title={title}
          className="size-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          className="group size-full focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-ring"
          aria-label={`${title} 재생`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- 외부 유튜브 썸네일 */}
          <img src={youtubeThumbnailUrl(id)} alt="" className="size-full object-cover" />
          <span className="absolute inset-0 flex items-center justify-center bg-background/20 transition-colors group-hover:bg-background/40">
            <span className="flex size-16 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg">
              <Play className="ml-1 size-7" aria-hidden />
            </span>
          </span>
        </button>
      )}
    </div>
  );
}
