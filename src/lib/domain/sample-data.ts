import type { Rapper, Support } from "./types";

// 뼈대 단계의 예시 데이터. 이름·영상은 모두 가상이다(영상은 사용자가 고른 공개 유튜브 영상 하나를 자리에 넣은 것).
export const SAMPLE_RAPPERS: readonly Rapper[] = [
  {
    handle: "jay-k",
    name: "제이케이",
    tagline: "자취방에서 녹음하는 붐뱁. 가사로 승부합니다.",
    from: "인천 · 대학생",
    genres: ["붐뱁", "스토리텔링"],
    works: [
      { id: "w1", title: "월세 (Demo)", youtubeId: "PEIglqe30WU", postedAt: "2026-11-18T12:00:00Z" },
      { id: "w3", title: "막차", youtubeId: "PEIglqe30WU", postedAt: "2026-11-27T12:00:00Z" },
    ],
    registeredAt: "2026-11-18T09:00:00Z",
  },
  {
    handle: "mina-flow",
    name: "미나플로우",
    tagline: "멜로디컬 싱잉랩. 밤에 듣기 좋은 노래를 만들어요.",
    from: "부산 · 고3",
    genres: ["싱잉랩", "감성"],
    works: [{ id: "w2", title: "새벽 세 시", youtubeId: "PEIglqe30WU", postedAt: "2026-11-25T12:00:00Z" }],
    registeredAt: "2026-11-24T09:00:00Z",
  },
  {
    handle: "dok2go",
    name: "독투고",
    tagline: "드릴 비트 위에서 빠르게. 사이퍼 영상 위주로 올립니다.",
    from: "서울",
    genres: ["드릴", "사이퍼"],
    works: [],
    registeredAt: "2026-12-01T09:00:00Z",
  },
];

export const SAMPLE_SUPPORTS: readonly Support[] = [
  { id: "s1", rapperHandle: "jay-k", workId: "w1", fan: "fan-early", amount: 10, at: "2026-11-19T10:00:00Z", supporterNo: 1 },
  { id: "s2", rapperHandle: "jay-k", workId: "w1", fan: "fan-two", amount: 5, at: "2026-11-21T10:00:00Z", supporterNo: 2, message: "2절 가사 진짜 미쳤다" },
  { id: "s3", rapperHandle: "jay-k", workId: "w3", fan: "fan-three", amount: 3, at: "2026-11-28T10:00:00Z", supporterNo: 3 },
  { id: "s4", rapperHandle: "mina-flow", workId: "w2", fan: "fan-early", amount: 8, at: "2026-11-26T10:00:00Z", supporterNo: 1 },
  { id: "s5", rapperHandle: "jay-k", workId: "w3", fan: "fan-two", amount: 20, at: "2026-11-29T10:00:00Z", supporterNo: 2, message: "막차 듣고 집 가는 중. 이건 뜬다" },
];

export const findRapper = (handle: string) => SAMPLE_RAPPERS.find((r) => r.handle === handle);
