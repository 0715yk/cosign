import type { Metadata } from "next";
import { MyPage } from "@/components/my-page";

export const metadata: Metadata = { title: "내 페이지" };

export default function MePage() {
  return <MyPage />;
}
