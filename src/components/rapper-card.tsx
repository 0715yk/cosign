import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { visibleGenres } from "@/lib/domain/join";
import { youtubeThumbnailUrl } from "@/lib/domain/youtube";
import type { Rapper } from "@/lib/domain/types";

/** 맨 아래 한 줄. 앞 3개만, 넘치면 "+N". 긴 이름은 말줄임하고 title 로 전체를 보여 준다. */
function GenreBadges({ genres }: { genres: readonly string[] }) {
  const { shown, rest } = visibleGenres(genres);
  if (shown.length === 0) return null;
  return (
    <ul className="flex min-w-0 gap-1" aria-label="장르">
      {shown.map((g) => (
        <li key={g} className="min-w-0">
          <Badge variant="secondary" className="block max-w-full truncate" title={g}>
            {g}
          </Badge>
        </li>
      ))}
      {rest > 0 && (
        <li className="shrink-0">
          <Badge variant="outline" aria-label={`장르 ${rest}개 더`}>
            +{rest}
          </Badge>
        </li>
      )}
    </ul>
  );
}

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
        <CardContent className="space-y-2 text-xs text-muted-foreground">
          <p className="flex min-w-0 items-center gap-1.5">
            {rapper.from && (
              <>
                <span className="truncate">{rapper.from}</span>
                <span aria-hidden>·</span>
              </>
            )}
            <span className="shrink-0">
              서포터 <span className="font-mono text-foreground">{supporters}</span>명
            </span>
          </p>
          <GenreBadges genres={rapper.genres} />
        </CardContent>
      </Link>
    </Card>
  );
}
