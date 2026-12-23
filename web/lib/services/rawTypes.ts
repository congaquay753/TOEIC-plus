import type { OptionKey, Part, Question, QuestionGroup } from "@/types/test";

/** Shapes stored in JSON files, before the service assigns question numbers. */
export type RawQuestion = Omit<Question, "number">;
export type RawGroup = Omit<QuestionGroup, "questions"> & { questions: RawQuestion[] };

type PartMeta = Omit<Part, "groups">;
export type RawPart = (PartMeta & { groups: RawGroup[] }) | (PartMeta & { source: "legacy-part5" });

export interface RawTest {
  id: string;
  demo?: boolean;
  parts: RawPart[];
}

/** One item of the original ../sample_test.json. */
export interface LegacyPart5Item {
  id: string;
  part: number;
  grammar_tag?: string;
  question: string;
  options: Partial<Record<OptionKey, string>>;
  correct_option: OptionKey;
  explanation?: string;
}
