import { describe, expect, it } from 'vitest';
import { defaultTestLength, parseTestLength } from '../../src/core/test-length.ts';
import { generatedFile, lighthouse } from '../fixtures/question-files.ts';
import { bankOf } from './helpers.ts';

describe('defaultTestLength', () => {
  it.each([[250, 65], [66, 65], [65, 65], [64, 64], [1, 1]])('for a bank of %d is %d', (size, length) => {
    expect(defaultTestLength(bankOf(generatedFile(size)))).toBe(length);
  });

  it('for the example is 5', () => {
    expect(defaultTestLength(bankOf(lighthouse()))).toBe(5);
  });
});

describe('parseTestLength, with a bank of 250', () => {
  const bank = bankOf(generatedFile(250));

  it.each([['1', 1], ['65', 65], ['250', 250], [' 1', 1], ['250  ', 250], ['\t12 ', 12]])('allows %j', (entry, length) => {
    expect(parseTestLength(entry, bank)).toBe(length);
  });

  it.each(['0', '251', '1000', '9'.repeat(400)])('refuses a number out of the range: %j', (entry) => {
    expect(parseTestLength(entry, bank)).toBeNull();
  });

  it.each(['', '  ', '-3', '+3', '4.0', '4,0', '4.', '1e1', '0x10', '1 2', 'four', '4 questions', '٤', 'NaN'])(
    "refuses an entry that isn't only digits: %j",
    (entry) => {
      expect(parseTestLength(entry, bank)).toBeNull();
    },
  );
});
