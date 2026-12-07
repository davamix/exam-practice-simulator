// Marking and the score (rules 5 and 6).
import type { TestQuestion } from './draw.ts';
import { correctKeys } from './question-file.ts';
import type { TestSession } from './test-session.ts';

export interface FailedQuestion extends TestQuestion {
  /** The source keys the user selected. */
  readonly answer: ReadonlySet<string>;
}

export interface TestResult {
  readonly correctCount: number;
  readonly testLength: number;
  readonly percentage: number;
  /** In the order of the test (RV-2). */
  readonly failed: readonly FailedQuestion[];
}

/** Rule 6, with halves rounded up. */
export function percentage(correctCount: number, testLength: number): number {
  // Dividing first would give 57 for 23 of 40, which is exactly 57.5%: the quotient's error takes it below the half.
  return Math.round((correctCount * 100) / testLength);
}

/** Marks a test with the selections it has now. */
export function markTest(session: TestSession): TestResult {
  const testLength = session.questions.length;
  const failed = session.questions
    .map((question, index) => ({ ...question, answer: session.selections[index]! }))
    .filter(({ question, answer }) => !isCorrectSet(answer, correctKeys(question)));
  const correctCount = testLength - failed.length;
  return { correctCount, testLength, percentage: percentage(correctCount, testLength), failed };
}

/** Rule 5: exactly the correct set, with nothing missing and nothing more. */
function isCorrectSet(answer: ReadonlySet<string>, correct: readonly string[]): boolean {
  return answer.size === correct.length && correct.every((key) => answer.has(key));
}
