import { describe, expect, it } from "vitest";
import { GENRE_MAX_COUNT, GENRE_MAX_LENGTH, NAME_MAX, parseGenres, validateJoin, visibleGenres, type JoinDraft } from "./join";

const ok: JoinDraft = { name: "제이케이", handle: "jay-k", tagline: "붐뱁", from: "인천", genres: "붐뱁", youtube: "https://youtu.be/dQw4w9WgXcQ" };

describe("validateJoin", () => {
  it("올바른 입력은 오류가 없다. 유튜브는 비워도 된다", () => {
    expect(validateJoin(ok)).toEqual({});
    expect(validateJoin({ ...ok, youtube: "" })).toEqual({});
  });

  it("활동명: 비면 오류, 상한 경계", () => {
    expect(validateJoin({ ...ok, name: " " }).name).toBeDefined();
    expect(validateJoin({ ...ok, name: "가".repeat(NAME_MAX) }).name).toBeUndefined();
    expect(validateJoin({ ...ok, name: "가".repeat(NAME_MAX + 1) }).name).toBeDefined();
  });

  it.each(["a", "ab", "a".repeat(25), "Jay", "jay_k", "-jay", "jay-", "한글"])("주소 형식이 틀리면 오류: %s", (handle) => {
    expect(validateJoin({ ...ok, handle }).handle).toBeDefined();
  });

  it.each(["abc", "a".repeat(24), "jay-k2"])("주소 경계값 통과: %s", (handle) => {
    expect(validateJoin({ ...ok, handle }).handle).toBeUndefined();
  });

  it("예약어와 이미 쓰는 주소는 오류", () => {
    expect(validateJoin({ ...ok, handle: "join" }).handle).toBeDefined();
    expect(validateJoin({ ...ok, handle: "taken" }, ["taken"]).handle).toBeDefined();
    expect(validateJoin({ ...ok, handle: "free" }, ["taken"]).handle).toBeUndefined();
  });

  it("유튜브 링크가 아니면 오류", () => {
    expect(validateJoin({ ...ok, youtube: "https://vimeo.com/1" }).youtube).toBeDefined();
  });
});

describe("장르 제한", () => {
  it("개수·길이 경계", () => {
    const many = (n: number) => Array.from({ length: n }, (_, i) => `g${i}`).join(",");
    expect(validateJoin({ ...ok, genres: many(GENRE_MAX_COUNT) }).genres).toBeUndefined();
    expect(validateJoin({ ...ok, genres: many(GENRE_MAX_COUNT + 1) }).genres).toBeDefined();
    expect(validateJoin({ ...ok, genres: "가".repeat(GENRE_MAX_LENGTH) }).genres).toBeUndefined();
    expect(validateJoin({ ...ok, genres: "가".repeat(GENRE_MAX_LENGTH + 1) }).genres).toBeDefined();
  });

  it("visibleGenres: 앞 3개와 나머지 개수", () => {
    expect(visibleGenres(["a", "b", "c", "d", "e"])).toEqual({ shown: ["a", "b", "c"], rest: 2 });
    expect(visibleGenres(["a"])).toEqual({ shown: ["a"], rest: 0 });
    expect(visibleGenres([])).toEqual({ shown: [], rest: 0 });
  });
});

describe("parseGenres", () => {
  it("쉼표·공백으로 나누고 중복과 빈 값을 뺀다", () => {
    expect(parseGenres("붐뱁, 드릴  붐뱁,")).toEqual(["붐뱁", "드릴"]);
    expect(parseGenres("")).toEqual([]);
  });
});
