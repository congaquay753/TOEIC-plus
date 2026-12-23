import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createInitialState } from "./examReducer";
import { fixtureTest } from "./fixtures";
import { initExamState } from "./session";
import { clearExam, clearResult, loadExam, loadResult, saveExam, saveResult } from "./storage";

function memoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear: () => map.clear(),
    getItem: (k) => map.get(k) ?? null,
    key: (i) => [...map.keys()][i] ?? null,
    removeItem: (k) => void map.delete(k),
    setItem: (k, v) => void map.set(k, String(v)),
  };
}

beforeEach(() => vi.stubGlobal("localStorage", memoryStorage()));
afterEach(() => vi.unstubAllGlobals());

const state = createInitialState(fixtureTest, 1000);

describe("exam storage", () => {
  it("round-trips an exam state", () => {
    saveExam(state);
    expect(localStorage.getItem("exam:fx")).toContain('"version":1');
    expect(loadExam("fx")).toEqual(state);
  });

  it("returns null for missing, malformed, wrong-version or mismatched data", () => {
    expect(loadExam("fx")).toBeNull();
    localStorage.setItem("exam:fx", "{not json");
    expect(loadExam("fx")).toBeNull();
    localStorage.setItem("exam:fx", JSON.stringify({ version: 2, data: state }));
    expect(loadExam("fx")).toBeNull();
    localStorage.setItem("exam:fx", JSON.stringify({ version: 1, data: { ...state, testId: "other" } }));
    expect(loadExam("fx")).toBeNull();
  });

  it("returns null when durationSec is missing", () => {
    const rest: Partial<typeof state> = { ...state };
    delete rest.durationSec;
    localStorage.setItem("exam:fx", JSON.stringify({ version: 1, data: rest }));
    expect(loadExam("fx")).toBeNull();
  });

  it("clears an exam", () => {
    saveExam(state);
    clearExam("fx");
    expect(loadExam("fx")).toBeNull();
  });

  it("round-trips and clears a result", () => {
    const result = { testId: "fx", answers: { q1: "A" as const }, submittedAt: 2000 };
    saveResult(result);
    expect(loadResult("fx")).toEqual(result);
    clearResult("fx");
    expect(loadResult("fx")).toBeNull();
  });

  it("does not throw when localStorage is unavailable", () => {
    vi.stubGlobal("localStorage", undefined);
    expect(() => saveExam(state)).not.toThrow();
    expect(loadExam("fx")).toBeNull();
  });
});

describe("initExamState", () => {
  it("resumes a saved in-progress session", () => {
    const saved = { ...state, answers: { q1: "A" as const }, groupIndex: 2 };
    saveExam(saved);
    expect(initExamState(fixtureTest)).toEqual(saved);
  });

  it("starts fresh when the saved session is submitted or has a different shape", () => {
    saveExam({ ...state, status: "submitted" });
    expect(initExamState(fixtureTest).answers).toEqual({});
    saveExam({ ...state, groupCount: 99, answers: { q1: "A" } });
    expect(initExamState(fixtureTest).answers).toEqual({});
  });
});
