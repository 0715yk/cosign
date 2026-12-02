import type { Metadata } from "next";
import { MyCosignatures } from "@/components/my-cosignatures";

export const metadata: Metadata = { title: "내 코시그니처" };

export default function MePage() {
  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight">내 코시그니처</h1>
        <p className="max-w-xl text-muted-foreground">
          당신이 먼저 알아본 래퍼들입니다. 번호는 바뀌지 않고, 그 래퍼의 서포터가 늘수록 발굴 점수가 오릅니다.
        </p>
      </header>
      <MyCosignatures />
    </div>
  );
}
