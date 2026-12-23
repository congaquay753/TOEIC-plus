import Link from "next/link";
import { Settings } from "lucide-react";
import { Logo } from "./Logo";

export function MobileHeader() {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-line bg-white px-4 lg:hidden">
      <Logo withTagline={false} />
      <div className="flex items-center gap-3">
        <Link href="/tai-khoan" aria-label="Cài đặt" className="text-muted">
          <Settings className="h-6 w-6" />
        </Link>
        <Link
          href="/dang-nhap"
          aria-label="Đăng nhập"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-soft font-bold text-brand"
        >
          H
        </Link>
      </div>
    </header>
  );
}
