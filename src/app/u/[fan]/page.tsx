import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FanProfileView } from "@/components/fan-profile-view";
import { isFanId } from "@/lib/domain/profile";

type Params = Promise<{ fan: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  return { title: (await params).fan };
}

export default async function FanPage({ params }: { params: Params }) {
  const { fan } = await params;
  if (!isFanId(fan)) notFound();
  return <FanProfileView fan={fan} />;
}
