import type { Metadata } from "next";
import { WorkDetail } from "@/components/work-detail";
import { findRapper } from "@/lib/domain/sample-data";

type Params = Promise<{ handle: string; workId: string }>;

// 게시물 데이터가 아직 브라우저에만 있어서 화면은 클라이언트에서 그린다. 예시 게시물이면 제목만 미리 채운다.
export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { handle, workId } = await params;
  const rapper = findRapper(handle);
  const work = rapper?.works.find((w) => w.id === workId);
  return { title: work && rapper ? `${work.title} · ${rapper.name}` : "게시물" };
}

export default async function WorkPage({ params }: { params: Params }) {
  const { handle, workId } = await params;
  return <WorkDetail handle={handle} workId={workId} />;
}
