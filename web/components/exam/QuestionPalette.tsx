import { cn } from "@/lib/cn";
import type { FlatQuestion } from "@/lib/exam/questions";
import type { OptionKey } from "@/types/test";

function Legend({ className, label }: { className: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1">
      <span className={cn("h-3 w-3 rounded", className)} />
      {label}
    </span>
  );
}

export function QuestionPalette({
  questions,
  answers,
  flagged,
  currentGroupIndex,
  onJump,
}: {
  questions: FlatQuestion[];
  answers: Record<string, OptionKey>;
  flagged: string[];
  currentGroupIndex: number;
  onJump: (groupIndex: number) => void;
}) {
  const parts = Array.from(new Set(questions.map((q) => q.part.part)));
  return (
    <div className="rounded-2xl border border-line bg-white p-4">
      <p className="mb-3 font-semibold">Danh sách câu hỏi</p>
      {parts.map((p) => (
        <div key={p} className="mb-3">
          <p className="mb-2 text-xs font-semibold uppercase text-muted">Part {p}</p>
          <div className="grid grid-cols-6 gap-2">
            {questions
              .filter((q) => q.part.part === p)
              .map(({ question, groupIndex }) => (
                <button
                  key={question.id}
                  type="button"
                  onClick={() => onJump(groupIndex)}
                  className={cn(
                    "h-9 rounded-lg text-sm font-semibold",
                    flagged.includes(question.id)
                      ? "bg-accent text-white"
                      : answers[question.id] !== undefined
                        ? "bg-brand text-white"
                        : "bg-page text-muted",
                    groupIndex === currentGroupIndex && "ring-2 ring-brand-dark ring-offset-1",
                  )}
                >
                  {question.number}
                </button>
              ))}
          </div>
        </div>
      ))}
      <div className="mt-2 flex flex-wrap gap-3 text-xs text-muted">
        <Legend className="bg-page ring-1 ring-line" label="Chưa làm" />
        <Legend className="bg-brand" label="Đã chọn" />
        <Legend className="bg-accent" label="Đánh dấu" />
      </div>
    </div>
  );
}
