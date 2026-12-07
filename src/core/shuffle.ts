/** Returns a number from 0 (included) to 1 (excluded), like Math.random. */
export type RandomSource = () => number;

/** A new array with the same items in random order. Every order is equally likely. The input isn't changed. */
export function shuffle<T>(items: readonly T[], random: RandomSource): T[] {
  // Fisher–Yates: each position, from the last, takes one of the items not placed yet.
  const result = [...items];
  for (let last = result.length - 1; last > 0; last--) {
    const chosen = Math.floor(random() * (last + 1));
    [result[last], result[chosen]] = [result[chosen]!, result[last]!];
  }
  return result;
}
