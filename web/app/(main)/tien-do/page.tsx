import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { buttonClass } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ComingSoon } from "@/components/ui/ComingSoon";
import { HeroBanner } from "@/components/ui/HeroBanner";
import { StaticTabs } from "@/components/ui/StaticTabs";

const STATS = [
  { value: "0%", label: "Lỗi sai đã khắc phục · 0/9" },
  { value: "0/33", label: "Dấu vượt lỗi" },
  { value: "0", label: "Đề đã làm" },
];

export default function ProgressPage() {
  return (
    <>
      <StaticTabs items={["Thống kê", "Lộ trình học", "Xếp hạng"]} />
      <HeroBanner
        eyebrow="Hành trình TOEIC"
        title="Chưa đủ dữ liệu để dự đoán điểm"
        description="Làm bài thi thử để biết bạn còn cách mục tiêu 650 điểm bao xa và nên bắt đầu từ đâu."
      >
        <Link href="/de-thi" className={buttonClass()}>
          Làm bài thi thử <ArrowRight className="h-4 w-4" />
        </Link>
      </HeroBanner>
      <div className="mb-4 flex items-center gap-3">
        <h2 className="text-xl font-bold">Thống kê</h2>
        <ComingSoon />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        {STATS.map((s) => (
          <Card key={s.label}>
            <p className="text-3xl font-bold">{s.value}</p>
            <p className="mt-1 text-sm text-muted">{s.label}</p>
          </Card>
        ))}
      </div>
    </>
  );
}
