import { BookOpen, ChartNoAxesColumn, FileText, House, Layers, User, type LucideIcon } from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Hôm nay", icon: House },
  { href: "/hoc", label: "Học", icon: BookOpen },
  { href: "/luyen-tap", label: "Luyện tập", icon: Layers },
  { href: "/de-thi", label: "Đề thi", icon: FileText },
  { href: "/tien-do", label: "Tiến độ", icon: ChartNoAxesColumn },
  { href: "/tai-khoan", label: "Tài khoản", icon: User },
];

export function isActive(href: string, pathname: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}
