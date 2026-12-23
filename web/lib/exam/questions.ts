import type { Part, Question, QuestionGroup, Test } from "@/types/test";

export interface FlatGroup {
  index: number;
  part: Part;
  group: QuestionGroup;
}

export interface FlatQuestion {
  question: Question;
  part: Part;
  groupIndex: number;
}

export function flattenGroups(test: Test): FlatGroup[] {
  const result: FlatGroup[] = [];
  for (const part of test.parts) {
    for (const group of part.groups) result.push({ index: result.length, part, group });
  }
  return result;
}

export function flattenQuestions(test: Test): FlatQuestion[] {
  return flattenGroups(test).flatMap(({ index, part, group }) =>
    group.questions.map((question) => ({ question, part, groupIndex: index })),
  );
}
