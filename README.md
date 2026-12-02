# Cosign

무명 래퍼와 그를 먼저 알아본 팬을 잇는 플랫폼. 래퍼는 첫 팬부터 바로 응원을 받고, 팬은 "몇 번째로 알아봤는지"가 적힌 양도 불가 배지 **코시그니처(Cosignature)** 를 받는다. 개인 POC 이며, 기획은 [docs/product.md](docs/product.md)에 있다.

작업 규칙은 [AGENTS.md](AGENTS.md)가 원본이다.

## 실행

Node 24 이상(`.nvmrc`).

```sh
npm ci --engine-strict
npm run dev        # http://localhost:3000
```

검증: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`. 커밋 전 게이트는 `sh scripts/check.sh fast`.

## 지금 되는 것 (1단계: 뼈대)

| 경로 | 내용 |
|---|---|
| `/` | 래퍼 둘러보기. 서포터 수 순 |
| `/r/[handle]` | 래퍼 페이지. 영상(유튜브 임베드), 응원 → 코시그니처 발급, 먼저 알아본 사람들, 원장 기록과 검증 |
| `/join` | 래퍼 등록. 등록 시각이 원장에 기록됨 |
| `/me` | 내 코시그니처, 발굴 점수 |
| `/showcase` | 월간 쇼케이스 안내(아직 열리지 않음) |

데이터는 서버 없이 **이 브라우저(localStorage)** 에만 있다. 응원·등록 기록은 로컬 해시 체인(`src/lib/ledger/hash-chain.ts`)에 이어 붙고, "검증하기"가 처음부터 다시 계산해 중간이 바뀌었는지 확인한다. 블록체인이 아니라 그 동작을 흉내 낸 것이다. 돈은 오가지 않는다.

## 구조

```
docs/product.md              기획 메모(왜·용어·보상 설계·법적 경계·단계)
src/lib/domain/              래퍼·응원·코시그니처 타입과 순수 계산(서포터 번호, 발굴 점수), 유튜브 링크 파싱, 등록 입력 검사
src/lib/ledger/hash-chain.ts 로컬 해시 체인(추가·검증)
src/store/ledger-store.ts    브라우저 저장(zustand persist). 2단계에서 테스트넷으로 바뀌는 자리
src/components/ui/           shadcn/ui 컴포넌트(Radix 기반, 저장소에 복사됨)
src/components/              화면 조각
src/app/                     페이지. globals.css 가 디자인 토큰의 SSoT(다크 기본)
```

## 스택

Next.js 16(App Router) + React 19 + TypeScript, Tailwind CSS v4 + shadcn/ui, lucide, Zustand, Vitest. 글꼴은 Pretendard(본문)와 Geist Mono(해시·숫자). 결정 이유는 `devdocs/decisions/`.

## 다음 단계

1. 테스트넷: 지갑 연결, 응원을 테스트넷 토큰으로, 코시그니처를 양도 불가 토큰으로. 로컬 체인(Anvil)에서 먼저.
2. 쇼케이스: 월간 콘테스트, 무료 투표, 발굴 점수.
3. 서버 저장과 계정.
4. 론칭 판단: PG 결제 + 체인 기록, 법률 상담([docs/product.md](docs/product.md) "보상 설계").
