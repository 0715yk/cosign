"use client";

import Link from "next/link";
import { PenLine } from "lucide-react";
import { LedgerPanel } from "@/components/ledger-panel";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cosignatureLabel, cosignaturesOf, discoveryScore, supporterCount } from "@/lib/domain/cosignature";
import { useLedgerStore } from "@/store/ledger-store";

export function MyCosignatures() {
  const { hydrated, fan, rappers, supports, reset } = useLedgerStore();
  if (!hydrated) return <p className="text-sm text-muted-foreground">불러오는 중…</p>;
  const list = cosignaturesOf(supports, fan, (h) => rappers.find((r) => r.handle === h)?.name ?? h);
  const score = list.reduce((sum, c) => sum + discoveryScore(c, supporterCount(supports, c.rapperHandle)), 0);

  return (
    <div className="space-y-8">
      <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <Stat label="팬 ID" value={fan} mono />
        <Stat label="코시그니처" value={String(list.length)} />
        <Stat label="발굴 점수" value={String(score)} />
      </dl>

      {list.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>아직 사인을 남긴 래퍼가 없습니다</CardTitle>
            <CardDescription>둘러보기에서 마음에 드는 래퍼에게 응원을 보내면 여기에 쌓입니다.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/">둘러보기</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {list.map((c) => {
            const now = supporterCount(supports, c.rapperHandle);
            return (
              <li key={c.rapperHandle}>
                <Card className="border-brand/40">
                  <CardHeader>
                    <CardDescription className="flex items-center gap-1.5 text-brand">
                      <PenLine className="size-3.5" aria-hidden /> Cosignature
                    </CardDescription>
                    <CardTitle>
                      <Link href={`/r/${c.rapperHandle}`} className="hover:underline">
                        {cosignatureLabel(c)}
                      </Link>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="grid grid-cols-3 gap-2 text-sm">
                    <div>
                      <p className="text-xs text-muted-foreground">그때</p>
                      <p className="font-mono">{c.supporterNo}번째</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">지금 서포터</p>
                      <p className="font-mono">{now}명</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">발굴 점수</p>
                      <p className="font-mono">{discoveryScore(c, now)}</p>
                    </div>
                    <p className="col-span-3 text-xs text-muted-foreground">
                      {new Date(c.firstSupportedAt).toLocaleString("ko-KR")} · 양도 불가
                    </p>
                  </CardContent>
                </Card>
              </li>
            );
          })}
        </ul>
      )}

      <LedgerPanel />

      <p className="text-xs text-muted-foreground">
        POC 데이터는 이 브라우저에만 있습니다.{" "}
        <button type="button" className="underline underline-offset-2" onClick={() => {
            if (window.confirm("이 브라우저의 응원·등록 기록을 모두 지우고 예시 데이터로 되돌릴까요?")) void reset();
          }}>
          처음 상태로 되돌리기
        </button>
      </p>
    </div>
  );
}

function Stat({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="rounded-lg border p-4">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className={`mt-1 truncate text-lg ${mono ? "font-mono text-sm" : "font-semibold"}`}>{value}</dd>
    </div>
  );
}
