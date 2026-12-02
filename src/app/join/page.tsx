import type { Metadata } from "next";
import { JoinForm } from "@/components/join-form";

export const metadata: Metadata = { title: "래퍼로 시작하기" };

export default function JoinPage() {
  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight">래퍼로 시작하기</h1>
        <p className="max-w-xl text-muted-foreground">
          소속사도, 구독자 기준도 필요 없습니다. 페이지를 만들면 첫 팬부터 바로 응원을 받을 수 있고, 누가 몇 번째로 알아봤는지가
          남습니다.
        </p>
      </header>
      <JoinForm />
    </div>
  );
}
