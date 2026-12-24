import { describe, expect, it } from "vitest";
import { getTest, getTests } from "@/lib/services/testService";
import type { Test, TestSummary } from "@/types/test";
import { testToRows } from "./toRows";

const summary: TestSummary = {
  id: "t1",
  title: "Test 1",
  collection: "Demo",
  durationMinutes: 20,
  questionCount: 3,
  available: true,
};

const test: Test = {
  ...summary,
  demo: true,
  parts: [
    {
      part: 1,
      title: "Mô tả tranh",
      skill: "listening",
      groups: [
        {
          id: "g1",
          media: { audio: "/media/a.mp3", image: "/media/i.png" },
          questions: [{ id: "q1", number: 1, options: [{ key: "A" }, { key: "B" }], correct: "B" }],
        },
      ],
    },
    {
      part: 7,
      title: "Đọc hiểu",
      skill: "reading",
      groups: [
        {
          id: "g2",
          passage: "Read this.",
          questions: [
            { id: "q2", number: 2, prompt: "Why?", options: [{ key: "A", text: "x" }], correct: "A", explanation: "Because.", tag: "detail" },
            { id: "q3", number: 3, prompt: "Who?", options: [{ key: "C", text: "y" }], correct: "C", media: { image: "/media/q.png" } },
          ],
        },
      ],
    },
  ],
};

describe("testToRows", () => {
  it("maps the summary to a tests row", () => {
    expect(testToRows(summary, test, 2).test).toEqual({
      id: "t1",
      title: "Test 1",
      collection: "Demo",
      duration_minutes: 20,
      question_count: 3,
      available: true,
      is_demo: true,
      sort_order: 2,
    });
  });

  it("maps parts in order", () => {
    expect(testToRows(summary, test, 0).parts).toEqual([
      { test_id: "t1", part: 1, title: "Mô tả tranh", skill: "listening" },
      { test_id: "t1", part: 7, title: "Đọc hiểu", skill: "reading" },
    ]);
  });

  it("maps groups with position within the part and null for missing fields", () => {
    expect(testToRows(summary, test, 0).groups).toEqual([
      { test_id: "t1", id: "g1", part: 1, position: 0, passage: null, media: { audio: "/media/a.mp3", image: "/media/i.png" } },
      { test_id: "t1", id: "g2", part: 7, position: 0, passage: "Read this.", media: null },
    ]);
  });

  it("maps questions with group id, position within the group and null for missing fields", () => {
    expect(testToRows(summary, test, 0).questions).toEqual([
      { test_id: "t1", id: "q1", group_id: "g1", number: 1, position: 0, prompt: null, options: [{ key: "A" }, { key: "B" }], correct: "B", explanation: null, tag: null, media: null },
      { test_id: "t1", id: "q2", group_id: "g2", number: 2, position: 0, prompt: "Why?", options: [{ key: "A", text: "x" }], correct: "A", explanation: "Because.", tag: "detail", media: null },
      { test_id: "t1", id: "q3", group_id: "g2", number: 3, position: 1, prompt: "Who?", options: [{ key: "C", text: "y" }], correct: "C", explanation: null, tag: null, media: { image: "/media/q.png" } },
    ]);
  });

  it("gives an unavailable test one tests row and no children", () => {
    const off: TestSummary = { ...summary, id: "t2", available: false, questionCount: 200 };
    const rows = testToRows(off, { ...off, parts: [] }, 1);
    expect(rows.test).toMatchObject({ id: "t2", available: false, is_demo: false, question_count: 200, sort_order: 1 });
    expect(rows.parts).toEqual([]);
    expect(rows.groups).toEqual([]);
    expect(rows.questions).toEqual([]);
    expect(testToRows(off, null, 1).parts).toEqual([]);
  });

  it("produces the expected row counts for the real data", async () => {
    const summaries = await getTests();
    const all = await Promise.all(summaries.map(async (s, i) => testToRows(s, await getTest(s.id), i)));
    expect(all.length).toBe(4);
    expect(all.flatMap((r) => r.parts).length).toBe(5);
    expect(all.flatMap((r) => r.groups).length).toBe(15);
    expect(all.flatMap((r) => r.questions).length).toBe(18);
  });
});
