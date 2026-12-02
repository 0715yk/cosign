import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { youtubeThumbnailUrl } from "@/lib/domain/youtube";
import type { Rapper } from "@/lib/domain/types";

export function RapperCard({ rapper, supporters }: { rapper: Rapper; supporters: number }) {
  const latest = rapper.works[0];
  return (
    <Card className="h-full overflow-hidden pt-0 transition-colors hover:border-foreground/30">
      <Link href={`/r/${rapper.handle}`} className="block focus-visible:outline-2 focus-visible:outline-ring">
        <div className="aspect-video bg-muted">
          {latest ? (
            // eslint-disable-next-line @next/next/no-img-element -- 외부 유튜브 썸네일. 최적화 도메인 설정 전까지 img 로 둔다.
            <img src={youtubeThumbnailUrl(latest.youtubeId)} alt="" className="size-full object-cover" loading="lazy" />
          ) : (
            <div className="flex size-full items-center justify-center text-sm text-muted-foreground">아직 올린 영상이 없어요</div>
          )}
        </div>
        <CardHeader className="pt-4">
          <CardTitle className="text-base">{rapper.name}</CardTitle>
          <p className="line-clamp-2 text-sm text-muted-foreground">{rapper.tagline}</p>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
          {rapper.from && (
            <>
              <span>{rapper.from}</span>
              <span aria-hidden>·</span>
            </>
          )}
          <span>
            서포터 <span className="font-mono text-foreground">{supporters}</span>명
          </span>
          {rapper.genres.slice(0, 2).map((g) => (
            <Badge key={g} variant="secondary" className="ml-auto first:ml-0">
              {g}
            </Badge>
          ))}
        </CardContent>
      </Link>
    </Card>
  );
}
