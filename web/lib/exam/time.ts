import type { ExamState } from "./examReducer";

function mmss(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function msUntil(deadline: number): number {
  return Math.max(0, deadline - Date.now());
}

export function deadlineOf(state: ExamState): number {
  return state.startedAt + state.durationSec * 1000;
}

export function formatRemaining(ms: number): string {
  return mmss(Math.ceil(Math.max(0, ms) / 1000));
}

export function formatClock(seconds: number): string {
  return Number.isFinite(seconds) ? mmss(Math.floor(Math.max(0, seconds))) : "00:00";
}
