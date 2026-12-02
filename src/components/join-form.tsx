"use client";

import { useId, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { GENRE_MAX_COUNT, GENRE_MAX_LENGTH, NAME_MAX, TAGLINE_MAX, parseGenres, validateJoin, type JoinDraft, type JoinErrors } from "@/lib/domain/join";
import { parseYoutubeId } from "@/lib/domain/youtube";
import { useLedgerStore } from "@/store/ledger-store";

const EMPTY: JoinDraft = { name: "", handle: "", tagline: "", from: "", genres: "", youtube: "" };

export function JoinForm() {
  const id = useId();
  const router = useRouter();
  const { rappers, registerRapper } = useLedgerStore();
  const [draft, setDraft] = useState<JoinDraft>(EMPTY);
  const [errors, setErrors] = useState<JoinErrors>({});
  /** 특정 칸이 아니라 등록 자체가 실패했을 때의 문구. 입력칸에는 aria-invalid 를 붙이지 않는다. */
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  // 고치는 칸의 오류 문구는 바로 지운다. 다시 검사하는 건 제출 때다.
  const set = (patch: Partial<JoinDraft>) => {
    setDraft((prev) => ({ ...prev, ...patch }));
    setErrors((prev) => {
      const next = { ...prev };
      for (const key of Object.keys(patch) as (keyof JoinDraft)[]) delete next[key];
      return next;
    });
  };

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    const found = validateJoin(draft, rappers.map((r) => r.handle));
    setErrors(found);
    const firstInvalid = (Object.keys(found) as (keyof JoinDraft)[])[0];
    if (firstInvalid) {
      document.getElementById(`${id}-${firstInvalid}`)?.focus();
      return;
    }
    setBusy(true);
    try {
      const youtubeId = parseYoutubeId(draft.youtube);
      const now = new Date().toISOString();
      await registerRapper({
        handle: draft.handle.trim(),
        name: draft.name.trim(),
        tagline: draft.tagline.trim(),
        from: draft.from.trim(),
        genres: parseGenres(draft.genres),
        works: youtubeId ? [{ id: `w-${Date.now()}`, title: "첫 영상", youtubeId, postedAt: now }] : [],
      });
      router.push(`/r/${draft.handle.trim()}`);
    } catch {
      // crypto.subtle 이 없는 환경(http 로 LAN 접속 등)에서 해시 계산이 실패한다.
      setFormError("등록을 기록하지 못했습니다. https 또는 localhost 로 열어 다시 시도해 주세요.");
    } finally {
      setBusy(false);
    }
  }

  const field = (name: keyof JoinDraft, label: string, control: React.ReactNode, hint?: string) => (
    <div className="grid gap-1.5">
      <Label htmlFor={`${id}-${name}`}>{label}</Label>
      {control}
      {hint && !errors[name] && (
        <p id={`${id}-${name}-hint`} className="text-xs text-muted-foreground">
          {hint}
        </p>
      )}
      {errors[name] && (
        <p id={`${id}-${name}-error`} className="text-xs text-destructive">
          {errors[name]}
        </p>
      )}
    </div>
  );
  const a11y = (name: keyof JoinDraft, hasHint = false) => ({
    id: `${id}-${name}`,
    "aria-invalid": Boolean(errors[name]),
    "aria-describedby": errors[name] ? `${id}-${name}-error` : hasHint ? `${id}-${name}-hint` : undefined,
  });

  return (
    <form onSubmit={submit} noValidate className="grid max-w-lg gap-5">
      {field("name", "활동명", <Input {...a11y("name")} maxLength={NAME_MAX} value={draft.name} onChange={(e) => set({ name: e.target.value })} />)}
      {field(
        "handle",
        "주소",
        <div className="flex items-center gap-1">
          <span className="font-mono text-sm text-muted-foreground">cosign/r/</span>
          <Input {...a11y("handle", true)} value={draft.handle} onChange={(e) => set({ handle: e.target.value.toLowerCase() })} />
        </div>,
        "영문 소문자·숫자·하이픈 3~24자. 나중에 바꿀 수 없습니다.",
      )}
      {field("tagline", "한 줄 소개", <Textarea {...a11y("tagline")} rows={2} maxLength={TAGLINE_MAX} value={draft.tagline} onChange={(e) => set({ tagline: e.target.value })} />)}
      {field("from", "어디서 활동하나요", <Input {...a11y("from")} placeholder="예: 인천 · 대학생" value={draft.from} onChange={(e) => set({ from: e.target.value })} />)}
      {field("genres", "장르", <Input {...a11y("genres", true)} value={draft.genres} onChange={(e) => set({ genres: e.target.value })} />, `쉼표로 구분, ${GENRE_MAX_COUNT}개까지(하나당 ${GENRE_MAX_LENGTH}자). 예: 붐뱁, 스토리텔링`)}
      {field(
        "youtube",
        "첫 영상 (유튜브 링크)",
        <Input {...a11y("youtube", true)} inputMode="url" value={draft.youtube} onChange={(e) => set({ youtube: e.target.value })} />,
        "영상 파일은 받지 않습니다. 유튜브에 올린 링크를 붙여 넣으세요. 비워 둬도 됩니다.",
      )}
      {formError && (
        <p role="alert" className="rounded-md border border-destructive/40 px-3 py-2 text-sm text-destructive">
          {formError}
        </p>
      )}
      <div className="flex items-center gap-3">
        <Button type="submit" disabled={busy}>
          {busy ? "등록하는 중…" : "등록하고 내 페이지 만들기"}
        </Button>
        <p className="text-xs text-muted-foreground">등록 시각이 원장에 기록됩니다.</p>
      </div>
    </form>
  );
}
