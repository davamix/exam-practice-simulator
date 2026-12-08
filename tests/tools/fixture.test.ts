import { describe, expect, it } from 'vitest';
import { bankOf } from '../core/helpers.ts';
import lighthouse from '../fixtures/lighthouse.json' with { type: 'json' };
import { END, generatedFile, longTextsFile, markupFile } from '../fixtures/question-files.ts';

it("has the 5 questions of the specification's example, with their numbers of correct options", () => {
  const correct = lighthouse.questions.map((question) => [question.id, question.options.filter((option) => option.correct).length]);
  expect(correct).toEqual([['m01-q01', 1], ['m01-q02', 2], ['m02-q01', 1], ['m02-q02', 3], ['m02-q03', 1]]);
});

describe.each(['words', 'unbroken'] as const)('the file with long texts, as %s', (kind) => {
  it('has the lengths of NF-6, and every text is different and complete', () => {
    const { questions } = longTextsFile(kind);
    const stems = questions.map((question) => question.question);
    const options = questions.flatMap((question) => question.options.map((option) => option.text));
    const explanations = questions
      .flatMap((question) => [question.explanation, ...question.options.map((option) => option.explanation)])
      .filter((text) => text !== null);
    expect(new Set(stems.map((text) => text.length))).toEqual(new Set([700]));
    expect(new Set(options.map((text) => text.length))).toEqual(new Set([250]));
    expect(new Set(explanations.map((text) => text.length))).toEqual(new Set([800]));
    const all = [...stems, ...options, ...explanations];
    expect(new Set(all).size).toBe(all.length);
    expect(all.every((text) => text.endsWith(END))).toBe(true);
  });

  it('is a question file, and only with words does it have spaces', () => {
    bankOf(longTextsFile(kind));
    expect(/\s/.test(JSON.stringify(longTextsFile(kind)))).toBe(kind === 'words');
  });
});

it('the file of the speed tests has 250 different questions, each with the lengths of NF-6', () => {
  const { questions } = bankOf(generatedFile(250, longTextsFile('words')));
  expect(new Set(questions.map((question) => question.id)).size).toBe(250);
  for (const { stem, options, explanation } of questions) {
    expect(stem).toHaveLength(700);
    for (const option of options) expect(option.text).toHaveLength(250);
    const explanations = [explanation, ...options.map((option) => option.explanation)].filter((text) => text !== null);
    expect(explanations.length).toBeGreaterThan(0);
    for (const text of explanations) expect(text).toHaveLength(800);
  }
});

it('the file with markup is a question file', () => {
  expect(bankOf(markupFile()).questions).toHaveLength(5);
});
