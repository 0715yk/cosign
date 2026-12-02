"use client";

import { useId, useState, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { GENRE_MAX_COUNT, GENRE_MAX_LENGTH, NAME_MAX, TAGLINE_MAX, parseGenres } from "@/lib/domain/join";
import { WORK_TITLE_MAX } from "@/lib/domain/post-work";
import { initialUploadTarget, validateUpload, type ProfileDraft, type UploadErrors } from "@/lib/domain/upload";
import { parseYoutubeId } from "@/lib/domain/youtube";
import { useLedgerStore } from "@/store/ledger-store";

/** Radix Select 는 빈 값을 못 쓰므로 "새 활동명" 은 이 값으로 고른다(ui-guard). */
const NEW_PROFILE = "__new__";
const EMPTY_PROFILE: ProfileDraft = { name: "", handle: "", tagline: "", from: "", genres: "" };

type Field = keyof UploadErrors;

/** 업로드 하나로: 처음이면 곡 + 활동 정보, 프로필이 있으면 곡만(어느 이름으로 올릴지 고름). */
export function UploadForm({ requestedHandle }: { requestedHandle?: string }) {
  const id = useId();
  const router = useRouter();
  const { rappers, owned, registerRapper, postWork } = useLedgerStore();
  const myRappers = rappers.filter((r) => owned.includes(r.handle));
  const [target, setTarget] = useState(initialUploadTarget(owned, requestedHandle) ?? NEW_PROFILE);
  const [title, setTitle] = useState("");
  const [youtube, setYoutube] = useState("");
  const [profile, setProfile] = useState<ProfileDraft>(EMPTY_PROFILE);
  const [errors, setErrors] = useState<UploadErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const isNew = target === NEW_PROFILE;

  const clear = (...fields: Field[]) =>
    setErrors((prev) => {
      const next = { ...prev };
      for (const f of fields) delete next[f];
      return next;
    });
  const setP = (patch: Partial<ProfileDraft>) => {
    setProfile((prev) => ({ ...prev, ...patch }));
    clear(...(Object.keys(patch) as Field[]));
  };

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    const found = validateUpload({ title, youtube, profile: isNew ? profile : undefined }, rappers, isNew ? undefined : target);
    setErrors(found);
    const order: Field[] = ["title", "youtube", "name", "handle", "tagline", "from", "genres"];
    const firstInvalid = order.find((f) => found[f]);
    if (firstInvalid) {
      document.getElementById(`${id}-${firstInvalid}`)?.focus();
      return;
    }
    setBusy(true);
    try {
      let handle = target;
      if (isNew) {
        handle = profile.handle.trim();
        await registerRapper({
          handle,
          name: profile.name.trim(),
          tagline: profile.tagline.trim(),
          from: profile.from.trim(),
          genres: parseGenres(profile.genres),
          works: [],
        });
      }
      const work = await postWork(handle, { title: title.trim(), youtubeId: parseYoutubeId(youtube)! });
      router.push(`/r/${handle}/w/${work.id}`);
    } catch {
      // crypto.subtle 이 없는 환경(http 로 LAN 접속 등)에서 해시 계산이 실패한다.
      setFormError("기록하지 못했습니다. https 또는 localhost 로 열어 다시 시도해 주세요.");
    } finally {
      setBusy(false);
    }
  }

  const field = (name: Field, label: string, control: ReactNode, hint?: string) => (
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
  const a11y = (name: Field, hasHint = false) => ({
    id: `${id}-${name}`,
    "aria-invalid": Boolean(errors[name]),
    "aria-describedby": errors[name] ? `${id}-${name}-error` : hasHint ? `${id}-${name}-hint` : undefined,
  });

  return (
    <form onSubmit={submit} noValidate className="grid max-w-lg gap-6">
      {myRappers.length > 0 && (
        <div className="grid gap-1.5">
          <Label htmlFor={`${id}-target`}>어느 이름으로 올릴까요</Label>
          <Select
            value={target}
            onValueChange={(v) => {
              setTarget(v);
              setErrors({});
            }}
          >
            <SelectTrigger id={`${id}-target`} className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {myRappers.map((r) => (
                <SelectItem key={r.handle} value={r.handle}>
                  {r.name} (@{r.handle})
                </SelectItem>
              ))}
              <SelectItem value={NEW_PROFILE}>새 활동명으로 시작</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}

      <fieldset className="grid gap-4">
        <legend className="mb-2 text-sm font-semibold">곡</legend>
        {field("title", "곡 제목", <Input {...a11y("title")} maxLength={WORK_TITLE_MAX} value={title} onChange={(e) => { setTitle(e.target.value); clear("title"); }} />)}
        {field(
          "youtube",
          "유튜브 링크",
          <Input {...a11y("youtube", true)} inputMode="url" placeholder="https://youtu.be/…" value={youtube} onChange={(e) => { setYoutube(e.target.value); clear("youtube"); }} />,
          "영상 파일은 받지 않습니다. 유튜브에 올린 영상(쇼츠 포함) 링크를 붙여 넣으세요.",
        )}
      </fieldset>

      {isNew && (
        <fieldset className="grid gap-4">
          <legend className="mb-1 text-sm font-semibold">처음이라면, 활동 정보</legend>
          <p className="-mt-2 text-xs text-muted-foreground">한 번만 적으면 됩니다. 다음부터는 곡만 올리면 돼요.</p>
          {field("name", "활동명", <Input {...a11y("name")} maxLength={NAME_MAX} value={profile.name} onChange={(e) => setP({ name: e.target.value })} />)}
          {field(
            "handle",
            "주소",
            <div className="flex items-center gap-1">
              <span className="font-mono text-sm text-muted-foreground">cosign/r/</span>
              <Input {...a11y("handle", true)} value={profile.handle} onChange={(e) => setP({ handle: e.target.value.toLowerCase() })} />
            </div>,
            "영문 소문자·숫자·하이픈 3~24자. 나중에 바꿀 수 없습니다.",
          )}
          {field("tagline", "한 줄 소개", <Textarea {...a11y("tagline")} rows={2} maxLength={TAGLINE_MAX} value={profile.tagline} onChange={(e) => setP({ tagline: e.target.value })} />)}
          {field("from", "어디서 활동하나요", <Input {...a11y("from")} placeholder="예: 인천 · 대학생" value={profile.from} onChange={(e) => setP({ from: e.target.value })} />)}
          {field(
            "genres",
            "장르",
            <Input {...a11y("genres", true)} value={profile.genres} onChange={(e) => setP({ genres: e.target.value })} />,
            `쉼표로 구분, ${GENRE_MAX_COUNT}개까지(하나당 ${GENRE_MAX_LENGTH}자). 예: 붐뱁, 스토리텔링`,
          )}
        </fieldset>
      )}

      {formError && (
        <p role="alert" className="rounded-md border border-destructive/40 px-3 py-2 text-sm text-destructive">
          {formError}
        </p>
      )}
      <div className="flex items-center gap-3">
        <Button type="submit" disabled={busy}>
          {busy ? "올리는 중…" : "업로드"}
        </Button>
        <p className="text-xs text-muted-foreground">올린 시각이 원장에 기록됩니다.</p>
      </div>
    </form>
  );
}
