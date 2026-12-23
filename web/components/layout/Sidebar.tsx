"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search, Settings } from "lucide-react";
import { cn } from "@/lib/cn";
import { Logo } from "./Logo";
import { NAV_ITEMS, isActive } from "./navItems";

export function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-[280px] flex-col border-r border-line bg-white p-5 lg:flex">
      <Logo />
      <div className="mt-6 flex items-center gap-2 rounded-xl border border-line bg-page px-3 py-2.5 text-sm text-muted">
        <Search className="h-4 w-4" />
        <span className="flex-1">Tìm nhanh...</span>
        <kbd className="rounded-md border border-line bg-white px-1.5 text-xs">⌘K</kbd>
      </div>
      <nav className="mt-6 flex flex-col gap-1">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex items-center gap-3 rounded-xl px-4 py-3 text-[15px] font-medium transition-colors",
              isActive(href, pathname) ? "bg-brand text-white shadow-sm" : "text-ink hover:bg-brand-soft",
            )}
          >
            <Icon className="h-5 w-5" />
            {label}
          </Link>
        ))}
      </nav>
      <div className="mt-auto flex items-center gap-3 border-t border-line pt-4">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-soft font-bold text-brand">H</span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold">Học viên</p>
          <Link href="/dang-nhap" className="text-xs text-brand hover:underline">
            Đăng nhập
          </Link>
        </div>
        <Link href="/tai-khoan" aria-label="Cài đặt" className="text-muted hover:text-brand">
          <Settings className="h-5 w-5" />
        </Link>
      </div>
    </aside>
  );
}
