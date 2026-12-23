import type { OptionKey } from "@/types/test";
import type { ExamState } from "./examReducer";

const VERSION = 1;

export interface StoredResult {
  testId: string;
  answers: Record<string, OptionKey>;
  submittedAt: number;
}

function store(): Storage | null {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

function read(key: string): unknown {
  try {
    const raw = store()?.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { version?: unknown; data?: unknown };
    return parsed.version === VERSION ? parsed.data ?? null : null;
  } catch {
    return null;
  }
}

function write(key: string, data: unknown): void {
  try {
    store()?.setItem(key, JSON.stringify({ version: VERSION, data }));
  } catch {
    // storage full or blocked: the session continues in memory only
  }
}

function remove(key: string): void {
  try {
    store()?.removeItem(key);
  } catch {
    // ignore
  }
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null;
}

export function loadExam(testId: string): ExamState | null {
  const data = read(`exam:${testId}`);
  if (!isRecord(data) || data.testId !== testId) return null;
  if (!isRecord(data.answers) || !Array.isArray(data.flagged)) return null;
  if (typeof data.startedAt !== "number" || typeof data.groupIndex !== "number") return null;
  if (typeof data.durationSec !== "number" || typeof data.groupCount !== "number") return null;
  if (data.status !== "in_progress" && data.status !== "submitted") return null;
  return data as unknown as ExamState;
}

export function saveExam(state: ExamState): void {
  write(`exam:${state.testId}`, state);
}

export function clearExam(testId: string): void {
  remove(`exam:${testId}`);
}

export function loadResult(testId: string): StoredResult | null {
  const data = read(`result:${testId}`);
  if (!isRecord(data) || data.testId !== testId || !isRecord(data.answers)) return null;
  return data as unknown as StoredResult;
}

export function saveResult(result: StoredResult): void {
  write(`result:${result.testId}`, result);
}

export function clearResult(testId: string): void {
  remove(`result:${testId}`);
}
