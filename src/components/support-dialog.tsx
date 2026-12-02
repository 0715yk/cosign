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
import { cosignatureLabel } from "@/lib/domain/cosignature";
import type { Rapper } from "@/lib/domain/types";
import { useLedgerStore } from "@/store/ledger-store";

const AMOUNTS = [1, 5, 10, 50] as const;

export function SupportDialog({ rapper, nextNo }: { rapper: Rapper; nextNo: number }) {
  const support = useLedgerStore((s) => s.support);
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState<string>("5");
  const [done, setDone] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit() {
    setBusy(true);
    try {
      const entry = await support(rapper.handle, Number(amount));
      setDone(entry.supporterNo);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setDone(null);
      }}
    >
      <DialogTrigger asChild>
        <Button size="lg">
          <PenLine aria-hidden /> 응원하고 사인 남기기
        </Button>
      </DialogTrigger>
      <DialogContent>
        {done === null ? (
          <>
            <DialogHeader>
              <DialogTitle>{rapper.name}에게 응원 보내기</DialogTitle>
              <DialogDescription>
                지금 응원하면 당신은 <span className="font-mono text-foreground">{nextNo}번째</span> 서포터가 됩니다. POC 라 실제 돈은
                오가지 않고, 기록만 이 브라우저의 해시 체인에 남습니다.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-2">
              <Label htmlFor="amount">응원 금액 (테스트 토큰)</Label>
              <Select value={amount} onValueChange={setAmount}>
                <SelectTrigger id="amount" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {AMOUNTS.map((a) => (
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
              <Button variant="outline" onClick={() => setOpen(false)}>
                닫기
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
