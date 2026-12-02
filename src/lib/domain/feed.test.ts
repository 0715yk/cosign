import { describe, expect, it } from "vitest";
import { feedOf } from "./feed";
import type { Rapper, Support, Work } from "./types";

const work = (id: string, postedAt: string, hiddenAt?: string): Work => ({ id, title: id, youtubeId: "x", postedAt, hiddenAt });
const rapper = (handle: string, works: Work[]): Rapper => ({
  handle, name: handle, tagline: "", from: "", genres: [], works, registeredAt: "2026-10-01",
});
const sup = (rapperHandle: string, workId: string, amount: number, message?: string): Support => ({
  id: `${workId}-${amount}`, rapperHandle, workId, fan: "f", amount, at: "t", supporterNo: 1, message,
});

const rappers = [
  rapper("a", [work("a1", "2026-11-01"), work("a2", "2026-11-20"), work("a3", "2026-11-25", "2026-11-26")]),
  rapper("b", [work("b1", "2026-11-10"), work("b2", "2026-11-15")]),
];
const supports = [sup("a", "a1", 30, "좋다"), sup("a", "a1", 5), sup("b", "b1", 10, "굿"), sup("a", "a3", 999)];
const ids = (sort: Parameters<typeof feedOf>[2]) => feedOf(rappers, supports, sort).map((i) => i.work.id);

describe("feedOf", () => {
  it("내린 게시물은 빼고, 곡마다 응원 합계와 댓글 수", () => {
    const items = feedOf(rappers, supports, "latest");
    expect(items.map((i) => i.work.id)).not.toContain("a3");
    expect(items.find((i) => i.work.id === "a1")).toMatchObject({ total: 35, comments: 1 });
  });

  it("최신: 올린 시각 최신순", () => {
    expect(ids("latest")).toEqual(["a2", "b2", "b1", "a1"]);
  });

  it("응원 많은: 합계 내림차순, 같으면 최신", () => {
    expect(ids("popular")).toEqual(["a1", "b1", "a2", "b2"]);
  });

  it("발굴: 합계 오름차순(아무도 응원 안 한 곡부터), 같으면 최신", () => {
    expect(ids("discover")).toEqual(["a2", "b2", "b1", "a1"]);
  });

  it("인자를 바꾸지 않는다", () => {
    const copy = structuredClone(rappers);
    feedOf(rappers, supports, "popular");
    expect(rappers).toEqual(copy);
  });
});
