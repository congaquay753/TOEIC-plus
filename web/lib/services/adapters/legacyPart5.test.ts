import { describe, expect, it } from "vitest";
import legacy from "@/data/legacy/part5-sample.json";
import type { LegacyPart5Item } from "@/lib/services/rawTypes";
import { adaptLegacyPart5 } from "./legacyPart5";

const items = legacy as unknown as LegacyPart5Item[];

describe("adaptLegacyPart5", () => {
  it("creates one group per legacy item", () => {
    const groups = adaptLegacyPart5(items);
    expect(groups).toHaveLength(8);
    expect(groups.every((g) => g.questions.length === 1)).toBe(true);
  });

  it("maps fields to the Question shape", () => {
    const [group] = adaptLegacyPart5(items);
    expect(group.id).toBe("g-p5-001");
    expect(group.questions[0]).toEqual({
      id: "p5-001",
      prompt: "The marketing team will ______ the new campaign launch until next Monday.",
      options: [
        { key: "A", text: "postpone" },
        { key: "B", text: "withdraw" },
        { key: "C", text: "consume" },
        { key: "D", text: "depart" },
      ],
      correct: "A",
      explanation: "Postpone có nghĩa là hoãn lại, phù hợp ngữ cảnh dời lịch ra mắt chiến dịch.",
      tag: "vocabulary_verb",
    });
  });

  it("keeps A-D order and skips missing option keys", () => {
    const [group] = adaptLegacyPart5([
      { id: "x", part: 5, question: "q", options: { C: "c", A: "a", B: "b" }, correct_option: "B" },
    ]);
    expect(group.questions[0].options.map((o) => o.key)).toEqual(["A", "B", "C"]);
  });
});
