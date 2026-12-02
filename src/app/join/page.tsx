import { redirect } from "next/navigation";

// "래퍼로 시작하기" 는 "업로드" 로 합쳤다(2026-12-02). 예전 주소로 들어오면 넘긴다.
export default function JoinPage() {
  redirect("/upload");
}
