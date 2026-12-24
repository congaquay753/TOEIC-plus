import Image from "next/image";
import Link from "next/link";
import { Check, UserRound } from "lucide-react";
import { Logo } from "@/components/layout/Logo";
import { buttonClass } from "@/components/ui/Button";

const BENEFITS = [
  "Lưu tiến độ và ôn câu sai trong Sổ tay.",
  "Luyện Part 1–7 và thi thử miễn phí.",
  "Nhận bài ôn theo những câu bạn hay sai.",
];

export default function LoginPage() {
  return (
    <div className="flex min-h-dvh items-center justify-center p-4">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl border border-line bg-card shadow-xl md:grid-cols-2">
        <div className="relative hidden min-h-[520px] bg-brand-soft p-10 md:block">
          <p className="text-xs font-bold uppercase tracking-widest text-brand-dark">Vé khởi hành</p>
          <h1 className="mt-4 text-4xl font-bold leading-tight text-brand-dark">
            Học TOEIC.
            <br />
            Đi khắp Việt Nam.
          </h1>
          <Image src="/media/mascot.png" alt="" width={627} height={563} className="absolute bottom-0 right-0 w-80" />
        </div>
        <div className="p-8 lg:p-12">
          <Logo withTagline={false} />
          <p className="mt-8 text-xs font-bold uppercase tracking-widest text-brand">Đăng nhập / Đăng ký</p>
          <h2 className="mt-3 text-3xl font-bold">Sẵn sàng vào học?</h2>
          <p className="mt-2 text-muted">Dùng Google để tạo tài khoản miễn phí hoặc đăng nhập để học tiếp.</p>
          <Link href="/" className={buttonClass("primary", "mt-6 w-full")}>
            Tiếp tục với Google
          </Link>
          <div className="my-4 flex items-center gap-3 text-xs text-muted">
            <span className="h-px flex-1 bg-line" />
            hoặc
            <span className="h-px flex-1 bg-line" />
          </div>
          <Link href="/" className={buttonClass("outline", "w-full")}>
            <UserRound className="h-4 w-4" />
            Vào học ngay với tư cách khách
          </Link>
          <p className="mt-2 text-center text-xs text-muted">Chế độ khách lưu tiến độ trên trình duyệt này.</p>
          <p className="mt-4 rounded-xl bg-accent/10 p-3 text-xs text-accent">
            Bản demo: đăng nhập Google chưa hoạt động, cả hai nút đều vào trang chủ.
          </p>
          <div className="mt-6 rounded-2xl bg-brand-soft p-5 text-sm">
            <p className="font-semibold">Đăng nhập để làm gì?</p>
            <ul className="mt-3 space-y-2">
              {BENEFITS.map((b) => (
                <li key={b} className="flex gap-2">
                  <Check className="h-4 w-4 shrink-0 text-brand" />
                  {b}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
