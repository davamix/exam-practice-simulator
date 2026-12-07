import { readQuestionFile } from '../../src/core/question-file.ts';
import type { QuestionBank } from '../../src/core/question-file.ts';
import type { RandomSource } from '../../src/core/shuffle.ts';

/** The question bank of a file that the import check must accept. */
export function bankOf(file: unknown): QuestionBank {
  const result = readQuestionFile(JSON.stringify(file));
  if (!result.ok) throw new Error(`refused: ${JSON.stringify(result.problem)}`);
  return result.bank;
}

/** A random source that returns these numbers, in order, and fails when it runs out. */
export function sequence(...numbers: number[]): RandomSource {
  let next = 0;
  return () => {
    const number = numbers[next++];
    if (number === undefined) throw new Error(`more than ${numbers.length} random numbers used`);
    return number;
  };
}

/** A random source that always gives the same numbers for the same seed. */
export function seeded(seed: number): RandomSource {
  // Mulberry32: small, and even enough for tests.
  let state = seed | 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), state | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 2 ** 32;
  };
}

/** Freezes a value and everything in it, so that code that changes it throws. */
export function deepFreeze<T>(value: T): T {
  if (typeof value !== 'object' || value === null || Object.isFrozen(value)) return value;
  if (value instanceof Set) {
    // Object.freeze doesn't stop a set from changing: its items aren't properties.
    const refuse = () => {
      throw new TypeError('a frozen set was changed');
    };
    for (const method of ['add', 'delete', 'clear']) Object.defineProperty(value, method, { value: refuse });
    value.forEach(deepFreeze);
  }
  Object.freeze(value);
  Object.values(value).forEach(deepFreeze);
  return value;
}
