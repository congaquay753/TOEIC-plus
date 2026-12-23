import type { OptionKey, PartNumber, Skill, Test } from "@/types/test";
import { flattenQuestions } from "./questions";

export interface SkillScore {
  correct: number;
  total: number;
  scaled: number;
}

export interface PartScore {
  part: PartNumber;
  correct: number;
  total: number;
}

export interface ScoreResult {
  correct: number;
  wrong: number;
  blank: number;
  total: number;
  listening: SkillScore;
  reading: SkillScore;
  totalScaled: number;
  byPart: PartScore[];
}

export function round5(n: number): number {
  return Math.round(n / 5) * 5;
}

/** Linear approximation, NOT the official ETS conversion table. */
export function scaledScore(correct: number, total: number): number {
  return total === 0 ? 0 : round5((correct / total) * 495);
}

export function scoreTest(test: Test, answers: Record<string, OptionKey>): ScoreResult {
  let correct = 0;
  let wrong = 0;
  let blank = 0;
  const skills: Record<Skill, { correct: number; total: number }> = {
    listening: { correct: 0, total: 0 },
    reading: { correct: 0, total: 0 },
  };
  const parts = new Map<PartNumber, { correct: number; total: number }>();
  const questions = flattenQuestions(test);

  for (const { question, part } of questions) {
    const answer = answers[question.id];
    const ok = answer === question.correct;
    if (answer === undefined) blank++;
    else if (ok) correct++;
    else wrong++;

    skills[part.skill].total++;
    if (ok) skills[part.skill].correct++;

    const p = parts.get(part.part) ?? { correct: 0, total: 0 };
    p.total++;
    if (ok) p.correct++;
    parts.set(part.part, p);
  }

  const listening = { ...skills.listening, scaled: scaledScore(skills.listening.correct, skills.listening.total) };
  const reading = { ...skills.reading, scaled: scaledScore(skills.reading.correct, skills.reading.total) };

  return {
    correct,
    wrong,
    blank,
    total: questions.length,
    listening,
    reading,
    totalScaled: listening.scaled + reading.scaled,
    byPart: [...parts].map(([part, v]) => ({ part, ...v })),
  };
}
