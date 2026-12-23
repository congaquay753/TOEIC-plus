import { cn } from "@/lib/cn";
import type { FlatGroup } from "@/lib/exam/questions";

export function PartTabs({
  groups,
  currentIndex,
  onJump,
}: {
  groups: FlatGroup[];
  currentIndex: number;
  onJump: (groupIndex: number) => void;
}) {
  const firstOfEachPart = groups.filter((g, i) => i === 0 || groups[i - 1].part.part !== g.part.part);
  const currentPart = groups[currentIndex]?.part.part;
  return (
    <div className="mx-auto flex max-w-6xl gap-2 overflow-x-auto px-4 pb-3">
      {firstOfEachPart.map((g) => (
        <button
          key={g.part.part}
          type="button"
          onClick={() => onJump(g.index)}
          className={cn(
            "shrink-0 rounded-full px-4 py-1.5 text-sm font-semibold",
            g.part.part === currentPart ? "bg-brand text-white" : "bg-page text-muted hover:text-brand",
          )}
        >
          Part {g.part.part}
        </button>
      ))}
    </div>
  );
}
