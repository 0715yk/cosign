import { describe, expect, it } from "vitest";
import { initialUploadTarget, validateUpload, type ProfileDraft } from "./upload";
import type { Rapper } from "./types";

const rappers: Rapper[] = [
  { handle: "jay-k", name: "J", tagline: "", from: "", genres: [], registeredAt: "t", works: [{ id: "w1", title: "t", youtubeId: "PEIglqe30WU", postedAt: "t" }] },
];
const song = { title: "막차", youtube: "https://youtu.be/jNQXAC9IVRw" };
const profile: ProfileDraft = { name: "새래퍼", handle: "new-one", tagline: "", from: "", genres: "" };

describe("validateUpload", () => {
  it("기존 프로필로 올리기: 곡만 검사, 그 래퍼의 중복 영상은 막는다", () => {
    expect(validateUpload(song, rappers, "jay-k")).toEqual({});
    expect(validateUpload({ ...song, youtube: "https://youtu.be/PEIglqe30WU" }, rappers, "jay-k").youtube).toBe("이미 올린 영상입니다.");
  });

  it("처음 올리기: 곡과 활동 정보를 같이 검사한다(영상 칸은 곡 쪽 오류만)", () => {
    expect(validateUpload({ ...song, profile }, rappers)).toEqual({});
    const errors = validateUpload({ title: "", youtube: "", profile: { ...profile, name: "", handle: "jay-k" } }, rappers);
    expect(Object.keys(errors).sort()).toEqual(["handle", "name", "title", "youtube"]);
    expect(errors.youtube).toBe("유튜브 영상 링크를 붙여 넣어 주세요.");
  });

  it("새 프로필이면 다른 래퍼가 올린 같은 영상은 막지 않는다", () => {
    expect(validateUpload({ ...song, youtube: "https://youtu.be/PEIglqe30WU", profile }, rappers)).toEqual({});
  });
});

describe("initialUploadTarget", () => {
  it("주소창에서 고른 내 프로필, 아니면 첫 번째, 없으면 새 프로필", () => {
    expect(initialUploadTarget(["a", "b"], "b")).toBe("b");
    expect(initialUploadTarget(["a", "b"], "someone-else")).toBe("a");
    expect(initialUploadTarget([], "a")).toBeUndefined();
  });
});
