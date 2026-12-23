import { afterEach, describe, expect, it, vi } from "vitest";
import { deadlineOf, formatClock, formatRemaining, msUntil } from "./time";
import { createInitialState } from "./examReducer";
import { fixtureTest } from "./fixtures";

afterEach(() => vi.useRealTimers());

describe("time helpers", () => {
  it("formats remaining time rounding up to whole seconds", () => {
    expect(formatRemaining(0)).toBe("00:00");
    expect(formatRemaining(500)).toBe("00:01");
    expect(formatRemaining(65_000)).toBe("01:05");
    expect(formatRemaining(1_200_000)).toBe("20:00");
  });

  it("formats audio clock rounding down and guards NaN", () => {
    expect(formatClock(65.9)).toBe("01:05");
    expect(formatClock(Number.NaN)).toBe("00:00");
    expect(formatClock(Number.POSITIVE_INFINITY)).toBe("00:00");
  });

  it("computes the deadline and time left, never negative", () => {
    const state = createInitialState(fixtureTest, 1000);
    expect(deadlineOf(state)).toBe(601_000);
    vi.useFakeTimers();
    vi.setSystemTime(600_000);
    expect(msUntil(601_000)).toBe(1000);
    vi.setSystemTime(700_000);
    expect(msUntil(601_000)).toBe(0);
  });
});
