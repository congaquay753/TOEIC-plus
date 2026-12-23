import Image from "next/image";
import Link from "next/link";
import { buttonClass } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 p-6 text-center">
      <Image src="/media/mascot.png" alt="" width={160} height={144} className="rounded-3xl" />
      <h1 className="text-3xl font-bold">Không tìm thấy trang</h1>
      <p className="text-muted">Trang hoặc đề thi bạn tìm không tồn tại.</p>
      <Link href="/" className={buttonClass()}>
        Về trang chủ
      </Link>
    </div>
  );
}
