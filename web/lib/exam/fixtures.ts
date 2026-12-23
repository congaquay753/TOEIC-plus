import type { Option, Test } from "@/types/test";

const opts: Option[] = [{ key: "A", text: "a" }, { key: "B", text: "b" }, { key: "C", text: "c" }, { key: "D", text: "d" }];

/** Small test used by unit tests: Part 1 (2 groups x 1 question) + Part 5 (1 group x 2 questions). */
export const fixtureTest: Test = {
  id: "fx",
  title: "Fixture",
  collection: "Test",
  durationMinutes: 10,
  questionCount: 4,
  available: true,
  parts: [
    {
      part: 1,
      title: "P1",
      skill: "listening",
      groups: [
        { id: "g1", questions: [{ id: "q1", number: 1, options: opts, correct: "A" }] },
        { id: "g2", questions: [{ id: "q2", number: 2, options: opts, correct: "B" }] },
      ],
    },
    {
      part: 5,
      title: "P5",
      skill: "reading",
      groups: [
        {
          id: "g3",
          questions: [
            { id: "q3", number: 3, options: opts, correct: "C" },
            { id: "q4", number: 4, options: opts, correct: "D" },
          ],
        },
      ],
    },
  ],
};
