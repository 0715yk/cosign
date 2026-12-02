---
name: token-guard
description: "색·간격·라운드·타이포·아이콘·폰트를 src/app/globals.css 의 shadcn 토큰과 Tailwind 의미 클래스로만 쓰게 하는 문지기. className 이나 CSS 에 hex·px 를 적으려 할 때, 다크/라이트 테마를 맞출 때, 아이콘·폰트를 고를 때 사용."
---

# Token Guard

디자인 토큰의 SSoT 는 **`src/app/globals.css`** 하나다. shadcn CSS 변수(`--background`, `--foreground`, `--primary`, `--muted`, `--border`, `--radius` …)를 `:root`(라이트)와 `.dark` 에 정의하고 Tailwind v4 의 `@theme inline` 으로 클래스에 묶는다. 컴포넌트는 **의미 클래스**만 쓴다.

> 토큰 이름을 여기에 복사하지 않는다. 정확한 목록은 그 파일을 열어 본다. 아직 없으면(2026-12-02 스캐폴드 진행 중) `npx shadcn@latest init` 이 만드는 파일이 원본이다.

## 1. 색

- 쓴다: `bg-background text-foreground`, `bg-card text-card-foreground`, `bg-primary text-primary-foreground`, `bg-secondary`, `bg-muted text-muted-foreground`, `bg-accent`, `bg-destructive`, `border-border`, `border-input`, `ring-ring`, `bg-popover`.
- 쓰지 않는다: `bg-zinc-800`, `text-gray-500`, `#1a1a1a`, `rgb(...)`, `dark:bg-...` 분기, 인라인 `style={{ color }}`. 팔레트 클래스는 한 테마만 맞추고 다른 테마를 깨뜨린다.
- 필요한 의미가 없으면(예: 코시그니처 배지 색) 컴포넌트에 값을 적지 말고 `globals.css` 에 토큰 쌍(`--badge`, `--badge-foreground`)을 **라이트·다크 둘 다** 더하고 `@theme inline` 에 등록한 뒤 쓴다.
- 예외: 브랜드 고정 그라데이션(랜딩 히어로) 한 곳. 그 자리에 왜 고정인지 주석을 단다.
- **다크가 기본**이다(`<html class="dark">`). 라이트도 깨지지 않아야 한다. 두 테마 모두 본문 대비 4.5:1 이상(`design-qa`).

## 2. 간격·크기·라운드

- Tailwind 스케일만: `p-2 gap-3 mt-6 h-10 w-full max-w-md`. 임의값 `p-[13px]`·`w-[347px]` 는 쓰지 않는다. 꼭 필요하면 왜인지 주석을 달고 `design-qa` 에서 다시 본다.
- 라운드는 `rounded-sm/md/lg/xl`(`--radius` 에서 파생). `rounded-[6px]` 금지.
- 8px 리듬: 아이콘↔글자 `gap-1`·`gap-2`, 라벨↔입력 `gap-2`, 필드 사이 `gap-4`·`gap-6`, 섹션 사이 `gap-8`·`gap-10`, 페이지 좌우 `px-4`(모바일)·`px-6`(그 이상).
- 컴포넌트 높이는 shadcn 의 `size`(`sm`·`default`·`lg`)로. 같은 줄에는 같은 size 만 섞는다.

## 3. 타이포

- 글꼴: 본문 **Pretendard**(`pretendard` 패키지, `globals.css` 가 동적 서브셋 CSS 를 `@import`), 코드·숫자·해시 **Geist Mono**(`geist/font/mono`, `src/app/layout.tsx` 가 `<html>` 에 변수 클래스를 단다). 둘은 `@theme inline` 의 `--font-sans`·`--font-mono` 로 `font-sans`·`font-mono` 클래스에 묶인다. 다른 웹폰트를 추가하지 않는다.
- 체인 주소·트랜잭션 해시·배지 번호("7번째")는 `font-mono tabular-nums`.
- 크기 단계는 Tailwind 것만: 페이지 제목 `text-2xl font-semibold`, 섹션 `text-lg font-semibold`, 카드 제목 `text-base font-medium`, 본문 `text-sm`, 보조 `text-xs text-muted-foreground`. 한 화면에 `h1` 하나, 수준을 건너뛰지 않는다.
- 한국어 줄바꿈: 제목·버튼은 `break-keep`, 긴 설명은 `leading-relaxed`.

## 4. 아이콘

- **lucide-react 만**: `import { Heart, Play } from "lucide-react"`. `react-icons`·직접 그린 SVG·이모지 아이콘은 쓰지 않는다. 브랜드 로고(유튜브 등)만 `public/` 의 SVG 한 장으로.
- 크기 `size-4`(글자 옆)·`size-5`(버튼 안)·`size-6`(단독). 색은 `currentColor`(글자 클래스를 따라간다).
- 장식 아이콘은 `aria-hidden`, 아이콘만 있는 버튼은 `aria-label` 또는 `sr-only` 글자(`web-accessibility`).

## 5. 확인 방법 (reviewer 도 같은 명령으로 본다)

```sh
git diff --cached -- 'src/**/*.tsx' 'src/**/*.css' ':!src/app/globals.css' \
  | grep -nE '^\+.*(#[0-9a-fA-F]{3,8}\b|\[[0-9.]+(px|rem)\]|\b(bg|text|border|ring)-(zinc|gray|slate|neutral|stone|red|blue|green|yellow)-[0-9])'
```

일치가 나오면 토큰으로 바꾼다. `src/app/globals.css` 는 hex·px 를 적는 유일한 자리다.
