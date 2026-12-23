import { describe, expect, it } from "vitest";
import { createInitialState, examReducer, type ExamState } from "./examReducer";
import { fixtureTest } from "./fixtures";

const base = createInitialState(fixtureTest, 1000);

describe("examReducer", () => {
  it("creates the initial state", () => {
    expect(base).toEqual({
      testId: "fx",
      answers: {},
      flagged: [],
      groupIndex: 0,
      groupCount: 3,
      startedAt: 1000,
      durationSec: 600,
      status: "in_progress",
    });
  });

  it("selects and changes an answer", () => {
    let s = examReducer(base, { type: "SELECT", questionId: "q1", option: "A" });
    s = examReducer(s, { type: "SELECT", questionId: "q1", option: "B" });
    expect(s.answers).toEqual({ q1: "B" });
  });

  it("ignores selections after submit", () => {
    const submitted = examReducer(base, { type: "SUBMIT" });
    expect(submitted.status).toBe("submitted");
    expect(examReducer(submitted, { type: "SELECT", questionId: "q1", option: "A" }).answers).toEqual({});
  });

  it("toggles flags", () => {
    let s = examReducer(base, { type: "TOGGLE_FLAG", questionId: "q2" });
    expect(s.flagged).toEqual(["q2"]);
    s = examReducer(s, { type: "TOGGLE_FLAG", questionId: "q2" });
    expect(s.flagged).toEqual([]);
  });

  it("moves between groups within bounds", () => {
    let s: ExamState = examReducer(base, { type: "PREV" });
    expect(s.groupIndex).toBe(0);
    s = examReducer(s, { type: "NEXT" });
    s = examReducer(s, { type: "NEXT" });
    s = examReducer(s, { type: "NEXT" });
    expect(s.groupIndex).toBe(2);
    expect(examReducer(s, { type: "GO_TO_GROUP", index: 99 }).groupIndex).toBe(2);
    expect(examReducer(s, { type: "GO_TO_GROUP", index: -5 }).groupIndex).toBe(0);
    expect(examReducer(s, { type: "GO_TO_GROUP", index: 1 }).groupIndex).toBe(1);
  });

  it("resets the session", () => {
    let s = examReducer(base, { type: "SELECT", questionId: "q1", option: "A" });
    s = examReducer(s, { type: "TOGGLE_FLAG", questionId: "q1" });
    s = examReducer(s, { type: "NEXT" });
    s = examReducer(s, { type: "SUBMIT" });
    expect(examReducer(s, { type: "RESET", now: 5000 })).toEqual({ ...base, startedAt: 5000 });
  });
});
