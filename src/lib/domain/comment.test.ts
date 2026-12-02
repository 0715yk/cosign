import { describe, expect, it } from "vitest";
import { COMMENT_MAX, commentsOf, validateComment } from "./comment";
import type { Support } from "./types";

describe("validateComment", () => {
  it("1토큰 이상 + 내용이 있어야 한다", () => {
    expect(validateComment("좋아요", 1)).toBeNull();
    expect(validateComment("좋아요", 0)).toBe("amount");
    expect(validateComment("좋아요", 1.5)).toBe("amount");
    expect(validateComment("   ", 5)).toBe("empty");
  });

  it("길이 경계", () => {
    expect(validateComment("가".repeat(COMMENT_MAX), 1)).toBeNull();
    expect(validateComment("가".repeat(COMMENT_MAX + 1), 1)).toBe("too-long");
  });
});

describe("commentsOf", () => {
  const s = (id: string, workId: string, at: string, message?: string): Support => ({
    id, rapperHandle: "jay", workId, fan: "f", amount: 1, at, supporterNo: 1, message,
  });

  it("그 곡의 메시지 있는 응원만, 최신순", () => {
    const list = [s("a", "w1", "1", "첫"), s("b", "w1", "3", "셋"), s("c", "w1", "2"), s("d", "w2", "4", "다른 곡")];
    expect(commentsOf(list, "jay", "w1").map((x) => x.id)).toEqual(["b", "a"]);
  });
});
