"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PenLine } from "lucide-react";
import { cn } from "@/lib/utils";

// short 는 좁은 화면용 짧은 이름. 네 항목이 360px 에서 한 줄에 들어가야 한다.
const NAV = [
  { href: "/", label: "둘러보기", short: "둘러보기", section: "/r/" },
  { href: "/showcase", label: "쇼케이스", short: "쇼케이스" },
  { href: "/join", label: "래퍼로 시작하기", short: "시작하기" },
  { href: "/me", label: "내 페이지", short: "내 페이지", section: "/u/" },
] as const;

// aria-current="page" 는 정확히 같은 경로에만. 하위 경로(래퍼 페이지)에서는 "true"로 상위 메뉴만 표시한다.
function currentState(pathname: string, item: (typeof NAV)[number]): "page" | "true" | undefined {
  if (pathname === item.href) return "page";
  if ("section" in item && pathname.startsWith(item.section)) return "true";
  return undefined;
}

export function SiteHeader() {
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-5xl items-center gap-3 px-4 sm:gap-6 sm:px-6">
        <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
          <PenLine className="size-5 text-brand" aria-hidden />
          {/* 400px 아래에서는 글자를 숨기고 아이콘만 남긴다(메뉴 네 개가 한 줄에 들어가게). 스크린리더에는 이름이 남는다. */}
          <span className="max-[400px]:sr-only">Cosign</span>
        </Link>
        <nav aria-label="주 메뉴" className="ml-auto min-w-0 overflow-x-auto">
          {/* overflow-x-auto 는 세로도 잘라내므로 ul 안쪽에 여백을 둬 포커스 테두리(2px+offset)가 잘리지 않게 한다. */}
          <ul className="flex items-center gap-1 whitespace-nowrap px-1 py-1 text-sm">
            {NAV.map((item) => {
              const state = currentState(pathname, item);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={state}
                    className={cn(
                      "inline-flex rounded-md px-2 py-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring sm:px-3",
                      state && "font-medium text-foreground",
                    )}
                  >
                    <span className="sm:hidden">{item.short}</span>
                    <span className="hidden sm:inline">{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </header>
  );
}
