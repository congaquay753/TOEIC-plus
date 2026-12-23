import { Card } from "@/components/ui/Card";
import { ComingSoonButton } from "@/components/ui/ComingSoon";
import { HeroBanner } from "@/components/ui/HeroBanner";
import { PageTitle } from "@/components/ui/PageTitle";
import { StaticTabs } from "@/components/ui/StaticTabs";
import { cn } from "@/lib/cn";

const MODES = ["Flashcard", "Bắn từ vựng", "Quiz", "Tra từ"];
const GOALS = [
  { label: "Ôn tập", value: "0/10" },
  { label: "Từ mới", value: "0/6" },
];

export default function LearnPage() {
  return (
    <>
      <StaticTabs items={["Từ vựng", "Bài học", "Ngữ pháp", "Mẹo thi", "Sổ tay"]} />
      <PageTitle
        title="Từ vựng hôm nay"
        right={
          <div className="flex flex-wrap gap-2">
            {MODES.map((m, i) => (
              <span
                key={m}
                className={cn(
                  "rounded-xl px-4 py-2 text-sm font-medium",
                  i === 0 ? "bg-brand-soft text-brand" : "border border-line bg-white text-muted",
                )}
              >
                {m}
              </span>
            ))}
          </div>
        }
      />
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div>
          <HeroBanner tone="dark" eyebrow="Hồ Gươm" title="10 từ cho phiên học này" description="Khoảng 15 phút">
            <ComingSoonButton label="Bắt đầu học" />
          </HeroBanner>
          <Card className="flex gap-10">
            <div>
              <p className="text-2xl font-bold">0</p>
              <p className="text-sm text-muted">Cần ôn</p>
            </div>
            <div>
              <p className="text-2xl font-bold">10</p>
              <p className="text-sm text-muted">Từ mới</p>
            </div>
          </Card>
        </div>
        <Card>
          <h2 className="font-semibold">Mục tiêu hôm nay</h2>
          {GOALS.map((g) => (
            <div key={g.label} className="mt-4">
              <div className="flex justify-between text-sm">
                <span className="text-muted">{g.label}</span>
                <b>{g.value}</b>
              </div>
              <div className="mt-2 h-1.5 rounded-full bg-line" />
            </div>
          ))}
          <hr className="my-5 border-line" />
          <div className="flex justify-between text-sm">
            <span className="font-semibold">Kho từ của bạn</span>
            <span className="text-muted">2121 từ</span>
          </div>
          <p className="mt-2">
            <span className="text-3xl font-bold">0%</span> <span className="text-muted">đã thuộc chắc</span>
          </p>
        </Card>
      </div>
    </>
  );
}
