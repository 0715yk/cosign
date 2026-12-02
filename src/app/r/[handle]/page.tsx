import type { Metadata } from "next";
import { RapperProfile } from "@/components/rapper-profile";
import { findRapper } from "@/lib/domain/sample-data";

type Params = Promise<{ handle: string }>;

// 래퍼 데이터가 아직 브라우저(zustand persist)에만 있어서 페이지 자체는 클라이언트에서 그린다.
// 서버가 아는 예시 래퍼면 제목만 미리 채운다.
export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const rapper = findRapper((await params).handle);
  return { title: rapper ? rapper.name : "래퍼" };
}

export default async function RapperPage({ params }: { params: Params }) {
  const { handle } = await params;
  return <RapperProfile handle={handle} />;
}
