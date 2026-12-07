// The test length (rule 4).
import type { QuestionBank } from './question-file.ts';

/** The length after an import, when the bank has enough questions. */
const USUAL_LENGTH = 65;

/** 65, or the size of the bank if that is smaller (rule 4). */
export function defaultTestLength(bank: QuestionBank): number {
  return Math.min(USUAL_LENGTH, bank.questions.length);
}

/** The test length the user typed, or null when rule 4 doesn't allow it. The allowed range is 1 to the bank's size. */
export function parseTestLength(entry: string, bank: QuestionBank): number | null {
  const digits = entry.trim();
  // Number() alone would also accept "1e1", "4.0", "0x10" and an empty entry.
  if (!/^[0-9]+$/.test(digits)) return null;
  const length = Number(digits);
  return length >= 1 && length <= bank.questions.length ? length : null;
}
