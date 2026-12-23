import Link from "next/link";
import { buttonClass } from "@/components/ui/Button";

export function UnavailableNotice({ title }: { title: string }) {
  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center p-6 text-center">
      <h1 className="text-2xl font-bold">{title}</h1>
      <p className="mt-2 text-muted">Đề này chưa có dữ liệu câu hỏi.</p>
      <Link href="/de-thi" className={buttonClass("primary", "mt-6")}>
        Về danh sách đề
      </Link>
    </div>
  );
}
