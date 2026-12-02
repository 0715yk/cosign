import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { RapperGrid } from "@/components/rapper-grid";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Cosign — 먼저 알아본 사람의 기록" };

export default function HomePage() {
  return (
    <div className="space-y-10">
      <section className="space-y-4 py-6">
        <p className="font-mono text-xs uppercase tracking-widest text-brand">cosign · 코사인</p>
        <h1 className="max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">
          아직 아무도 모르는 래퍼에게, <br className="hidden sm:block" />
          <span className="text-brand">먼저 사인</span>을 남기세요.
        </h1>
        <p className="max-w-xl text-muted-foreground">
          응원하면 &lsquo;몇 번째로 알아봤는지&rsquo;가 기록으로 남습니다. 그 번호는 래퍼가 유명해져도 바뀌지 않습니다.
          래퍼는 첫 팬부터 바로 응원을 받습니다.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button asChild>
            <Link href="/join">
              래퍼로 시작하기 <ArrowRight aria-hidden />
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/showcase">이번 달 쇼케이스</Link>
          </Button>
        </div>
      </section>

      <section aria-labelledby="browse" className="space-y-4">
        <div className="flex items-end justify-between">
          <h2 id="browse" className="text-xl font-semibold">
            둘러보기
          </h2>
          <p className="text-sm text-muted-foreground">아직 알려지지 않은 래퍼일수록 앞 번호의 코시그니처를 받아요</p>
        </div>
        <RapperGrid />
      </section>
    </div>
  );
}
