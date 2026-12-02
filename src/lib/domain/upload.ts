// 업로드 입력 검사(순수). 정한 것(2026-12-02, 사용자 결정): "래퍼로 시작하기" 를 따로 두지 않고 "업로드" 하나로 합친다.
// - 처음 올리는 사람(이 브라우저에 래퍼 프로필 없음)은 곡과 함께 활동 정보(활동명·주소·소개·지역·장르)를 한 번에 적는다.
// - 이미 프로필이 있으면 곡만 적고, 어느 이름으로 올릴지 고른다(새 이름으로 시작할 수도 있다).
import { validateJoin, type JoinDraft } from "./join";
import { validateWork, type WorkDraft } from "./post-work";
import type { Rapper } from "./types";

export type ProfileDraft = JoinDraft;

export interface UploadDraft extends WorkDraft {
  /** 새 활동명으로 올릴 때만 있다 */
  profile?: ProfileDraft;
}

export type UploadErrors = Partial<Record<keyof WorkDraft | keyof ProfileDraft, string>>;

/** asHandle: 기존 프로필로 올릴 때 그 handle. 새 프로필이면 undefined. */
export function validateUpload(draft: UploadDraft, rappers: readonly Rapper[], asHandle?: string): UploadErrors {
  const existingWorks = asHandle ? (rappers.find((r) => r.handle === asHandle)?.works ?? []) : [];
  const songErrors = validateWork({ title: draft.title, youtube: draft.youtube }, existingWorks);
  if (!draft.profile) return songErrors;
  // 영상 링크는 곡 쪽(validateWork)에서만 검사한다. 활동 정보에는 영상 칸이 없다.
  const profileErrors = validateJoin(draft.profile, rappers.map((r) => r.handle));
  return { ...profileErrors, ...songErrors };
}

/** 이 브라우저의 프로필 중 처음 고를 것: 주소창에서 고른 handle 이 내 것이면 그것, 아니면 첫 번째, 없으면 새 프로필. */
export function initialUploadTarget(owned: readonly string[], requested?: string): string | undefined {
  return requested && owned.includes(requested) ? requested : owned[0];
}
