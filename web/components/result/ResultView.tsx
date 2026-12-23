"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { RotateCcw } from "lucide-react";
import { buttonClass } from "@/components/ui/Button";
import { scoreTest } from "@/lib/exam/scoring";
import { clearExam, clearResult, loadResult } from "@/lib/exam/storage";
import type { Test } from "@/types/test";
import { PartBreakdown } from "./PartBreakdown";
import { ReviewList } from "./ReviewList";
import { ScoreSummary } from "./ScoreSummary";

/** Must be rendered inside <ClientOnly>: it reads the result from localStorage. */
export function ResultView({ test }: { test: Test }) {
  const router = useRouter();
  const [result] = useState(() => loadResult(test.id));
  const score = useMemo(() => (result ? scoreTest(test, result.answers) : null), [test, result]);
  const examHref = `/de-thi/${test.id}/lam-bai`;

  function retake() {
    clearExam(test.id);
    clearResult(test.id);
    router.push(examHref);
  }

  if (!result || !score) {
    return (
      <div className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center p-6 text-center">
        <h1 className="text-2xl font-bold">Bạn chưa làm đề này</h1>
        <p className="mt-2 text-muted">{test.title}</p>
        <Link href={examHref} className={buttonClass("primary", "mt-6")}>
          Bắt đầu làm bài
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm text-muted">Kết quả</p>
          <h1 className="text-2xl font-bold">{test.title}</h1>
        </div>
        <div className="flex gap-2">
          <Link href="/de-thi" className={buttonClass("outline")}>
            Về danh sách đề
          </Link>
          <button type="button" onClick={retake} className={buttonClass()}>
            <RotateCcw className="h-4 w-4" />
            Làm lại
          </button>
        </div>
      </div>
      <ScoreSummary score={score} demo={test.demo} />
      <PartBreakdown byPart={score.byPart} />
      <ReviewList test={test} answers={result.answers} />
    </div>
  );
}
