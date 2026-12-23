import { BottomTabBar } from "@/components/layout/BottomTabBar";
import { MobileHeader } from "@/components/layout/MobileHeader";
import { Sidebar } from "@/components/layout/Sidebar";

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh">
      <Sidebar />
      <MobileHeader />
      <main className="pb-24 lg:pb-0 lg:pl-[280px]">
        <div className="mx-auto max-w-6xl px-4 py-6 lg:px-10 lg:py-10">{children}</div>
      </main>
      <BottomTabBar />
    </div>
  );
}
