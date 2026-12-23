import { cn } from "@/lib/cn";
import type { Option, OptionKey } from "@/types/test";

export function OptionList({
  options,
  selected,
  correct,
  onSelect,
}: {
  options: Option[];
  selected?: OptionKey;
  correct?: OptionKey;
  onSelect?: (key: OptionKey) => void;
}) {
  const review = correct !== undefined;
  return (
    <div className="space-y-2">
      {options.map((opt) => {
        const isSelected = opt.key === selected;
        const isCorrect = review && opt.key === correct;
        const isWrongPick = review && isSelected && !isCorrect;
        return (
          <button
            key={opt.key}
            type="button"
            disabled={!onSelect}
            aria-pressed={isSelected}
            onClick={() => onSelect?.(opt.key)}
            className={cn(
              "flex w-full items-center gap-4 rounded-xl border px-4 py-3 text-left transition-colors disabled:cursor-default",
              isCorrect
                ? "border-ok bg-ok/10"
                : isWrongPick
                  ? "border-bad bg-bad/10"
                  : isSelected
                    ? "border-brand bg-brand-soft"
                    : "border-line bg-white hover:border-brand",
            )}
          >
            <span
              className={cn(
                "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-bold",
                isCorrect ? "bg-ok text-white" : isWrongPick ? "bg-bad text-white" : isSelected ? "bg-brand text-white" : "bg-page text-muted",
              )}
            >
              {opt.key}
            </span>
            <span>{opt.text ?? "(Nghe đáp án trong audio)"}</span>
          </button>
        );
      })}
    </div>
  );
}
