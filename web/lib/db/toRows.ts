// Maps a Test (as testService returns it) to rows for the Postgres tables in
// backend/migrations/0001_create_test_tables.sql. Pure: no database access.
import type { Media, Option, OptionKey, PartNumber, Skill, Test, TestSummary } from "@/types/test";

export type TestRow = {
  id: string;
  title: string;
  collection: string;
  duration_minutes: number;
  question_count: number;
  available: boolean;
  is_demo: boolean;
  sort_order: number;
};

export type PartRow = { test_id: string; part: PartNumber; title: string; skill: Skill };

export type GroupRow = {
  test_id: string;
  id: string;
  part: PartNumber;
  position: number;
  passage: string | null;
  media: Media | null;
};

export type QuestionRow = {
  test_id: string;
  id: string;
  group_id: string;
  number: number;
  position: number;
  prompt: string | null;
  options: Option[];
  correct: OptionKey;
  explanation: string | null;
  tag: string | null;
  media: Media | null;
};

export type TestRows = { test: TestRow; parts: PartRow[]; groups: GroupRow[]; questions: QuestionRow[] };

export function testToRows(summary: TestSummary, test: Test | null, sortOrder: number): TestRows {
  const testId = summary.id;
  const parts = test?.parts ?? [];
  return {
    test: {
      id: testId,
      title: summary.title,
      collection: summary.collection,
      duration_minutes: summary.durationMinutes,
      question_count: summary.questionCount,
      available: summary.available,
      is_demo: test?.demo === true,
      sort_order: sortOrder,
    },
    parts: parts.map((p) => ({ test_id: testId, part: p.part, title: p.title, skill: p.skill })),
    groups: parts.flatMap((p) =>
      p.groups.map((g, position) => ({
        test_id: testId,
        id: g.id,
        part: p.part,
        position,
        passage: g.passage ?? null,
        media: g.media ?? null,
      })),
    ),
    questions: parts.flatMap((p) =>
      p.groups.flatMap((g) =>
        g.questions.map((q, position) => ({
          test_id: testId,
          id: q.id,
          group_id: g.id,
          number: q.number,
          position,
          prompt: q.prompt ?? null,
          options: q.options,
          correct: q.correct,
          explanation: q.explanation ?? null,
          tag: q.tag ?? null,
          media: q.media ?? null,
        })),
      ),
    ),
  };
}
