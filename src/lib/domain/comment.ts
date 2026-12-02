// 댓글(순수). 정한 것(2026-12-02, 사용자 결정): 댓글은 최소 1토큰 응원과 함께만 쓸 수 있다.
// 댓글 = 메시지가 붙은 응원이다. 그래서 응원 기록·순위·코시그니처 번호에 그대로 합쳐진다.
// 낸 토큰은 래퍼에게 가고 댓글 쓴 사람에게 돌아오지 않는다(비금전 보상, ADR 0003).
import type { Support } from "./types";

export const COMMENT_MAX = 200;
export const COMMENT_MIN_AMOUNT = 1;

export type CommentError = "empty" | "too-long" | "amount";

export function validateComment(message: string, amount: number): CommentError | null {
  const text = message.trim();
  if (!text) return "empty";
  if (text.length > COMMENT_MAX) return "too-long";
  if (!Number.isInteger(amount) || amount < COMMENT_MIN_AMOUNT) return "amount";
  return null;
}

export const COMMENT_ERROR_TEXT: Record<CommentError, string> = {
  empty: "댓글을 적어 주세요.",
  "too-long": `댓글은 ${COMMENT_MAX}자까지입니다.`,
  amount: `댓글은 ${COMMENT_MIN_AMOUNT}토큰 이상 응원과 함께 남길 수 있어요.`,
};

/** 그 곡의 댓글(메시지가 있는 응원). 정한 것: 최신순. */
export function commentsOf(supports: readonly Support[], rapperHandle: string, workId: string): Support[] {
  return supports
    .filter((s) => s.rapperHandle === rapperHandle && s.workId === workId && s.message)
    .sort((a, b) => b.at.localeCompare(a.at));
}
