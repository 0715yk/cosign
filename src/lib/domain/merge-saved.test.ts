import { describe, expect, it } from "vitest";
import { mergeRappers, mergeSupports } from "./merge-saved";
import type { Rapper, Support } from "./types";

const rapper = (handle: string, youtubeId = "new"): Rapper => ({
  handle, name: handle, tagline: "", from: "", genres: [], registeredAt: "2026-12-01T00:00:00Z",
  works: [{ id: "w", title: "t", youtubeId, postedAt: "2026-12-01T00:00:00Z" }],
});

describe("mergeRappers", () => {
  const samples = [rapper("jay-k"), rapper("mina-flow")];

  it("회귀: 저장본에 옛 예시가 있어도 코드의 최신 예시를 쓴다", () => {
    const merged = mergeRappers(samples, [rapper("jay-k", "old"), rapper("mina-flow", "old")]);
    expect(merged.map((r) => r.works[0].youtubeId)).toEqual(["new", "new"]);
  });

  it("사용자가 등록한 래퍼는 예시 뒤에 그대로 남는다", () => {
    expect(mergeRappers(samples, [rapper("jay-k", "old"), rapper("my-own", "mine")]).map((r) => r.handle)).toEqual([
      "jay-k",
      "mina-flow",
      "my-own",
    ]);
  });

  it("저장본이 없으면 예시만", () => {
    expect(mergeRappers(samples, undefined)).toEqual(samples);
  });

  it("이 브라우저에서 내린 예시 곡은 내린 상태를 유지한다", () => {
    const saved = [{ ...rapper("jay-k", "old"), works: [{ ...rapper("jay-k").works[0], hiddenAt: "2026-12-02" }] }];
    const merged = mergeRappers(samples, saved);
    expect(merged[0].works[0]).toMatchObject({ youtubeId: "new", hiddenAt: "2026-12-02" });
    expect(merged[1].works[0].hiddenAt).toBeUndefined();
  });

  it("인자를 바꾸지 않는다", () => {
    const saved = [rapper("my-own")];
    const copy = structuredClone(saved);
    mergeRappers(samples, saved);
    expect(saved).toEqual(copy);
  });
});

describe("mergeSupports", () => {
  const sup = (id: string, workId?: string): Support => ({ id, rapperHandle: "a", workId, fan: "f", amount: 1, at: "t", supporterNo: 1 });

  it("예시 응원은 코드 값(옛 저장본의 workId 없는 예시를 덮음), 내 응원은 뒤에 남는다", () => {
    expect(mergeSupports([sup("s1", "w1")], [sup("s1"), sup("mine", "w2")])).toEqual([sup("s1", "w1"), sup("mine", "w2")]);
    expect(mergeSupports([sup("s1", "w1")], undefined)).toEqual([sup("s1", "w1")]);
  });
});
