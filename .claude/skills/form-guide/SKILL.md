---
name: form-guide
description: "폼 입력·검증·제출을 만들 때 쓰는 패턴. 제어 입력(controlled) + src/lib 의 순수 검증 함수 + aria-describedby 로 연결한 오류 문구. shadcn Form·zod 는 아직 없음. 폼·입력 검증·제출 처리를 만들 때 사용."
---

# Form Guide

## 지금 쓰는 방식 (2026-12-02)

- **제어 입력**: `useState`(화면 사이에 공유하면 Zustand 스토어)에 값을 두고 `value`/`onChange` 로 묶는다. 비제어 `ref` 폼은 쓰지 않는다.
- **검증은 순수 함수**: `src/lib/<영역>/validate.ts` 에 `validateX(input): FieldErrors` 를 두고 테스트를 옆에 둔다(`validate.test.ts`). 컴포넌트는 부르기만 한다(`AGENTS.md` §3 순수 코어).
- **입력 컴포넌트**: shadcn `Input`·`Textarea`·`Label`·`Select`(있음)와 `Checkbox`·`RadioGroup`(없음 — `npx shadcn@latest add` 로 추가, `ui-guard`). 네이티브 `<select>` 금지.
- **아직 없음**: shadcn `Form`(react-hook-form)·`zod`·`sonner`(토스트). 폼이 셋을 넘거나 중첩 객체 검증이 필요해지면 사용자에게 먼저 묻고 들여온다. 들여오면 이 절을 고친다. 존재하지 않는 `@/components/ui/form` 을 import 하지 않는다.

## 순수 검증 함수 모양

실제 예는 `src/lib/domain/upload.ts` 의 `validateUpload`(업로드 폼, 활동 정보는 `join.ts` 의 `validateJoin` 을 부른다)이다. 새 폼도 같은 모양으로 만든다.

```ts
// 예: src/lib/profile/validate.ts
export type ProfileDraft = { name: string; youtubeUrl: string };
export type FieldErrors<T> = Partial<Record<keyof T, string>>;

export const NAME_MAX = 20;

export function validateProfile(d: ProfileDraft): FieldErrors<ProfileDraft> {
  const errors: FieldErrors<ProfileDraft> = {};
  const name = d.name.trim();
  if (!name) errors.name = "활동명을 입력해 주세요";
  else if (name.length > NAME_MAX) errors.name = `${NAME_MAX}자 이하로 적어 주세요`;
  if (!isYoutubeUrl(d.youtubeUrl)) errors.youtubeUrl = "유튜브 링크 형식이 아니에요";
  return errors;
}
```

- 메시지는 한국어로 함수 안에 직접 쓴다(i18n 없음). 상수(길이 상한·허용 도메인)는 여기 한 곳에만.
- 현재 시각·난수가 필요하면 인자로 받는다. `fetch` 를 부르지 않는다.
- 서버 응답 오류(중복 활동명 등)도 같은 `FieldErrors` 모양으로 바꿔 넣는다. 오류 모양이 둘이 되지 않게.

## 컴포넌트 패턴

```tsx
const [draft, setDraft] = useState<ProfileDraft>({ name: "", youtubeUrl: "" });
const [errors, setErrors] = useState<FieldErrors<ProfileDraft>>({});

function onSubmit(e: React.FormEvent) {
  e.preventDefault();
  const next = validateProfile(draft);
  setErrors(next);
  if (Object.keys(next).length === 0) save(draft);
}

<form onSubmit={onSubmit} noValidate>
  <div className="grid gap-2">
    <Label htmlFor="name">활동명</Label>
    <Input id="name" value={draft.name} aria-invalid={!!errors.name}
      aria-describedby={errors.name ? "name-error" : undefined}
      onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
    {errors.name && <p id="name-error" role="alert" className="text-sm text-destructive">{errors.name}</p>}
  </div>
  <Button type="submit">저장</Button>
</form>
```

규칙:

- `noValidate` 로 브라우저 기본 풍선을 끄고 우리 문구를 보인다.
- 오류 문구에 `id` 를 주고 입력의 `aria-describedby` 로 연결한다. `aria-invalid` 도 함께. 색만으로 알리지 않는다(accessibility A5·A9·A13).
- 언제 검증하나: 기본은 **제출 때**. 긴 폼(회원가입)은 blur 때 그 필드만. 입력마다(onChange) 검증은 검색·미리보기에만.
- 제출 중에는 버튼을 `disabled` 하고 글자를 바꾼다("저장 중…"). 두 번 눌려도 한 번만 보내도록 상태로 막는다.
- 성공·실패 알림은 폼 위 `role="status"` 문구로(토스트는 아직 없음).
- Select 의 빈 값은 센티넬(`ui-guard` §3). 폼 상태에는 `null` 로 둔다.
- 지갑 키·비밀값을 폼 상태에 담지 않는다. 지갑 연결은 지갑 제공자 UI 가 한다.

## 테스트

- `validateX` 는 사다리 1·2 단계(`devdocs/testing.md`): 정상 1건, 빈 값, 상한 초과, 형식 오류를 각각 단정한다.
- 컴포넌트 테스트는 동작이 바뀐 부분만(jsdom 은 처음 필요할 때 추가, `vitest.config.mts` 주석).
