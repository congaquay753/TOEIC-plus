import { describe, expect, it } from "vitest";
import { getTest, getTests } from "./testService";

describe("testService", () => {
  it("lists all test summaries", async () => {
    const tests = await getTests();
    expect(tests.map((t) => t.id)).toEqual(["demo-test-1", "bo-2025-de-1", "bo-2025-de-2", "bo-2024-de-1"]);
  });

  it("returns null for an unknown id", async () => {
    expect(await getTest("nope")).toBeNull();
  });

  it("returns an unavailable test with no parts", async () => {
    const test = await getTest("bo-2025-de-1");
    expect(test).toMatchObject({ id: "bo-2025-de-1", available: false, parts: [] });
  });

  it("assembles the demo test with legacy Part 5 merged in", async () => {
    const test = await getTest("demo-test-1");
    expect(test?.demo).toBe(true);
    expect(test?.parts.map((p) => p.part)).toEqual([1, 2, 3, 5, 7]);
    const part5 = test!.parts.find((p) => p.part === 5)!;
    expect(part5.groups).toHaveLength(8);
    expect(part5.groups[0].questions[0]).toMatchObject({ id: "p5-001", number: 9 });
  });

  it("numbers questions 1..n and matches questionCount for every available test", async () => {
    for (const summary of await getTests()) {
      if (!summary.available) continue;
      const test = (await getTest(summary.id))!;
      const numbers = test.parts.flatMap((p) => p.groups.flatMap((g) => g.questions.map((q) => q.number)));
      expect(numbers).toEqual(Array.from({ length: summary.questionCount }, (_, i) => i + 1));
    }
  });
});
