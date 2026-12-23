import type { Test } from "@/types/test";
import { createInitialState, type ExamState } from "./examReducer";
import { flattenGroups } from "./questions";
import { loadExam } from "./storage";

/** Used as the useReducer initializer in ExamPlayer (client only). */
export function initExamState(test: Test): ExamState {
  const saved = loadExam(test.id);
  if (saved && saved.status === "in_progress" && saved.groupCount === flattenGroups(test).length) return saved;
  return createInitialState(test, Date.now());
}
