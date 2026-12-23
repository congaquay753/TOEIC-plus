import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import type { ScoreResult } from "@/lib/exam/scoring";

export function ScoreSummary({ score, demo }: { score: ScoreResult; demo?: boolean }) {
  const skills = [
    { label: "Listening", s: score.listening },
    { label: "Reading", s: score.reading },
  ];
  return (
    <Card className="grid gap-6 md:grid-cols-[auto_1fr] md:items-center">
      <div className="text-center md:px-6">
        <p className="text-sm font-semibold text-muted">Tổng điểm</p>
        <p className="text-6xl font-bold text-brand">{score.totalScaled}</p>
        <p className="text-muted">/ 990</p>
      </div>
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          {skills.map(({ label, s }) => (
            <div key={label} className="rounded-xl bg-page p-4">
              <p className="text-sm text-muted">{label}</p>
              <p className="text-2xl font-bold">
                {s.scaled}
                <span className="text-sm font-medium text-muted">/495</span>
              </p>
              <p className="text-xs text-muted">
                {s.correct}/{s.total} câu đúng
              </p>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge tone="ok">{score.correct} đúng</Badge>
          <Badge tone="bad">{score.wrong} sai</Badge>
          <Badge tone="muted">{score.blank} bỏ trống</Badge>
        </div>
        <p className="text-xs text-muted">
          Điểm quy đổi là ước lượng tuyến tính (số câu đúng / tổng số câu × 495 cho mỗi kỹ năng), không phải bảng quy đổi chính thức.
          {demo && ` Đề demo chỉ có ${score.total} câu nên điểm chỉ mang tính minh họa.`}
        </p>
      </div>
    </Card>
  );
}
