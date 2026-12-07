// The draw of a test (rules 2 and 3).
import type { Option, Question, QuestionBank } from './question-file.ts';
import { shuffle } from './shuffle.ts';
import type { RandomSource } from './shuffle.ts';

export interface TestQuestion {
  readonly question: Question;
  /** The question's options, in the order shown until the review ends (rule 3). */
  readonly options: readonly Option[];
}

/** A new test: `length` different questions of the bank in random order, each with its options in random order. */
export function drawTest(bank: QuestionBank, length: number, random: RandomSource): readonly TestQuestion[] {
  return shuffle(bank.questions, random)
    .slice(0, length)
    .map((question) => ({ question, options: shuffle(question.options, random) }));
}
