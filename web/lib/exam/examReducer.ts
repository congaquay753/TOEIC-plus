import type { OptionKey, Test } from "@/types/test";
import { flattenGroups } from "./questions";

export interface ExamState {
  testId: string;
  answers: Record<string, OptionKey>;
  flagged: string[];
  groupIndex: number;
  groupCount: number;
  startedAt: number;
  durationSec: number;
  status: "in_progress" | "submitted";
}

export type ExamAction =
  | { type: "SELECT"; questionId: string; option: OptionKey }
  | { type: "TOGGLE_FLAG"; questionId: string }
  | { type: "GO_TO_GROUP"; index: number }
  | { type: "NEXT" }
  | { type: "PREV" }
  | { type: "SUBMIT" }
  | { type: "RESET"; now: number };

export function createInitialState(test: Test, now: number): ExamState {
  return {
    testId: test.id,
    answers: {},
    flagged: [],
    groupIndex: 0,
    groupCount: flattenGroups(test).length,
    startedAt: now,
    durationSec: test.durationMinutes * 60,
    status: "in_progress",
  };
}

function clampIndex(index: number, count: number): number {
  return Math.min(Math.max(index, 0), Math.max(count - 1, 0));
}

export function examReducer(state: ExamState, action: ExamAction): ExamState {
  switch (action.type) {
    case "SELECT":
      if (state.status !== "in_progress") return state;
      return { ...state, answers: { ...state.answers, [action.questionId]: action.option } };
    case "TOGGLE_FLAG":
      return {
        ...state,
        flagged: state.flagged.includes(action.questionId)
          ? state.flagged.filter((id) => id !== action.questionId)
          : [...state.flagged, action.questionId],
      };
    case "GO_TO_GROUP":
      return { ...state, groupIndex: clampIndex(action.index, state.groupCount) };
    case "NEXT":
      return { ...state, groupIndex: clampIndex(state.groupIndex + 1, state.groupCount) };
    case "PREV":
      return { ...state, groupIndex: clampIndex(state.groupIndex - 1, state.groupCount) };
    case "SUBMIT":
      return { ...state, status: "submitted" };
    case "RESET":
      return { ...state, answers: {}, flagged: [], groupIndex: 0, startedAt: action.now, status: "in_progress" };
  }
}
