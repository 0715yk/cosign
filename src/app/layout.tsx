import type { Metadata } from "next";
// 해시·지갑 주소·숫자용 고정폭 글꼴. 셀프호스트 패키지라 빌드 때 외부 다운로드가 없다.
import { GeistMono } from "geist/font/mono";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: { default: "Cosign", template: "%s | Cosign" },
  description: "무명 래퍼와 먼저 알아본 팬을 잇는 곳. 응원하면 코시그니처가 남습니다.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko" className={`dark ${GeistMono.variable}`}>
      <body className="min-h-dvh flex flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-card focus:px-3 focus:py-2 focus:text-sm"
        >
          본문으로 건너뛰기
        </a>
        <SiteHeader />
        <main id="main" className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6">
          {children}
        </main>
        <footer className="border-t py-6 text-center text-xs text-muted-foreground">
          Cosign POC · 기록은 로컬 해시 체인(브라우저)에만 남습니다 · 돈은 오가지 않습니다
        </footer>
      </body>
    </html>
  );
}
