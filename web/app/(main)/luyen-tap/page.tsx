import Image from "next/image";
import { BookOpen, ChevronRight, Headphones } from "lucide-react";
import { ComingSoon, ComingSoonButton } from "@/components/ui/ComingSoon";
import { HeroBanner } from "@/components/ui/HeroBanner";
import { PageTitle } from "@/components/ui/PageTitle";
import { StaticTabs } from "@/components/ui/StaticTabs";

interface PartInfo {
  part: number;
  title: string;
  progress: string;
}

const LISTENING: PartInfo[] = [
  { part: 1, title: "Mô tả tranh", progress: "1/2" },
  { part: 2, title: "Hỏi - Đáp", progress: "2/5" },
  { part: 3, title: "Đoạn hội thoại", progress: "5/6" },
  { part: 4, title: "Bài nói ngắn", progress: "0/6" },
];
const READING: PartInfo[] = [
  { part: 5, title: "Ngữ pháp & Từ vựng", progress: "7/7" },
  { part: 6, title: "Điền đoạn văn", progress: "4/4" },
  { part: 7, title: "Đọc hiểu văn bản", progress: "7/8" },
];

function PartCard({ part, title, progress }: PartInfo) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-line bg-white p-3">
      <Image src="/media/mascot.png" alt="" width={80} height={64} className="h-16 w-20 rounded-xl bg-sky-400 object-cover" />
      <div className="flex-1">
        <p className="text-xs font-bold text-accent">PART {part}</p>
        <p className="font-semibold">{title}</p>
        <p className="text-xs text-muted">Đang luyện {progress}</p>
      </div>
      <ChevronRight className="h-5 w-5 text-muted" />
    </div>
  );
}

export default function PracticePage() {
  return (
    <>
      <StaticTabs items={["Gợi ý", "Nghe", "Nói", "Đọc", "Viết"]} />
      <PageTitle title="Luyện tập" subtitle="Mục tiêu 650 · 0/38 chuyên đề đạt mốc" />
      <HeroBanner eyebrow="Gợi ý hôm nay" title="Tìm phần cần luyện" description="Làm thử 5 câu để biết nên bắt đầu từ dạng nào.">
        <ComingSoonButton label="Làm 5 câu" />
      </HeroBanner>
      <div className="mb-4 flex items-center gap-3">
        <h2 className="text-xl font-bold">Tự chọn bài luyện</h2>
        <ComingSoon />
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <section className="space-y-3">
          <p className="flex items-center justify-between font-semibold text-brand">
            <span className="inline-flex items-center gap-2">
              <Headphones className="h-5 w-5" />
              Luyện Nghe
            </span>
            <span className="text-xs text-muted">Part 1–4</span>
          </p>
          {LISTENING.map((p) => (
            <PartCard key={p.part} {...p} />
          ))}
        </section>
        <section className="space-y-3">
          <p className="flex items-center justify-between font-semibold text-accent">
            <span className="inline-flex items-center gap-2">
              <BookOpen className="h-5 w-5" />
              Luyện Đọc
            </span>
            <span className="text-xs text-muted">Part 5–7</span>
          </p>
          {READING.map((p) => (
            <PartCard key={p.part} {...p} />
          ))}
        </section>
      </div>
    </>
  );
}
