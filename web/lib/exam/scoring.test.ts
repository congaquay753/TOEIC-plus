import { describe, expect, it } from "vitest";
import { fixtureTest } from "./fixtures";
import { flattenGroups, flattenQuestions } from "./questions";
import { round5, scaledScore, scoreTest } from "./scoring";

describe("flatten helpers", () => {
  it("flattens groups in order with indexes", () => {
    const groups = flattenGroups(fixtureTest);
    expect(groups.map((g) => [g.index, g.part.part, g.group.id])).toEqual([
      [0, 1, "g1"],
      [1, 1, "g2"],
      [2, 5, "g3"],
    ]);
  });

  it("flattens questions with their group index", () => {
    expect(flattenQuestions(fixtureTest).map((q) => [q.question.id, q.groupIndex])).toEqual([
      ["q1", 0],
      ["q2", 1],
      ["q3", 2],
      ["q4", 2],
    ]);
  });
});

describe("scaling", () => {
  it("rounds to the nearest 5", () => {
    expect(round5(247.5)).toBe(250);
    expect(round5(12)).toBe(10);
    expect(round5(13)).toBe(15);
  });

  it("scales to 495 and returns 0 when there are no questions", () => {
    expect(scaledScore(2, 2)).toBe(495);
    expect(scaledScore(0, 2)).toBe(0);
    expect(scaledScore(0, 0)).toBe(0);
  });
});

describe("scoreTest", () => {
  it("counts correct, wrong and blank answers", () => {
    const result = scoreTest(fixtureTest, { q1: "A", q2: "C", q3: "C" });
    expect(result).toEqual({
      correct: 2,
      wrong: 1,
      blank: 1,
      total: 4,
      listening: { correct: 1, total: 2, scaled: 250 },
      reading: { correct: 1, total: 2, scaled: 250 },
      totalScaled: 500,
      byPart: [
        { part: 1, correct: 1, total: 2 },
        { part: 5, correct: 1, total: 2 },
      ],
    });
  });

  it("gives 990 for a perfect run", () => {
    expect(scoreTest(fixtureTest, { q1: "A", q2: "B", q3: "C", q4: "D" }).totalScaled).toBe(990);
  });
});
