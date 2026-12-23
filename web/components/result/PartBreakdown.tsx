import { Card } from "@/components/ui/Card";
import type { PartScore } from "@/lib/exam/scoring";

export function PartBreakdown({ byPart }: { byPart: PartScore[] }) {
  return (
    <Card>
      <h2 className="mb-4 text-lg font-bold">Theo từng Part</h2>
      <div className="space-y-3">
        {byPart.map((p) => {
          const pct = p.total ? Math.round((p.correct / p.total) * 100) : 0;
          return (
            <div key={p.part} className="flex items-center gap-3 text-sm">
              <span className="w-14 font-semibold">Part {p.part}</span>
              <div className="h-2 flex-1 rounded-full bg-line">
                <div className="h-2 rounded-full bg-brand" style={{ width: `${pct}%` }} />
              </div>
              <span className="w-16 text-right tabular-nums text-muted">
                {p.correct}/{p.total}
              </span>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
