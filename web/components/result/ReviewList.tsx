"use client";
import { useState } from "react";
import { OptionList } from "@/components/exam/OptionList";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { flattenQuestions } from "@/lib/exam/questions";
import type { OptionKey, Test } from "@/types/test";

const STATUS = {
  ok: { tone: "ok", label: "Đúng" },
  bad: { tone: "bad", label: "Sai" },
  blank: { tone: "muted", label: "Bỏ trống" },
} as const;

export function ReviewList({ test, answers }: { test: Test; answers: Record<string, OptionKey> }) {
  const [onlyWrong, setOnlyWrong] = useState(false);
  const items = flattenQuestions(test).filter(({ question }) => !onlyWrong || answers[question.id] !== question.correct);

  return (
    <Card>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-bold">Xem lại đáp án</h2>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={onlyWrong} onChange={(e) => setOnlyWrong(e.target.checked)} className="accent-brand" />
          Chỉ câu sai
        </label>
      </div>
      <div className="space-y-4">
        {items.map(({ question, part }) => {
          const picked = answers[question.id];
          const status = STATUS[picked === undefined ? "blank" : picked === question.correct ? "ok" : "bad"];
          return (
            <div key={question.id} className="rounded-xl border border-line p-4">
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="text-sm font-bold">
                  Câu {question.number} · Part {part.part}
                </span>
                <Badge tone={status.tone}>{status.label}</Badge>
              </div>
              {question.prompt && <p className="mb-3">{question.prompt}</p>}
              <OptionList options={question.options} selected={picked} correct={question.correct} />
              {question.explanation && (
                <p className="mt-3 rounded-lg bg-brand-soft p-3 text-sm">
                  <b>Giải thích:</b> {question.explanation}
                </p>
              )}
            </div>
          );
        })}
        {items.length === 0 && <p className="text-sm text-muted">Không có câu sai. Tuyệt vời!</p>}
      </div>
    </Card>
  );
}
