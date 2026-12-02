import { describe, expect, it } from "vitest";
import { sortForBrowse } from "./browse";
import type { Rapper, Support } from "./types";

const rapper = (handle: string, registeredAt: string): Rapper => ({
  handle, name: handle, tagline: "", from: "", genres: [], works: [], registeredAt,
});
const support = (rapperHandle: string, fan: string): Support => ({
  id: `${rapperHandle}-${fan}`, rapperHandle, fan, amount: 1, at: "2026-12-01T00:00:00Z", supporterNo: 1,
});

const rappers = [rapper("old-popular", "2026-11-01"), rapper("new-quiet", "2026-12-01"), rapper("old-quiet", "2026-10-01"), rapper("mid", "2026-11-15")];
const supports = [support("old-popular", "a"), support("old-popular", "b"), support("old-popular", "a"), support("mid", "c")];

describe("sortForBrowse", () => {
  it("서포터 수 내림차순(같은 팬은 한 명), 같으면 등록 최신순", () => {
    expect(sortForBrowse(rappers, supports).map((r) => [r.rapper.handle, r.supporters])).toEqual([
      ["old-popular", 2],
      ["mid", 1],
      ["new-quiet", 0],
      ["old-quiet", 0],
    ]);
  });

  it("빈 입력은 빈 결과", () => {
    expect(sortForBrowse([], [])).toEqual([]);
  });

  it("인자를 바꾸지 않는다", () => {
    const copy = structuredClone(rappers);
    sortForBrowse(rappers, supports);
    expect(rappers).toEqual(copy);
  });
});
