---
name: ui-guard
description: "UI 요소를 고를 때 src/components/ui 의 shadcn 컴포넌트 → npx shadcn add → Radix 프리미티브 직접 래핑 → 직접 구현 순서를 지키게 하는 문지기. 네이티브 select·dialog 대신 무엇을 쓸지, Select 의 빈 값·테마 규격도 여기서 정한다. 화면·컴포넌트를 새로 만들거나 바꾸기 전에, 'UI', '컴포넌트', '버튼', '모달', '셀렉트', 'shadcn' 이 언급되면 사용."
---

# UI Guard

이 저장소의 UI 는 **shadcn/ui** 다. Radix 프리미티브를 `src/components/ui/` 에 복사해 두고 고쳐 쓰는 방식이고, 설정은 `components.json`(style `new-york`, base `zinc`, 아이콘 `lucide`). 다른 UI 킷은 넣지 않는다.

## 1. 고르는 순서

1. **이미 있는 것** — `src/components/ui/*` 를 먼저 본다(`ls src/components/ui`). 있으면 그대로 쓴다. 변형은 `variant`·`size`·`className` 으로 풀고, 그래도 안 되면 그 파일을 고친다(복사본이라 고쳐도 된다. 왜 고쳤는지 주석).
2. **shadcn 에 있는 것** — `npx shadcn@latest add <name>` 으로 추가한다(목록: <https://ui.shadcn.com/docs/components>). `src/components/ui/<name>.tsx` 와 `package.json`(Radix 의존성)이 바뀌므로 `code` 검수 대상이다.
3. **Radix 에만 있는 것** — `@radix-ui/react-<name>` 을 추가하고 `src/components/ui/<name>.tsx` 에 shadcn 과 같은 모양(`cn()`, `data-slot`, 의미 클래스)으로 얇게 감싼다. 만들면 `devdocs/shared-modules.md` 에 등록.
4. **직접 구현** — 1~3 으로 안 될 때만. HTML + Tailwind. 포커스·키보드·ARIA 는 `web-accessibility` 대로 전부 직접 챙긴다.

고를 때 어느 단계인지와 왜인지 적는다. 1·2 를 건너뛰었으면 무엇이 없었는지 적는다.

금지: MUI·Chakra·Ant Design·Mantine·Base UI·Headless UI·react-icons 등 다른 UI/아이콘 킷을 추가하지 않는다.
기계 강제(ESLint `no-restricted-imports`)는 아직 없다. 같은 실수가 반복되면 그 규칙을 추가한다(`AGENTS.md` §8).

## 2. 네이티브 컨트롤 대신

shadcn/Radix 에 짝이 있는 네이티브 컨트롤은 쓰지 않는다. 짝이 없는 기본 요소(`button`, `a`, `input[type=text]`, `textarea`, `label`)는 shadcn 의 `Button`·`Input`·`Textarea`·`Label` 로 감싸 쓴다(네이티브 요소를 그대로 렌더하므로 접근성은 유지된다).

| 네이티브 / 흉내 | 대신 | shadcn 이름 |
|---|---|---|
| `<select>` (폼 값 선택) | Radix Select | `select` |
| 정렬·더보기 같은 액션 메뉴 | DropdownMenu (`role=menu`) | `dropdown-menu` |
| `<dialog>`, `window.confirm` | Dialog / AlertDialog(파괴적 확인) | `dialog` · `alert-dialog` |
| `<input type="checkbox">` | Checkbox / Switch | `checkbox` · `switch` |
| `<input type="radio">` | RadioGroup | `radio-group` |
| `<input type="range">` | Slider | `slider` |
| `<details>/<summary>` | Accordion / Collapsible | `accordion` · `collapsible` |
| `title=` 툴팁 | Tooltip | `tooltip` |
| 직접 만든 드롭다운 `div` | Popover | `popover` |
| 탭을 흉내 낸 버튼 묶음 | Tabs | `tabs` |

2026-12-02 기준 `src/components/ui/` 에 있는 것: `avatar` `badge` `button` `card` `dialog` `input` `label` `select` `separator` `tabs` `textarea`. 표의 나머지는 처음 필요할 때 2단계로 추가한다. 목록은 `ls src/components/ui` 가 원본이다.

## 3. Select 규격

- 네이티브 `<select>` 금지. `@/components/ui/select` 의 `Select`·`SelectTrigger`·`SelectValue`·`SelectContent`·`SelectItem` 을 쓴다.
- **빈 값**: Radix Select 는 `value=""` 를 받지 않는다(placeholder 와 충돌한다). "선택 안 함" 이 필요하면 센티넬 상수를 쓰고 저장하는 쪽에서 되돌린다. 상수와 변환은 `src/lib/` 한 곳에만 둔다.

  ```tsx
  export const SELECT_NONE = "__none__";
  <Select value={value ?? SELECT_NONE} onValueChange={(v) => onChange(v === SELECT_NONE ? null : v)}>
  ```

- **다크·라이트 둘 다**: `bg-zinc-800`·`text-gray-900` 같은 팔레트 클래스로 테마를 분기하지 않는다. shadcn 기본 `select.tsx` 가 쓰는 의미 클래스(`bg-popover text-popover-foreground border-input`)가 두 테마를 자동으로 맞춘다(`token-guard`). 그 클래스를 지우지 않는다.
- 트리거 안의 글자가 테두리에 붙지 않게 한다(기본 `px-3` 유지). 화살표 아이콘과 오른쪽 테두리 사이 여백을 지우지 않는다.
- 항목에는 항상 글자가 있다. 목록이 비면 "항목 없음" 안내를 넣고, 불러오는 중이면 로딩 상태를 보인다. 빈 `SelectItem` 을 렌더하지 않는다.
- 좁은 자리(툴바·테이블 안)는 `size="sm"`. 목록은 트리거 왼쪽에 맞춘다(`align="start"`).
- 폼 셀렉트에 DropdownMenu 를 쓰지 않는다. `role=menu` 는 명령 메뉴용이라 listbox 접근성·폼 값 바인딩에 맞지 않는다.

## 4. 함께 읽을 것

- 색·간격·글꼴·아이콘: `token-guard`
- 마무리 점검: `design-qa`
- 폼: `form-guide`
- 키보드·포커스·라벨: `web-accessibility`, 검수는 `review-loop/criteria/accessibility.md`
