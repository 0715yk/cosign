import { youtubeEmbedUrl } from "@/lib/domain/youtube";

export function YoutubeEmbed({ id, title }: { id: string; title: string }) {
  return (
    <div className="aspect-video overflow-hidden rounded-lg border bg-muted">
      <iframe
        src={youtubeEmbedUrl(id)}
        title={title}
        className="size-full"
        loading="lazy"
        allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
      />
    </div>
  );
}
