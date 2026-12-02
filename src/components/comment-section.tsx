"use client";

import { useId, useState, type FormEvent } from "react";
import { MessageSquare } from "lucide-react";
import { FanLink } from "@/components/fan-link";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { COMMENT_ERROR_TEXT, COMMENT_MAX, commentsOf, validateComment } from "@/lib/domain/comment";
import { SUPPORT_AMOUNTS } from "@/lib/domain/cosignature";
import type { Support } from "@/lib/domain/types";
import { useLedgerStore } from "@/store/ledger-store";

/** 곡 댓글. 댓글은 1토큰 이상 응원과 함께만 쓸 수 있다(comment.ts). 내린 곡에는 새 댓글을 받지 않는다. */
/** closed: "hidden" 내린 곡, "own" 내 곡 — 둘 다 새 댓글을 받지 않는다. */
export function CommentSection({ rapperHandle, workId, closed }: { rapperHandle: string; workId: string; closed?: "hidden" | "own" }) {
  const id = useId();
  const { supports, fan, support } = useLedgerStore();
  const [message, setMessage] = useState("");
  const [amount, setAmount] = useState("1");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const comments = commentsOf(supports, rapperHandle, workId);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const problem = validateComment(message, Number(amount));
    if (problem) {
      setError(COMMENT_ERROR_TEXT[problem]);
      return;
    }
    setBusy(true);
    try {
      await support(rapperHandle, workId, Number(amount), message);
      setMessage("");
      setError(null);
    } catch {
      setError("댓글을 기록하지 못했습니다. https 또는 localhost 로 열어 다시 시도해 주세요.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-labelledby={`${id}-title`} className="space-y-4">
      <h2 id={`${id}-title`} className="flex items-center gap-2 text-lg font-semibold">
        <MessageSquare className="size-5" aria-hidden /> 댓글 <span className="font-mono text-sm text-muted-foreground">{comments.length}</span>
      </h2>

      {closed ? (
        <p className="text-sm text-muted-foreground">
          {closed === "hidden" ? "내린 게시물이라 새 댓글을 받지 않습니다." : "내 곡에는 댓글을 남길 수 없어요. 팬들의 댓글을 볼 수 있습니다."}
        </p>
      ) : (
        <form onSubmit={submit} noValidate className="space-y-2 rounded-lg border p-3">
          <Label htmlFor={`${id}-msg`} className="sr-only">
            댓글
          </Label>
          <Textarea
            id={`${id}-msg`}
            rows={2}
            maxLength={COMMENT_MAX}
            placeholder="응원과 함께 한마디. 공짜 댓글은 없어요."
            value={message}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${id}-err` : `${id}-hint`}
            onChange={(e) => {
              setMessage(e.target.value);
              setError(null);
            }}
          />
          <div className="flex flex-wrap items-center gap-2">
            <Label htmlFor={`${id}-amount`} className="text-xs text-muted-foreground">
              함께 보낼 응원
            </Label>
            <Select value={amount} onValueChange={setAmount}>
              <SelectTrigger id={`${id}-amount`} size="sm" className="w-28">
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
            <span id={`${id}-hint`} className="text-xs text-muted-foreground">
              {message.trim().length}/{COMMENT_MAX}
            </span>
            <Button type="submit" size="sm" className="ml-auto" disabled={busy}>
              {busy ? "남기는 중…" : `${amount}토큰 내고 댓글 남기기`}
            </Button>
          </div>
          {error && (
            <p id={`${id}-err`} role="alert" className="text-xs text-destructive">
              {error}
            </p>
          )}
        </form>
      )}

      {comments.length === 0 ? (
        <p className="text-sm text-muted-foreground">아직 댓글이 없습니다.</p>
      ) : (
        <ul className="divide-y rounded-lg border">
          {comments.map((c) => (
            <CommentRow key={c.id} comment={c} me={fan} />
          ))}
        </ul>
      )}
    </section>
  );
}

function CommentRow({ comment, me }: { comment: Support; me: string }) {
  return (
    <li className="space-y-1 px-3 py-2.5">
      <p className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <FanLink fan={comment.fan} me={me} className="text-foreground" />
        <span className="rounded bg-primary/15 px-1.5 font-mono text-primary">{comment.amount} 토큰</span>
        <span>{comment.supporterNo}번째 서포터</span>
        <span className="ml-auto">{new Date(comment.at).toLocaleString("ko-KR")}</span>
      </p>
      <p className="whitespace-pre-wrap break-words text-sm">{comment.message}</p>
    </li>
  );
}
