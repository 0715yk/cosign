import Link from "next/link";
import { cn } from "@/lib/utils";

/** 팬 ID 를 누르면 그 사람 페이지로. 나면 "나" 표시. */
export function FanLink({ fan, me, className }: { fan: string; me?: string; className?: string }) {
  return (
    <Link href={`/u/${fan}`} className={cn("font-mono text-xs underline-offset-2 hover:underline", className)}>
      {fan}
      {fan === me && <span className="ml-1 rounded bg-primary/15 px-1 font-sans text-primary">나</span>}
    </Link>
  );
}
