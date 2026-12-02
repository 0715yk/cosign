import { describe, expect, it } from "vitest";
import { REACTIONS, isReactionKey, reactionSummary, toggleReaction, type Reaction } from "./reaction";

const r = (fan: string, key: Reaction["key"], workId = "w1"): Reaction => ({ rapperHandle: "jay", workId, fan, key, at: "t" });

describe("toggleReaction", () => {
  it("처음 누르면 추가, 다시 누르면 취소(사람·곡·문구당 하나)", () => {
    const once = toggleReaction([], r("me", "fire"));
    expect(once).toHaveLength(1);
    expect(toggleReaction(once, r("me", "fire"))).toEqual([]);
    expect(toggleReaction(once, r("me", "beat"))).toHaveLength(2);
    expect(toggleReaction(once, r("other", "fire"))).toHaveLength(2);
    expect(toggleReaction(once, r("me", "fire", "w2"))).toHaveLength(2);
  });

  it("인자를 바꾸지 않는다", () => {
    const list = [r("me", "fire")];
    toggleReaction(list, r("me", "fire"));
    expect(list).toHaveLength(1);
  });
});

describe("reactionSummary", () => {
  it("모든 문구를 정한 순서로, 개수와 내가 눌렀는지", () => {
    const list = [r("me", "fire"), r("a", "fire"), r("a", "beat"), r("b", "fire", "w2")];
    const summary = reactionSummary(list, "jay", "w1", "me");
    expect(summary).toHaveLength(REACTIONS.length);
    expect(summary.find((s) => s.key === "fire")).toMatchObject({ count: 2, mine: true });
    expect(summary.find((s) => s.key === "beat")).toMatchObject({ count: 1, mine: false });
    expect(summary.find((s) => s.key === "next")).toMatchObject({ count: 0, mine: false });
  });

  it("문구 키 확인", () => {
    expect(isReactionKey("fire")).toBe(true);
    expect(isReactionKey("free-text")).toBe(false);
  });
});
