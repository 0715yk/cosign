"use client";

import { RapperGrid } from "@/components/rapper-grid";
import { WorkCard } from "@/components/work-card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FEED_SORTS, feedOf } from "@/lib/domain/feed";
import { useLedgerStore } from "@/store/ledger-store";

const HINT = {
  latest: "방금 올라온 곡부터.",
  popular: "응원을 많이 받은 곡부터.",
  discover: "아직 아무도 응원하지 않은 곡부터. 지금 응원하면 앞 번호를 받을 가능성이 높아요.",
} as const;

/** 첫 화면: 곡 피드(최신·응원 많은·발굴) + 래퍼 탭. */
export function HomeFeed() {
  const { hydrated, rappers, supports } = useLedgerStore();
  if (!hydrated) return <p className="text-sm text-muted-foreground">불러오는 중…</p>;
  return (
    <Tabs defaultValue="latest" className="gap-4">
      <TabsList>
        {FEED_SORTS.map((s) => (
          <TabsTrigger key={s.key} value={s.key}>
            {s.label}
          </TabsTrigger>
        ))}
        <TabsTrigger value="rappers">래퍼</TabsTrigger>
      </TabsList>
      {FEED_SORTS.map((s) => {
        const items = feedOf(rappers, supports, s.key);
        return (
          <TabsContent key={s.key} value={s.key} className="space-y-3">
            <p className="text-sm text-muted-foreground">{HINT[s.key]}</p>
            {items.length === 0 ? (
              <p className="text-sm text-muted-foreground">아직 올라온 곡이 없습니다.</p>
            ) : (
              <ul className="grid gap-x-4 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((item) => (
                  <li key={`${item.rapper.handle}/${item.work.id}`}>
                    <WorkCard item={item} />
                  </li>
                ))}
              </ul>
            )}
          </TabsContent>
        );
      })}
      <TabsContent value="rappers" className="space-y-3">
        <p className="text-sm text-muted-foreground">서포터가 많은 래퍼부터.</p>
        <RapperGrid />
      </TabsContent>
    </Tabs>
  );
}
