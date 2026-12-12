import law from "@/data/questions/law.json";
import accounting from "@/data/questions/accounting.json";
import programming from "@/data/questions/programming.json";
import it from "@/data/questions/it.json";
import networking from "@/data/questions/networking.json";

export type McqQuestion = {
  id: string;
  topic: string;
  level: 1 | 2 | 3;
  type: "mcq";
  prompt: string;
  choices: string[];
  answer: number;
  explanation: string;
};
export type RevealQuestion = {
  id: string;
  topic: string;
  level: 1 | 2 | 3;
  type: "reveal";
  prompt: string;
  answer: string;
  explanation: string;
};
export type Question = McqQuestion | RevealQuestion;

const BANKS: Record<string, Question[]> = {
  law: law.questions as Question[],
  accounting: accounting.questions as Question[],
  programming: programming.questions as Question[],
  it: it.questions as Question[],
  networking: networking.questions as Question[],
};

/** Server-side only (build time). Clients fetch /q/<subject>.json instead. */
export function questionsFor(subject: string): Question[] {
  return BANKS[subject] ?? [];
}

/** Compact id -> [subject, topic] index used by client stats. */
export type QIndex = Record<string, [string, string]>;
export function questionIndex(subjects?: string[]): QIndex {
  const out: QIndex = {};
  for (const [s, qs] of Object.entries(BANKS)) {
    if (subjects && !subjects.includes(s)) continue;
    for (const q of qs) out[q.id] = [s, q.topic];
  }
  return out;
}

export function totalQuestions(): number {
  return Object.values(BANKS).reduce((n, qs) => n + qs.length, 0);
}
