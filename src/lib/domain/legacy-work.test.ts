import { describe, expect, it } from "vitest";
import { fillLegacyWork, guessWorkId } from "./legacy-work";
import type { Rapper, Work } from "./types";

const work = (id: string, postedAt: string): Work => ({ id, title: id, youtubeId: "x", postedAt });
const rapper = (handle: string, works: Work[]): Rapper => ({
  handle, name: handle, tagline: "", from: "", genres: [], works, registeredAt: "2026-10-01",
});
const rappers = [
  rapper("one", [work("only", "2026-12-02T05:00:00Z")]),
  rapper("many", [work("old", "2026-11-01"), work("mid", "2026-11-15"), work("new", "2026-11-30")]),
  rapper("none", []),
];

describe("guessWorkId", () => {
  it("응원 시각 이전에 올라온 가장 최근 곡", () => {
    expect(guessWorkId(rappers, "many", "2026-11-20")).toBe("mid");
    expect(guessWorkId(rappers, "many", "2026-12-31")).toBe("new");
  });

  it("이전 곡이 없으면 곡이 하나뿐일 때만 그 곡(회귀: 등록 직후 응원했는데 곡 시각이 더 늦게 찍힌 경우)", () => {
    expect(guessWorkId(rappers, "one", "2026-12-02T04:00:00Z")).toBe("only");
    expect(guessWorkId(rappers, "many", "2026-10-01")).toBeUndefined();
  });

  it("곡이 없거나 모르는 래퍼면 비워 둔다", () => {
    expect(guessWorkId(rappers, "none", "2026-12-01")).toBeUndefined();
    expect(guessWorkId(rappers, "ghost", "2026-12-01")).toBeUndefined();
  });
});

describe("fillLegacyWork", () => {
  it("workId 가 없는 것만 채우고, 있는 것은 그대로, 원본은 안 바꾼다", () => {
    const items = [
      { rapperHandle: "one", at: "2026-12-02T06:00:00Z" },
      { rapperHandle: "many", at: "2026-11-20", workId: "old" },
      { rapperHandle: "none", at: "2026-12-01" },
    ];
    const copy = structuredClone(items);
    expect(fillLegacyWork(items, rappers).map((i) => i.workId)).toEqual(["only", "old", undefined]);
    expect(items).toEqual(copy);
  });
});
