import { describe, expect, it } from 'vitest';
import { markTest, percentage } from '../../src/core/marking.ts';
import type { TestSession } from '../../src/core/test-session.ts';
import { lighthouse } from '../fixtures/question-files.ts';
import { bankOf, deepFreeze } from './helpers.ts';

const bank = bankOf(lighthouse());

/**
 * A test of the example's questions with these answers, such as `{ 'm01-q02': 'CA' }`, in this order. The options are
 * shown from the last to the first.
 */
function answered(answers: Record<string, string>): TestSession {
  const questions = Object.keys(answers).map((id) => {
    const question = bank.questions.find((candidate) => candidate.id === id)!;
    return { question, options: question.options.toReversed() };
  });
  const selections = Object.values(answers).map((keys) => new Set(keys));
  return deepFreeze({ questions, selections, current: questions.length - 1, finalReached: true });
}

describe('percentage', () => {
  it.each([
    [3, 4, 75],
    [2, 3, 67],
    [1, 8, 13],
    [23, 40, 58],
    [1, 3, 33],
    [0, 65, 0],
    [65, 65, 100],
    [0, 1, 0],
    [1, 1, 100],
    [247, 248, 100],
  ])('of %d of %d is %d', (correctCount, testLength, expected) => {
    expect(percentage(correctCount, testLength)).toBe(expected);
  });

  it('is the one of whole-number arithmetic for every score of every length up to 250', () => {
    const different: string[] = [];
    for (let length = 1; length <= 250; length++) {
      for (let count = 0; count <= length; count++) {
        // round(100c / l), with halves up, is the whole part of (200c + l) / 2l. The remainder makes the division exact.
        const numerator = 200 * count + length;
        const expected = (numerator - (numerator % (2 * length))) / (2 * length);
        if (percentage(count, length) !== expected) different.push(`${count} of ${length}`);
      }
    }
    expect(different).toEqual([]);
  });
});

describe('markTest', () => {
  const isCorrect = (id: string, answer: string) => markTest(answered({ [id]: answer })).correctCount === 1;

  it('accepts exactly the correct set, in any order of selection', () => {
    expect(isCorrect('m01-q01', 'B')).toBe(true);
    expect(['AC', 'CA'].map((answer) => isCorrect('m01-q02', answer))).toEqual([true, true]);
    expect(['ABD', 'ADB', 'BAD', 'BDA', 'DAB', 'DBA'].every((answer) => isCorrect('m02-q02', answer))).toBe(true);
  });

  it.each([
    ['another option', 'm01-q01', 'A'],
    ['one option replaced', 'm02-q02', 'ABC'],
    ['every option replaced', 'm02-q02', 'CEF'],
    ['one option missing', 'm02-q02', 'AB'],
    ['one option more', 'm01-q02', 'ACB'],
    ['nothing selected', 'm01-q01', ''],
  ])('fails a question with %s', (_, id, answer) => {
    expect(isCorrect(id, answer)).toBe(false);
  });

  it('gives the score of the example, and its failed question with the order shown and the answer', () => {
    const session = answered({ 'm02-q02': 'ABC', 'm01-q01': 'B', 'm02-q03': 'A', 'm01-q02': 'CA' });
    const { question, options } = session.questions[0]!;
    expect(question.id).toBe('m02-q02');
    expect(options.map((option) => option.key).join('')).toBe('FEDCBA');
    expect(markTest(session)).toStrictEqual({
      correctCount: 3,
      testLength: 4,
      percentage: 75,
      failed: [{ question, options, answer: new Set('ABC') }],
    });
  });

  it('lists the failed questions in the order of the test', () => {
    const result = markTest(answered({ 'm02-q03': 'B', 'm01-q02': 'AC', 'm02-q02': 'DEF', 'm01-q01': 'D', 'm02-q01': 'A' }));
    expect(result).toMatchObject({ correctCount: 2, testLength: 5, percentage: 40 });
    expect(result.failed.map(({ question, answer }) => [question.id, [...answer].join('')])).toEqual([
      ['m02-q03', 'B'],
      ['m02-q02', 'DEF'],
      ['m01-q01', 'D'],
    ]);
  });

  it('lists no question when none failed', () => {
    expect(markTest(answered({ 'm01-q01': 'B', 'm02-q01': 'A' }))).toStrictEqual({
      correctCount: 2, testLength: 2, percentage: 100, failed: [],
    });
  });
});
