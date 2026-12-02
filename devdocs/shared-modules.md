# 공통 모듈 등록부

새 로직을 짜기 전에 여기서 먼저 찾는다. 있으면 호출하고, 없으면 만든 뒤 한 줄 등록한다.
표는 짧게 유지한다. 상세는 코드의 주석에 둔다.

| 모듈 | 위치 | 책임 | 쓰는 곳 |
|---|---|---|---|
| 디자인 토큰 | `src/app/globals.css` | shadcn CSS 변수(`--background`·`--primary`·`--radius` …)의 라이트·다크 값과 `@theme inline` 매핑 | 모든 컴포넌트의 Tailwind 의미 클래스(`token-guard` 스킬) |
| shadcn 컴포넌트 | `src/components/ui/*.tsx` | Radix 프리미티브 복사본(`npx shadcn@latest add` 로 추가). 목록은 `ls src/components/ui` | 모든 화면(`ui-guard` 스킬) |
| 클래스 합치기 | `src/lib/utils.ts` (`cn`) | `clsx` + `tailwind-merge`. shadcn 이 만든다 | shadcn 컴포넌트, 조건부 클래스가 있는 컴포넌트 |
| 도메인 타입 | `src/lib/domain/types.ts` | `Rapper`·`Work`·`Support`·`Cosignature` | 모든 도메인 로직·화면 |
| 코시그니처 계산 | `src/lib/domain/cosignature.ts` | 응원 수·다음 번호(`nextSupporterNo`)·합계, 팬의 배지 목록(`cosignaturesOf`), 라벨("○○의 N번째 코시그니처", `cosignatureLabel`), 발굴 점수(`discoveryScore`) | 프로필·내 코시그니처·응원 다이얼로그 |
| 가입 입력 검사 | `src/lib/domain/join.ts` | `validateJoin`(길이 상한 `NAME_MAX`·`TAGLINE_MAX`, 장르 `GENRE_MAX_COUNT`·`GENRE_MAX_LENGTH`, 중복 핸들), 장르 파싱(`parseGenres`), 카드용 앞 N개(`visibleGenres`) | 가입 폼(`form-guide` 의 실제 예) |
| 유튜브 링크 | `src/lib/domain/youtube.ts` | 링크에서 id 추출(`parseYoutubeId`), 임베드·썸네일 주소 | 작업물 등록·재생 |
| 둘러보기 정렬 | `src/lib/domain/browse.ts` | 서포터 수 내림차순 → 등록 최신순(`sortForBrowse`) | 둘러보기 화면(`RapperGrid`) |
| 원장 기록 | `src/lib/ledger/records.ts` | 기록 종류(`KIND`)와 모양, 예시 데이터를 시간순 기록으로(`sampleRecords`), 옛 저장본 다시 쌓기 목록(`reseedRecords`), 기록으로 체인 만들기(`buildChain`), 래퍼 관련 기록 판별(`concernsRapper`) | 스토어, 원장 패널 |
| 저장본 합치기 | `src/lib/domain/merge-saved.ts` | 브라우저 저장본과 예시 래퍼 합치기(`mergeRappers`): 예시는 코드 값, 저장본은 직접 등록한 것만 | `src/store/ledger-store.ts` 의 persist `merge` |
| 표본 데이터 | `src/lib/domain/sample-data.ts` | DB 가 없는 동안의 래퍼·응원 표본(`SAMPLE_RAPPERS`·`SAMPLE_SUPPORTS`, `findRapper`) | 목록·프로필 화면 |
| 해시 체인 장부 | `src/lib/ledger/hash-chain.ts` | 로컬 해시 체인(`LedgerEntry`, 정규화 `canonical`, 검증 `Verification`, `shortHash`). 테스트넷 기록 전 단계의 "기록 불변·순서" 시뮬레이션 | 장부 패널, `src/store/ledger-store.ts` |
| 장부 스토어 | `src/store/ledger-store.ts` (`useLedgerStore`) | 응원·배지 기록을 해시 체인에 쌓는 Zustand 스토어(클라이언트 상태) | 응원 다이얼로그·장부 패널 |
| 세팅 점검 | `scripts/doctor.sh` | 훅·Node·의존성·origin·GitHub 로그인이 갖춰졌는지 ✓/✗ 로 알림(고치지 않음) | `setup` 스킬 |

<!-- src/lib/ 의 순수 로직(검증·계산·포맷)과 src/components/ui/ 의 직접 만든 래퍼를 만들면 여기에 한 줄 등록한다. -->

## 의도적으로 두 벌인 코드

합치지 않기로 한 쌍. 한쪽을 고치면 다른 쪽도 같은 커밋에서 고친다. (이유는 `devdocs/coding-principles.md` §1)

| 역할 | 위치 A | 위치 B | 따로인 이유 |
|---|---|---|---|
