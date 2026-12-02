"use client";

import { UploadForm } from "@/components/upload-form";
import { useLedgerStore } from "@/store/ledger-store";

/** 저장된 내 프로필을 읽은 뒤에 폼을 그린다(처음 고를 이름이 저장본에 달려 있다). */
export function UploadGate({ requestedHandle }: { requestedHandle?: string }) {
  const hydrated = useLedgerStore((s) => s.hydrated);
  if (!hydrated) return <p className="text-sm text-muted-foreground">불러오는 중…</p>;
  return <UploadForm requestedHandle={requestedHandle} />;
}
