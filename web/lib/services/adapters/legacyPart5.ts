import type { OptionKey } from "@/types/test";
import type { LegacyPart5Item, RawGroup } from "@/lib/services/rawTypes";

const KEYS: OptionKey[] = ["A", "B", "C", "D"];

export function adaptLegacyPart5(items: LegacyPart5Item[]): RawGroup[] {
  return items.map((item) => ({
    id: `g-${item.id}`,
    questions: [
      {
        id: item.id,
        prompt: item.question,
        options: KEYS.filter((k) => item.options[k] !== undefined).map((k) => ({ key: k, text: item.options[k] })),
        correct: item.correct_option,
        explanation: item.explanation,
        tag: item.grammar_tag,
      },
    ],
  }));
}
