# 공통 모듈 등록부

새 로직을 짜기 전에 여기서 먼저 찾는다. 있으면 호출하고, 없으면 만든 뒤 한 줄 등록한다.
표는 짧게 유지한다. 상세는 코드의 주석에 둔다.

| 모듈 | 위치 | 책임 | 쓰는 곳 |
|---|---|---|---|
| 디자인 토큰 | `src/app/globals.css` | shadcn CSS 변수(`--background`·`--primary`·`--radius` …)의 라이트·다크 값과 `@theme inline` 매핑 | 모든 컴포넌트의 Tailwind 의미 클래스(`token-guard` 스킬) |
| shadcn 컴포넌트 | `src/components/ui/*.tsx` | Radix 프리미티브 복사본(`npx shadcn@latest add` 로 추가). 목록은 `ls src/components/ui` | 모든 화면(`ui-guard` 스킬) |
| 클래스 합치기 | `src/lib/utils.ts` (`cn`) | `clsx` + `tailwind-merge`. shadcn 이 만든다 | shadcn 컴포넌트, 조건부 클래스가 있는 컴포넌트 |
| 도메인 타입 | `src/lib/domain/types.ts` | `Rapper`·`Work`·`Support`·`Cosignature` | 모든 도메인 로직·화면 |
| 코시그니처 계산 | `src/lib/domain/cosignature.ts` | 응원 수·다음 번호(`nextSupporterNo`)·합계, 팬의 배지 목록(`cosignaturesOf`), 라벨("○○의 N번째 코시그니처", `cosignatureLabel`), 발굴 점수(`discoveryScore`), 먼저 알아본 사람들(`firstSupporters`), 곡 합계(`workTotal`), 응원 금액 후보(`SUPPORT_AMOUNTS`) | 래퍼·게시물·사람 페이지, 응원 다이얼로그 |
| 후원 순위 | `src/lib/domain/ranking.ts` | 누적 금액 순위(`rankSupporters`, 래퍼·곡·달 범위), 내 순위(`rankOf`), 끝난 달 탑 서포터(`topSupporterMonths`), `monthLabel`·`currentMonthOf` | 래퍼·게시물·사람 페이지 |
| 사람 페이지 | `src/lib/domain/profile.ts` | 팬 한 명의 래퍼별 번호·금액·순위·발굴 점수·탑 서포터 달(`fanProfile`), 팬 ID 형식(`isFanId`) | `/u/[fan]`, `/me` |
| 댓글 | `src/lib/domain/comment.ts` | 유료 댓글 검사(`validateComment`, 1토큰 이상·200자), 곡 댓글 목록(`commentsOf`) | 게시물 페이지 댓글 |
| 무료 반응 | `src/lib/domain/reaction.ts` | 정해 둔 문구(`REACTIONS`), 켜고 끄기(`toggleReaction`), 곡별 개수·내 선택(`reactionSummary`) | 게시물 페이지 반응 버튼 |
| 가입 입력 검사 | `src/lib/domain/join.ts` | `validateJoin`(활동 정보만: 길이 상한 `NAME_MAX`·`TAGLINE_MAX`, 장르 `GENRE_MAX_COUNT`·`GENRE_MAX_LENGTH`, 주소 형식·예약어·중복. 영상 링크는 `validateWork` 쪽), 장르 파싱(`parseGenres`), 카드용 앞 N개(`visibleGenres`) | 업로드 폼의 활동 정보(`validateUpload` 가 부른다), 카드 장르 |
| 유튜브 링크 | `src/lib/domain/youtube.ts` | 링크에서 id 추출(`parseYoutubeId`), 임베드·썸네일 주소 | 작업물 등록·재생 |
| 곡 피드 | `src/lib/domain/feed.ts` | 첫 화면 곡 목록(`feedOf`): 최신·응원 많은·발굴(응원 적은 곡부터), 내린 곡 제외. 합계·댓글 수는 `workTotal`·`commentsOf` 를 쓴다 | 첫 화면(`HomeFeed`) |
| 둘러보기 정렬 | `src/lib/domain/browse.ts` | 서포터 수 내림차순 → 등록 최신순(`sortForBrowse`) | 첫 화면 래퍼 탭(`RapperGrid`) |
| 원장 기록 | `src/lib/ledger/records.ts` | 기록 종류(`KIND`)와 모양, 예시 데이터를 시간순 기록으로(`sampleRecords`), 옛 저장본에서 내 기록만 골라내기(`myRecordsFromChain`), 기록으로 체인 만들기(`buildChain`), 래퍼·곡 관련 기록 판별(`concernsRapper`·`concernsWork`) | 스토어, 원장 패널 |
| 저장본 합치기 | `src/lib/domain/merge-saved.ts` | 브라우저 저장본과 예시 합치기(`mergeRappers`·`mergeSupports`): 예시는 코드 값(내린 곡 표시는 저장본), 저장본은 직접 만든 것만 | `src/store/ledger-store.ts` 의 persist `merge` |
| 옛 응원 곡 채우기 | `src/lib/domain/legacy-work.ts` | 곡 단위 이전 응원에 곡 추측(`guessWorkId`·`fillLegacyWork`): 응원 시각 이전 가장 최근 곡, 없으면 곡이 하나일 때만 | 스토어 persist `merge`(응원 목록·내 기록) |
| 게시물 올리기 검사 | `src/lib/domain/post-work.ts` | 새 곡 입력 검사(`validateWork`: 제목 60자, 유튜브 링크, 같은 래퍼의 중복 영상 금지) | `validateUpload` |
| 업로드 검사 | `src/lib/domain/upload.ts` | 곡 + (처음이면) 활동 정보를 한 번에 검사(`validateUpload`), 처음 고를 프로필(`initialUploadTarget`) | 업로드 폼(`UploadForm`, `form-guide` 의 실제 예) |
| 표본 데이터 | `src/lib/domain/sample-data.ts` | DB 가 없는 동안의 래퍼·응원 표본(`SAMPLE_RAPPERS`·`SAMPLE_SUPPORTS`, `findRapper`) | 목록·프로필 화면 |
| 해시 체인 장부 | `src/lib/ledger/hash-chain.ts` | 로컬 해시 체인(`LedgerEntry`, 정규화 `canonical`, 검증 `Verification`, `shortHash`). 테스트넷 기록 전 단계의 "기록 불변·순서" 시뮬레이션 | 장부 패널, `src/store/ledger-store.ts` |
| 장부 스토어 | `src/store/ledger-store.ts` (`useLedgerStore`) | 응원·댓글·등록·곡 내리기를 내 기록(`mine`)과 원장에 쌓고, 열 때 `예시 + mine` 으로 원장을 다시 쌓는 Zustand 스토어. 무료 반응(`react`)은 원장 밖 | 모든 화면 |
| 사람 링크 | `src/components/fan-link.tsx` (`FanLink`) | 팬 ID 를 사람 페이지 링크로, 나면 "나" 표시 | 서포터 목록·댓글·원장 |
| 영상 재생 | `src/components/youtube-player.tsx` (`YoutubePlayer`) | 썸네일 → 누르면 iframe. 목록에는 iframe 을 쓰지 않는다(ADR 0004) | 게시물 페이지 |
| 세팅 점검 | `scripts/doctor.sh` | 훅·Node·의존성·origin·GitHub 로그인이 갖춰졌는지 ✓/✗ 로 알림(고치지 않음) | `setup` 스킬 |

<!-- src/lib/ 의 순수 로직(검증·계산·포맷)과 src/components/ui/ 의 직접 만든 래퍼를 만들면 여기에 한 줄 등록한다. -->

## 의도적으로 두 벌인 코드

합치지 않기로 한 쌍. 한쪽을 고치면 다른 쪽도 같은 커밋에서 고친다. (이유는 `devdocs/coding-principles.md` §1)

| 역할 | 위치 A | 위치 B | 따로인 이유 |
|---|---|---|---|
