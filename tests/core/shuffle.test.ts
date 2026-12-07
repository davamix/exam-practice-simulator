import { describe, expect, it } from 'vitest';
import { shuffle } from '../../src/core/shuffle.ts';

/** A random source that returns these numbers, in order, and fails when it runs out. */
function sequence(...numbers: number[]) {
  let next = 0;
  return () => {
    const number = numbers[next++];
    if (number === undefined) throw new Error(`more than ${numbers.length} random numbers used`);
    return number;
  };
}

describe('shuffle', () => {
  it('gives every order of 3 items the same chance', () => {
    // 6 evenly spread values for each of the 2 choices: 36 equally likely cases, so 6 for each of the 6 orders.
    const values = [1, 3, 5, 7, 9, 11].map((n) => n / 12);
    const counts = new Map<string, number>();
    for (const first of values) {
      for (const second of values) {
        const order = shuffle(['a', 'b', 'c'], sequence(first, second)).join('');
        counts.set(order, (counts.get(order) ?? 0) + 1);
      }
    }
    expect(Object.fromEntries(counts)).toEqual({ abc: 6, acb: 6, bac: 6, bca: 6, cab: 6, cba: 6 });
  });

  it.each([0, 0.5, 1 - Number.EPSILON])('keeps every item when the random source always gives %d', (value) => {
    const items = [1, 2, 3, 4, 5, 6, 7];
    expect(shuffle(items, () => value).sort()).toEqual(items);
  });

  it("doesn't change its input", () => {
    const items = ['a', 'b', 'c'];
    shuffle(items, () => 0);
    expect(items).toEqual(['a', 'b', 'c']);
  });

  it('handles 0 and 1 items', () => {
    expect(shuffle([], () => 0)).toEqual([]);
    expect(shuffle(['a'], () => 0)).toEqual(['a']);
  });
});
