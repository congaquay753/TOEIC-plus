export type OptionKey = "A" | "B" | "C" | "D";
export type PartNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7;
export type Skill = "listening" | "reading";

export interface Media {
  audio?: string; // path under /public, e.g. "/media/sample_audio.mp3"
  image?: string;
}

export interface Option {
  key: OptionKey;
  text?: string;
}

export interface Question {
  id: string;
  number: number; // 1..n across the whole test
  prompt?: string;
  options: Option[]; // 3 (Part 2) or 4
  correct: OptionKey;
  explanation?: string;
  tag?: string;
  media?: Media;
}

export interface QuestionGroup {
  id: string;
  media?: Media; // shared by every question in the group
  passage?: string; // reading text for Part 6/7
  questions: Question[];
}

export interface Part {
  part: PartNumber;
  title: string;
  skill: Skill;
  groups: QuestionGroup[];
}

export interface TestSummary {
  id: string;
  title: string;
  collection: string;
  durationMinutes: number;
  questionCount: number;
  available: boolean;
}

export interface Test extends TestSummary {
  parts: Part[];
  demo?: boolean;
}
