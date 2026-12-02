// 새 게시물(곡) 올리기 입력 검사(순수). 영상 파일은 받지 않고 유튜브 링크만 받는다.
// 정한 것(2026-12-02): 제목 1~60자. 같은 래퍼가 이미 올린 영상(내린 것 포함)은 다시 올릴 수 없다.
import type { Work } from "./types";
import { parseYoutubeId } from "./youtube";

export const WORK_TITLE_MAX = 60;

export interface WorkDraft {
  title: string;
  youtube: string;
}

export type WorkErrors = Partial<Record<keyof WorkDraft, string>>;

export function validateWork(draft: WorkDraft, existing: readonly Pick<Work, "youtubeId">[]): WorkErrors {
  const errors: WorkErrors = {};
  const title = draft.title.trim();
  if (!title) errors.title = "곡 제목을 적어 주세요.";
  else if (title.length > WORK_TITLE_MAX) errors.title = `곡 제목은 ${WORK_TITLE_MAX}자까지입니다.`;

  const id = parseYoutubeId(draft.youtube);
  if (!draft.youtube.trim()) errors.youtube = "유튜브 영상 링크를 붙여 넣어 주세요.";
  else if (!id) errors.youtube = "유튜브 영상 링크를 알아보지 못했습니다.";
  else if (existing.some((w) => w.youtubeId === id)) errors.youtube = "이미 올린 영상입니다.";
  return errors;
}
