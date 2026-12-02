// 무료 반응(순수). 정한 것(2026-12-02, 사용자 결정):
// - 자유 댓글은 1토큰 이상 응원과 함께만(comment.ts). 대신 정해 둔 짧은 문구를 눌러 남기는 반응은 무료다.
// - 복잡한 의견은 못 남기게 문구는 플랫폼이 정한 것만 쓴다.
// - 사람마다 곡마다 문구 하나당 한 번(다시 누르면 취소). 응원이 아니므로 원장·순위·코시그니처 번호에 들어가지 않는다.

export const REACTIONS = [
  { key: "fire", label: "미쳤다" },
  { key: "lyrics", label: "가사 좋다" },
  { key: "beat", label: "비트 좋다" },
  { key: "flow", label: "플로우 좋다" },
  { key: "voice", label: "목소리 좋다" },
  { key: "next", label: "다음 곡 기대" },
] as const;

export type ReactionKey = (typeof REACTIONS)[number]["key"];

export interface Reaction {
  rapperHandle: string;
  workId: string;
  fan: string;
  key: ReactionKey;
  at: string;
}

const same = (a: Omit<Reaction, "at">, b: Omit<Reaction, "at">) =>
  a.rapperHandle === b.rapperHandle && a.workId === b.workId && a.fan === b.fan && a.key === b.key;

/** 눌렀으면 취소, 아니면 추가한 새 목록. */
export function toggleReaction(list: readonly Reaction[], next: Reaction): Reaction[] {
  return list.some((r) => same(r, next)) ? list.filter((r) => !same(r, next)) : [...list, next];
}

/** 그 곡의 문구별 개수(REACTIONS 순서, 0 포함)와 내가 누른 것. */
export function reactionSummary(list: readonly Reaction[], rapperHandle: string, workId: string, fan: string) {
  const onWork = list.filter((r) => r.rapperHandle === rapperHandle && r.workId === workId);
  return REACTIONS.map(({ key, label }) => ({
    key,
    label,
    count: onWork.filter((r) => r.key === key).length,
    mine: onWork.some((r) => r.key === key && r.fan === fan),
  }));
}

export const isReactionKey = (value: string): value is ReactionKey => REACTIONS.some((r) => r.key === value);
