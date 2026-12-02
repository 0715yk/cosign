# 0002. 스택: Next.js 16 + React 19 + Tailwind v4 + shadcn/ui, 다크 기본, i18n·DB 없음

- 상태: 수락
- 날짜: 2026-12-02

## 배경

Cosign 은 개인 GitHub 의 토이 프로젝트다. 회사 디자인 시스템(react-ui-v3)은 사설 레지스트리와 라이선스에 묶여 있어 쓸 수 없고, 쓰고 싶지도 않다(공개 저장소).
화면을 빨리 만들되 접근성(키보드·포커스·ARIA)을 처음부터 지키고, 다크 테마를 기본으로 하며, 나중에 혼자서도 고칠 수 있는 구조가 필요하다.

## 결정

1. 저장소 루트에 **Next.js 16 App Router + React 19 + TypeScript** 앱을 둔다. 단위 테스트는 Vitest(`src/**/*.test.ts(x)`), 린트는 ESLint(jsx-a11y 를 error 로). 브라우저 끝단 테스트(Playwright, `e2e/`)는 나중에.
2. 스타일은 **Tailwind CSS v4**, 컴포넌트는 **shadcn/ui**. shadcn 은 라이브러리가 아니라 Radix 프리미티브를 `src/components/ui/` 에 복사해 두는 방식이라 의존성이 Radix 와 Tailwind 뿐이고, 복사본을 직접 고칠 수 있다. 설정은 `components.json`(style `new-york`, base `zinc`, CSS 변수 사용).
   - 고른 이유: MIT, Radix 가 접근성(포커스 트랩·roving tabindex·ARIA)을 기본으로 챙긴다, 공개 저장소에 올려도 되는 자산이다, 디자인 토큰이 CSS 변수라 테마를 한 파일에서 바꿀 수 있다.
3. 디자인 토큰의 SSoT 는 `src/app/globals.css` 다. shadcn CSS 변수(`--background`·`--primary`·`--radius` …)를 라이트(`:root`)와 다크(`.dark`)에 두고 `@theme inline` 으로 Tailwind 클래스에 묶는다. 컴포넌트는 의미 클래스만 쓴다(`token-guard`).
4. **다크 테마가 기본**이다(`<html class="dark">`). 라이트도 유지한다(두 테마 모두 대비 기준을 지킨다).
5. 아이콘은 lucide-react 만. 글꼴은 Pretendard(본문)와 Geist Mono(숫자·해시).
6. 클라이언트 상태는 **Zustand**. 서버 상태 라이브러리(React Query 등)는 아직 넣지 않는다. 필요해지면 새 ADR.
7. 배치: 페이지 `src/app/**`, UI `src/components/**`(shadcn 복사본은 `src/components/ui/`), 순수 로직·어댑터 `src/lib/**`, 테스트는 대상 옆, 컨트랙트는 앞으로 `contracts/`.
8. **i18n 은 쓰지 않는다.** 화면 글은 한국어로 직접 쓴다.
9. **DB 는 두지 않는다.** 토이 단계 데이터는 코드 안의 표본·파일·테스트넷 기록으로 다룬다. 저장이 필요해지면 새 ADR.
10. Node 는 `.nvmrc` 의 24, `package.json` 의 `engines.node` 는 `>=24`. 설치는 `npm ci --engine-strict`.

## 버린 대안

- 회사 디자인 시스템(react-ui-v3) — 사설 레지스트리·라이선스 문제로 공개 개인 저장소에 쓸 수 없다.
- MUI·Chakra·Mantine — 런타임 의존성이 크고 테마 체계가 자체적이라 Tailwind 토큰과 이중이 된다. 복사본을 고치는 자유도도 낮다.
- SCSS Modules(앞 저장소 방식) — 토큰·테마를 CSS 변수 + Tailwind 로 통일하는 쪽이 shadcn 과 맞고 파일 수가 적다.
- 라이트 기본 — 음악·공연 서비스의 톤에 다크가 맞고, 대비 점검을 다크부터 하는 편이 실수를 빨리 잡는다.
- next-intl — 사용자가 한국어뿐이라 키 관리 비용만 든다.

## 결과

- UI 작업 전에 UI 스킬(`AGENTS.md` §7)을 읽는다. 컴포넌트 선택 순서와 토큰 규칙은 그 스킬이 원본이다.
- `npx shadcn@latest add <name>` 으로 컴포넌트를 더하면 `src/components/ui/` 와 `package.json` 이 바뀌므로 `code` 검수 대상이다.
- 다국어·영속 저장·서버 상태 라이브러리가 필요해지면 이 ADR 을 대체하는 새 ADR 을 쓴다.
