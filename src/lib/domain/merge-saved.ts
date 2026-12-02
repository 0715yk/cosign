// 브라우저 저장본과 코드의 예시 데이터를 합친다(순수).
// 예시 래퍼는 항상 코드의 최신 값을 쓰고, 저장본에서는 사용자가 직접 등록한 래퍼만 이어 붙인다.
// 2026-12-02: 저장본이 예시를 통째로 덮어써서 sample-data.ts 를 고쳐도 한 번 열어 본 브라우저에는 반영되지 않았다
// (worklog/2026-12-02-sample-data-stuck-in-storage.md).
import type { Rapper, Support } from "./types";

/** 응원도 같은 방식: 예시 응원은 코드 값(id 로 구분), 저장본에서는 이 브라우저에서 한 응원만. */
export function mergeSupports(samples: readonly Support[], saved: readonly Support[] | undefined): Support[] {
  const sampleIds = new Set(samples.map((s) => s.id));
  return [...samples, ...(saved ?? []).filter((s) => !sampleIds.has(s.id))];
}

/** 예시 래퍼는 코드의 최신 값을 쓰되, 이 브라우저에서 내린 예시 곡의 hiddenAt 은 저장본에서 가져온다. */
export function mergeRappers(samples: readonly Rapper[], saved: readonly Rapper[] | undefined): Rapper[] {
  const sampleHandles = new Set(samples.map((r) => r.handle));
  const savedByHandle = new Map((saved ?? []).map((r) => [r.handle, r]));
  const withHidden = samples.map((r) => {
    const hidden = new Map(
      (savedByHandle.get(r.handle)?.works ?? []).filter((w) => w.hiddenAt).map((w) => [w.id, w.hiddenAt]),
    );
    return hidden.size ? { ...r, works: r.works.map((w) => (hidden.has(w.id) ? { ...w, hiddenAt: hidden.get(w.id) } : w)) } : r;
  });
  return [...withHidden, ...(saved ?? []).filter((r) => !sampleHandles.has(r.handle))];
}
