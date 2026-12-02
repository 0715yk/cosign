// 브라우저 저장본과 코드의 예시 데이터를 합친다(순수).
// 예시 래퍼는 항상 코드의 최신 값을 쓰고, 저장본에서는 사용자가 직접 등록한 래퍼만 이어 붙인다.
// 2026-12-02: 저장본이 예시를 통째로 덮어써서 sample-data.ts 를 고쳐도 한 번 열어 본 브라우저에는 반영되지 않았다
// (worklog/2026-12-02-sample-data-stuck-in-storage.md).
import type { Rapper } from "./types";

export function mergeRappers(samples: readonly Rapper[], saved: readonly Rapper[] | undefined): Rapper[] {
  const sampleHandles = new Set(samples.map((r) => r.handle));
  return [...samples, ...(saved ?? []).filter((r) => !sampleHandles.has(r.handle))];
}
