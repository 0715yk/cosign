// 래퍼 등록 입력 검사(순수). 화면과 나중의 서버 API 가 같이 쓴다.
import { parseYoutubeId } from "./youtube";

export interface JoinDraft {
  name: string;
  handle: string;
  tagline: string;
  from: string;
  genres: string;
  youtube: string;
}

export type JoinErrors = Partial<Record<keyof JoinDraft, string>>;

export const NAME_MAX = 20;
export const TAGLINE_MAX = 80;
/** 정한 것(2026-12-02): 장르는 5개까지, 하나당 12자까지. 카드에서는 앞 3개 + "+N" 으로 보인다. */
export const GENRE_MAX_COUNT = 5;
export const GENRE_MAX_LENGTH = 12;
const HANDLE = /^[a-z0-9][a-z0-9-]{1,22}[a-z0-9]$/; // 3~24자
const RESERVED = new Set(["join", "me", "showcase", "r", "api", "admin"]);

export function validateJoin(draft: JoinDraft, taken: readonly string[] = []): JoinErrors {
  const errors: JoinErrors = {};
  const name = draft.name.trim();
  if (!name) errors.name = "활동명을 적어 주세요.";
  else if (name.length > NAME_MAX) errors.name = `활동명은 ${NAME_MAX}자까지입니다.`;

  const handle = draft.handle.trim();
  if (!HANDLE.test(handle)) errors.handle = "영문 소문자·숫자·하이픈으로 3~24자. 하이픈으로 시작하거나 끝날 수 없습니다.";
  else if (RESERVED.has(handle) || taken.includes(handle)) errors.handle = "이미 쓰고 있는 주소입니다.";

  if (draft.tagline.trim().length > TAGLINE_MAX) errors.tagline = `한 줄 소개는 ${TAGLINE_MAX}자까지입니다.`;

  const genres = parseGenres(draft.genres);
  if (genres.length > GENRE_MAX_COUNT) errors.genres = `장르는 ${GENRE_MAX_COUNT}개까지입니다.`;
  else if (genres.some((g) => g.length > GENRE_MAX_LENGTH)) errors.genres = `장르 하나는 ${GENRE_MAX_LENGTH}자까지입니다.`;

  if (draft.youtube.trim() && !parseYoutubeId(draft.youtube)) errors.youtube = "유튜브 영상 링크를 알아보지 못했습니다.";
  return errors;
}

/** 카드 등 좁은 곳에서 앞 max 개만 보이고 나머지는 개수로. */
export function visibleGenres(genres: readonly string[], max = 3): { shown: string[]; rest: number } {
  return { shown: genres.slice(0, max), rest: Math.max(0, genres.length - max) };
}

/** "붐뱁, 드릴 " → ["붐뱁", "드릴"]. 빈 항목과 중복은 뺀다. */
export function parseGenres(text: string): string[] {
  return [...new Set(text.split(/[,،、\s]+/).map((g) => g.trim()).filter(Boolean))];
}
