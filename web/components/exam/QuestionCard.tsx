import { Flag } from "lucide-react";
import { cn } from "@/lib/cn";
import type { OptionKey, Question } from "@/types/test";
import { OptionList } from "./OptionList";

export function QuestionCard({
  question,
  selected,
  flagged,
  onSelect,
  onToggleFlag,
}: {
  question: Question;
  selected?: OptionKey;
  flagged: boolean;
  onSelect: (key: OptionKey) => void;
  onToggleFlag: () => void;
}) {
  return (
    <div className="rounded-2xl border border-line bg-white p-5">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-sm font-bold text-brand">Câu {question.number}</span>
        <button
          type="button"
          onClick={onToggleFlag}
          className={cn(
            "inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold",
            flagged ? "bg-accent text-white" : "bg-page text-muted hover:text-accent",
          )}
        >
          <Flag className="h-3.5 w-3.5" />
          {flagged ? "Đã đánh dấu" : "Đánh dấu"}
        </button>
      </div>
      {question.prompt && <p className="mb-4 text-lg font-medium leading-relaxed">{question.prompt}</p>}
      <OptionList options={question.options} selected={selected} onSelect={onSelect} />
    </div>
  );
}
