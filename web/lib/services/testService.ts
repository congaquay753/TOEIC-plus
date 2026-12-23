// Data access for tests. Today it reads local JSON; to switch to the Rust/Axum API,
// replace the bodies of getTests/getTest with fetch() calls that return the same types.
import indexData from "@/data/tests/index.json";
import demoTest1 from "@/data/tests/demo-test-1.json";
import legacyPart5 from "@/data/legacy/part5-sample.json";
import type { Part, Test, TestSummary } from "@/types/test";
import type { LegacyPart5Item, RawPart, RawTest } from "./rawTypes";
import { adaptLegacyPart5 } from "./adapters/legacyPart5";

const SUMMARIES = indexData as unknown as TestSummary[];
const RAW_TESTS: Record<string, RawTest> = {
  "demo-test-1": demoTest1 as unknown as RawTest,
};
const LEGACY_PART5 = adaptLegacyPart5(legacyPart5 as unknown as LegacyPart5Item[]);

function buildParts(rawParts: RawPart[]): Part[] {
  let n = 0;
  return rawParts.map((raw) => {
    const groups = "source" in raw ? LEGACY_PART5 : raw.groups;
    return {
      part: raw.part,
      title: raw.title,
      skill: raw.skill,
      groups: groups.map((g) => ({ ...g, questions: g.questions.map((q) => ({ ...q, number: ++n })) })),
    };
  });
}

export async function getTests(): Promise<TestSummary[]> {
  return SUMMARIES;
}

export async function getTest(id: string): Promise<Test | null> {
  const summary = SUMMARIES.find((t) => t.id === id);
  if (!summary) return null;
  const raw = RAW_TESTS[id];
  if (!summary.available || !raw) return { ...summary, available: false, parts: [] };
  return { ...summary, demo: raw.demo, parts: buildParts(raw.parts) };
}
