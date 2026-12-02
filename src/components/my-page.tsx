"use client";

import { FanProfileView } from "@/components/fan-profile-view";
import { LedgerPanel } from "@/components/ledger-panel";
import { useLedgerStore } from "@/store/ledger-store";

/** 내 페이지 = 내 팬 ID 의 사람 페이지 + 전체 원장 + 되돌리기. 다른 사람은 /u/[fan] 에서 같은 화면을 본다. */
export function MyPage() {
  const { hydrated, fan, reset } = useLedgerStore();
  if (!hydrated) return <p className="text-sm text-muted-foreground">불러오는 중…</p>;
  return (
    <div className="space-y-8">
      <FanProfileView fan={fan} />
      <LedgerPanel />
      <p className="text-xs text-muted-foreground">
        POC 데이터는 이 브라우저에만 있습니다.{" "}
        <button
          type="button"
          className="underline underline-offset-2"
          onClick={() => {
            if (window.confirm("이 브라우저의 응원·댓글·등록 기록을 모두 지우고 예시 데이터로 되돌릴까요?")) void reset();
          }}
        >
          처음 상태로 되돌리기
        </button>
      </p>
    </div>
  );
}
