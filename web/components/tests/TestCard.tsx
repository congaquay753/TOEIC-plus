import Link from "next/link";
import { Clock, ListChecks } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { buttonClass } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import type { TestSummary } from "@/types/test";

export function TestCard({ test }: { test: TestSummary }) {
  return (
    <Card className="flex flex-col gap-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-xs font-semibold uppercase text-muted">{test.collection}</p>
          <h3 className="mt-1 text-lg font-bold">{test.title}</h3>
        </div>
        {!test.available && <Badge tone="muted">Chưa có dữ liệu</Badge>}
      </div>
      <p className="flex items-center gap-4 text-sm text-muted">
        <span className="inline-flex items-center gap-1">
          <ListChecks className="h-4 w-4" />
          {test.questionCount} câu
        </span>
        <span className="inline-flex items-center gap-1">
          <Clock className="h-4 w-4" />
          {test.durationMinutes} phút
        </span>
      </p>
      {test.available ? (
        <Link href={`/de-thi/${test.id}/lam-bai`} className={buttonClass("primary", "mt-auto")}>
          Bắt đầu làm bài
        </Link>
      ) : (
        <button type="button" disabled className={buttonClass("primary", "mt-auto")}>
          Bắt đầu làm bài
        </button>
      )}
    </Card>
  );
}
