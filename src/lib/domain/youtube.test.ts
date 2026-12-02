import { describe, expect, it } from "vitest";
import { parseYoutubeId } from "./youtube";

describe("parseYoutubeId", () => {
  it.each([
    ["https://www.youtube.com/watch?v=dQw4w9WgXcQ", "dQw4w9WgXcQ"],
    ["https://youtu.be/dQw4w9WgXcQ?t=10", "dQw4w9WgXcQ"],
    ["https://m.youtube.com/shorts/dQw4w9WgXcQ", "dQw4w9WgXcQ"],
    ["youtube.com/embed/dQw4w9WgXcQ", "dQw4w9WgXcQ"],
    [" dQw4w9WgXcQ ", "dQw4w9WgXcQ"],
  ])("%s → %s", (input, expected) => {
    expect(parseYoutubeId(input)).toBe(expected);
  });

  it.each(["", "https://vimeo.com/123", "https://youtube.com/watch?v=short", "not a url at all", "https://youtube.com/channel/abc"])(
    "지원하지 않는 입력은 null: %s",
    (input) => {
      expect(parseYoutubeId(input)).toBeNull();
    },
  );
});
