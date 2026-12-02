import { describe, expect, it } from "vitest";
import { WORK_TITLE_MAX, validateWork } from "./post-work";

const ok = { title: "막차", youtube: "https://youtu.be/PEIglqe30WU" };

describe("validateWork", () => {
  it("올바른 입력은 오류 없음", () => {
    expect(validateWork(ok, [])).toEqual({});
  });

  it("제목: 비면 오류, 상한 경계", () => {
    expect(validateWork({ ...ok, title: "  " }, []).title).toBeDefined();
    expect(validateWork({ ...ok, title: "가".repeat(WORK_TITLE_MAX) }, []).title).toBeUndefined();
    expect(validateWork({ ...ok, title: "가".repeat(WORK_TITLE_MAX + 1) }, []).title).toBeDefined();
  });

  it("영상: 비거나 유튜브가 아니면 오류, 이미 올린 영상이면 오류", () => {
    expect(validateWork({ ...ok, youtube: "" }, []).youtube).toBeDefined();
    expect(validateWork({ ...ok, youtube: "https://vimeo.com/1" }, []).youtube).toBeDefined();
    expect(validateWork(ok, [{ youtubeId: "PEIglqe30WU" }]).youtube).toBe("이미 올린 영상입니다.");
    expect(validateWork(ok, [{ youtubeId: "jNQXAC9IVRw" }]).youtube).toBeUndefined();
  });
});
