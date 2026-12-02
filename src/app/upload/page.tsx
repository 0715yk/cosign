import type { Metadata } from "next";
import { UploadGate } from "@/components/upload-gate";

export const metadata: Metadata = { title: "업로드" };

type SearchParams = Promise<{ as?: string }>;

export default async function UploadPage({ searchParams }: { searchParams: SearchParams }) {
  const { as } = await searchParams;
  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight">업로드</h1>
        <p className="max-w-xl text-muted-foreground">
          소속사도, 구독자 기준도 필요 없습니다. 곡을 올리면 첫 팬부터 바로 응원을 받을 수 있고, 누가 몇 번째로 알아봤는지가 남습니다.
        </p>
      </header>
      <UploadGate requestedHandle={typeof as === "string" ? as : undefined} />
    </div>
  );
}
