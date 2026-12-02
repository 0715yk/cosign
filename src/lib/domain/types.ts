/** 래퍼. handle 은 URL 에 쓰는 고유 이름(영문 소문자·숫자·하이픈). */
export interface Rapper {
  handle: string;
  name: string;
  /** 한 줄 소개 */
  tagline: string;
  /** 활동 지역·학교 등 자유 텍스트 */
  from: string;
  genres: string[];
  works: Work[];
  /** 등록 시각(ISO). 체인에 올라갈 기록 */
  registeredAt: string;
}

/** 작업물. 영상 파일은 받지 않고 유튜브 링크만 둔다. */
export interface Work {
  id: string;
  title: string;
  youtubeId: string;
  postedAt: string;
}

/** 응원 한 건. 체인에 올라가는 단위다. */
export interface Support {
  id: string;
  rapperHandle: string;
  /** 팬 식별자. 토이 단계는 브라우저가 만든 임의 ID, 테스트넷 단계부터 지갑 주소 */
  fan: string;
  /** 응원 금액(토이: 테스트넷 토큰 단위) */
  amount: number;
  at: string;
  /** 이 래퍼의 몇 번째 서포터인가(같은 팬이 또 응원해도 번호는 처음 것) */
  supporterNo: number;
}

/** 코시그니처 — 응원하면 받는 양도 불가 배지. */
export interface Cosignature {
  rapperHandle: string;
  rapperName: string;
  fan: string;
  supporterNo: number;
  firstSupportedAt: string;
}
