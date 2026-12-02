import type { Metadata } from "next";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = { title: "쇼케이스" };

const STEPS = [
  ["1일", "영상 올리기", "래퍼가 이번 달 영상을 올립니다. 참가비는 없습니다."],
  ["1주차", "무료 투표", "팬마다 같은 수의 투표권을 무료로 받습니다. 응원 금액은 표에 영향을 주지 않습니다. 상위 N명이 결승에 올라갑니다."],
  ["2주차", "결승", "결승 진출자가 한 곡을 더 올리고, 다시 무료 투표를 받습니다."],
  ["말일", "결과", "우승 래퍼는 상금과 노출을, 먼저 알아본 팬은 발굴 점수와 배지를 받습니다."],
] as const;

export default function ShowcasePage() {
  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight">월간 쇼케이스</h1>
        <p className="max-w-xl text-muted-foreground">
          아직 열리지 않았습니다. 이렇게 돌아갈 예정입니다. 팬은 돈을 돌려받지 않습니다. 대신 &lsquo;내가 먼저 알아봤다&rsquo;가 점수와 배지로
          남습니다.
        </p>
      </header>
      <ol className="grid gap-4 sm:grid-cols-2">
        {STEPS.map(([when, title, body]) => (
          <li key={title}>
            <Card className="h-full">
              <CardHeader>
                <CardDescription className="font-mono text-brand">{when}</CardDescription>
                <CardTitle>{title}</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">{body}</CardContent>
            </Card>
          </li>
        ))}
      </ol>
      <p className="text-xs text-muted-foreground">
        상금은 참가비가 아니라 플랫폼 수수료와 후원사에서 나옵니다. 심사는 투표와 실력으로만 하며 추첨 요소가 없습니다(
        <code>devdocs/decisions/0003</code>).
      </p>
    </div>
  );
}
