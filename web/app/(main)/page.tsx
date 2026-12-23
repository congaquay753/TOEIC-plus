import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarDays, Check, Target, Zap } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { ComingSoon, ComingSoonButton } from "@/components/ui/ComingSoon";
import { HeroBanner } from "@/components/ui/HeroBanner";
import { cn } from "@/lib/cn";

const WEEK = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
const STEPS = [
  { title: "Từ vựng hôm nay", detail: "6 từ mới: merger, loft, depreciation, consolidation...", time: "9 phút" },
  { title: "Luyện Part 5", detail: "8 câu ngữ pháp & từ vựng", time: "6 phút" },
  { title: "Ôn sổ tay lỗi sai", detail: "3 câu đến hạn ôn", time: "5 phút" },
];

export default function HomePage() {
  return (
    <>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Chào mừng trở lại!</h1>
          <p className="mt-1 flex items-center gap-2 text-sm text-muted">
            Hôm nay
            <span className="inline-flex items-center gap-1 font-semibold text-brand">
              <Zap className="h-4 w-4" />2 ngày liên tiếp
            </span>
          </p>
        </div>
        <div className="flex flex-col items-end gap-1 text-sm">
          <span className="inline-flex items-center gap-1 font-semibold text-brand">
            <Target className="h-4 w-4" />
            TOEIC 650
          </span>
          <span className="inline-flex items-center gap-1 text-muted">
            <CalendarDays className="h-4 w-4" />
            Chọn ngày thi
          </span>
        </div>
      </div>

      <HeroBanner eyebrow="Bước 1/3 · Từ vựng" title="Học 6 từ mới & ôn từ sắp quên">
        <ComingSoonButton label="Học tiếp · 9 phút" />
      </HeroBanner>

      <Link
        href="/de-thi"
        className="mb-6 flex items-center gap-4 rounded-2xl border border-line bg-white p-4 transition-colors hover:border-brand"
      >
        <Image src="/media/mascot.png" alt="" width={72} height={64} className="h-16 w-20 rounded-xl bg-sky-400 object-cover" />
        <div className="flex-1">
          <p className="font-semibold">Thi thử đề demo</p>
          <p className="text-sm text-muted">18 câu · Part 1, 2, 3, 5, 7 · 20 phút</p>
        </div>
        <ArrowRight className="h-5 w-5 text-brand" />
      </Link>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <Card>
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-xl font-bold">Lộ trình hôm nay</h2>
              <p className="text-sm text-muted">Còn 20 phút</p>
            </div>
            <span className="text-sm font-semibold text-brand">Ngày 1/30</span>
          </div>
          <div className="mt-5 flex items-center gap-2">
            {[0, 1, 2].map((i) => (
              <span key={i} className={cn("h-1.5 flex-1 rounded-full", i === 0 ? "bg-ok" : "bg-line")} />
            ))}
            <span className="ml-2 text-sm font-semibold">1/3 bước</span>
          </div>
          <ol className="mt-5 space-y-3">
            {STEPS.map((s, i) => (
              <li key={s.title} className="flex items-center gap-4 rounded-xl border border-line bg-page p-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-dark font-bold text-white">{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{s.title}</p>
                  <p className="truncate text-sm text-muted">{s.detail}</p>
                </div>
                <span className="text-sm font-semibold text-brand">{s.time}</span>
              </li>
            ))}
          </ol>
        </Card>

        <Card>
          <p className="text-sm font-semibold text-muted">Nhịp học tuần này</p>
          <p className="mt-1 text-lg">
            <span className="text-2xl font-bold">2</span> ngày liên tiếp
          </p>
          <div className="mt-5 grid grid-cols-7 gap-2 text-center text-xs text-muted">
            {WEEK.map((d, i) => (
              <div key={d} className="flex flex-col items-center gap-2">
                <span
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-full",
                    i === 0 ? "bg-ok text-white" : i === 1 ? "border-2 border-brand bg-brand-soft" : "bg-page",
                  )}
                >
                  {i === 0 && <Check className="h-4 w-4" />}
                </span>
                {d}
              </div>
            ))}
          </div>
          <div className="mt-5 flex items-center justify-between rounded-xl bg-page p-3 text-sm">
            <span>
              <b>9</b> mục trong Sổ tay đến hạn ôn
            </span>
            <ComingSoon />
          </div>
        </Card>
      </div>
    </>
  );
}
