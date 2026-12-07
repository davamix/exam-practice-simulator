import { describe, expect, it } from 'vitest';
import { drawTest } from '../../src/core/draw.ts';
import type { TestQuestion } from '../../src/core/draw.ts';
import { generatedFile, lighthouse } from '../fixtures/question-files.ts';
import { bankOf, deepFreeze, seeded, sequence } from './helpers.ts';

const ids = (test: readonly TestQuestion[]) => test.map(({ question }) => question.id);
const shownKeys = (test: readonly TestQuestion[]) => test.map(({ options }) => options.map((option) => option.key).join(''));

describe('drawTest', () => {
  it('gives every ordered pair of a bank of 3 the same chance', () => {
    // 6 evenly spread values for each of the 2 choices: 36 equally likely cases, so 6 for each of the 6 pairs.
    const bank = bankOf(generatedFile(3));
    const values = [1, 3, 5, 7, 9, 11].map((n) => n / 12);
    const counts = new Map<string, number>();
    for (const first of values) {
      for (const second of values) {
        // The zeros are for the options: only one of the questions has 5, and the others 4, so 7 are enough.
        const pair = ids(drawTest(bank, 2, sequence(first, second, ...Array<number>(7).fill(0)))).join(' ');
        counts.set(pair, (counts.get(pair) ?? 0) + 1);
      }
    }
    expect(Object.fromEntries(counts)).toEqual({
      'm01-q01 m01-q02': 6,
      'm01-q01 m01-q03': 6,
      'm01-q02 m01-q01': 6,
      'm01-q02 m01-q03': 6,
      'm01-q03 m01-q01': 6,
      'm01-q03 m01-q02': 6,
    });
  });

  it("shuffles the options of each question on their own, after the questions: the example's draw", () => {
    // In a shuffle, only zeros move the first item to the end, and only numbers close to 1 keep the order.
    const zeros = (count: number) => Array<number>(count).fill(0);
    const ones = (count: number) => Array<number>(count).fill(0.99);
    const random = sequence(0.5, 0.375, 0.8334, 0.25, ...zeros(5), ...ones(3), ...zeros(3), ...ones(4));
    const test = drawTest(bankOf(lighthouse()), 4, random);
    expect(ids(test)).toEqual(['m02-q02', 'm01-q01', 'm02-q03', 'm01-q02']);
    expect(shownKeys(test)).toEqual(['BCDEFA', 'ABCD', 'BCDA', 'ABCDE']);
    expect(random).toThrow('more than 19 random numbers used');
  });

  it("as long as the bank has every question once with all its options, and doesn't change the bank", () => {
    const bank = deepFreeze(bankOf(generatedFile(250)));
    const test = drawTest(bank, 250, seeded(1));
    expect(ids(test)).not.toEqual(bank.questions.map((question) => question.id));
    expect(new Set(test.map(({ question }) => question))).toEqual(new Set(bank.questions));
    for (const { question, options } of test) {
      expect(options).toHaveLength(question.options.length);
      expect(new Set(options)).toEqual(new Set(question.options));
    }
  });

  it.each([1, 2, 5])('of length %d has that many different questions', (length) => {
    expect(new Set(ids(drawTest(bankOf(lighthouse()), length, seeded(length)))).size).toBe(length);
  });
});
