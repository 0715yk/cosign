"use client";

import { useState } from "react";
import { PenLine } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SUPPORT_AMOUNTS, cosignatureLabel } from "@/lib/domain/cosignature";
import type { Rapper, Work } from "@/lib/domain/types";
import { useLedgerStore } from "@/store/ledger-store";

/**
 * 곡에 응원을 보낸다. 코시그니처 번호는 래퍼 단위라, 다른 곡을 응원해도 이 래퍼에서의 번호는 처음 것 그대로다.
 * nextNo: 이 팬이 받을(이미 서포터면 이미 가진) 번호. already: 이 래퍼를 응원한 적이 있는가.
 */
export function SupportDialog({ rapper, work, nextNo, already }: { rapper: Rapper; work: Work; nextNo: number; already: boolean }) {
  const support = useLedgerStore((s) => s.support);
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState<string>("5");
  const [done, setDone] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit() {
    setBusy(true);
    try {
      const entry = await support(rapper.handle, work.id, Number(amount));
      setDone(entry.supporterNo);
    } finally {
      setBusy(false);
    }
  }

  // 열 때마다 응원 화면부터 시작한다. 닫는 길(X, 바깥 클릭, Esc, 아래 "닫기" 버튼)이 여럿이라
  // 닫을 때 지우면 한 길을 빠뜨리기 쉽다(2026-12-02: "닫기" 버튼으로 닫으면 다시 열어도 완료 화면이 남아 재응원이 막혔다).
  const changeOpen = (next: boolean) => {
    if (next) setDone(null);
    setOpen(next);
  };

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <DialogTrigger asChild>
        <Button size="lg">
          <PenLine aria-hidden /> 이 곡 응원하기
        </Button>
      </DialogTrigger>
      <DialogContent>
        {done === null ? (
          <>
            <DialogHeader>
              <DialogTitle>
                {rapper.name} · {work.title} 응원하기
              </DialogTitle>
              <DialogDescription>
                {already ? (
                  <>
                    당신은 이미 {rapper.name}의 <span className="font-mono text-foreground">{nextNo}번째</span> 서포터입니다. 추가
                    응원은 번호를 바꾸지 않고 이 곡과 {rapper.name}이(가) 받은 응원에 더해집니다.
                  </>
                ) : (
                  <>
                    지금 응원하면 당신은 {rapper.name}의 <span className="font-mono text-foreground">{nextNo}번째</span> 서포터가
                    됩니다.
                  </>
                )}{" "}
                POC 라 실제 돈은 오가지 않고, 기록만 이 브라우저의 해시 체인에 남습니다.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-2">
              <Label htmlFor="amount">응원 금액 (테스트 토큰)</Label>
              <Select value={amount} onValueChange={setAmount}>
                <SelectTrigger id="amount" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SUPPORT_AMOUNTS.map((a) => (
                    <SelectItem key={a} value={String(a)}>
                      {a} 토큰
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <DialogFooter>
              <Button onClick={submit} disabled={busy}>
                {busy ? "기록하는 중…" : "응원하기"}
              </Button>
            </DialogFooter>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>사인이 남았습니다</DialogTitle>
              <DialogDescription>{cosignatureLabel({ rapperName: rapper.name, supporterNo: done })}</DialogDescription>
            </DialogHeader>
            <p className="text-sm text-muted-foreground">
              이 번호는 바뀌지 않습니다. {rapper.name}이(가) 나중에 유명해져도 당신은 {done}번째입니다.
            </p>
            <DialogFooter>
              <Button variant="outline" onClick={() => changeOpen(false)}>
                닫기
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
