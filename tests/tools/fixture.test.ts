import { expect, it } from 'vitest';
import lighthouse from '../fixtures/lighthouse.json' with { type: 'json' };

it("has the 5 questions of the specification's example, with their numbers of correct options", () => {
  const correct = lighthouse.questions.map((question) => [question.id, question.options.filter((option) => option.correct).length]);
  expect(correct).toEqual([['m01-q01', 1], ['m01-q02', 2], ['m02-q01', 1], ['m02-q02', 3], ['m02-q03', 1]]);
});
