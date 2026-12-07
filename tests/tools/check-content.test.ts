import { describe, expect, it } from 'vitest';
import { findContent, textsOf } from '../../scripts/check-content.ts';
import lighthouse from '../fixtures/lighthouse.json' with { type: 'json' };

// The fixture plays the part of a real question file here.
const texts = textsOf(lighthouse);
const check = (content: string, path = 'docs/notes.md') => findContent([{ path, content }], texts);

describe('textsOf', () => {
  it('takes every stem, option and explanation, with the ID of its question', () => {
    // 5 stems, 23 options, 7 explanations of options and 3 of whole questions.
    expect(texts).toHaveLength(5 + 23 + 7 + 3);
    expect(texts).toContainEqual({ id: 'm01-q01', text: 'When does the keeper light the lamp?' });
    expect(texts).toContainEqual({ id: 'm02-q02', text: 'What the keeper had for lunch' });
    expect(texts).toContainEqual({ id: 'm02-q01', text: 'Fog is when the keeper is needed most.' });
    expect(texts).toContainEqual({ id: 'm01-q02', text: lighthouse.questions[1]?.explanation });
  });

  it.each([[null], [[]], [{}], [{ questions: [] }], [{ questions: [{ id: 'm01-q01' }] }]])('refuses what is not a question file: %j', (file) => {
    expect(() => textsOf(file)).toThrow('not a question file');
  });
});

describe('findContent', () => {
  it('finds a whole stem', () => {
    expect(check('Someone asked: "When does the keeper light the lamp?"')).toEqual([
      { path: 'docs/notes.md', problem: 'has text from question m01-q01' },
    ]);
  });

  it('finds 6 words of an explanation, whatever the case, the punctuation and the line breaks', () => {
    expect(check('x SHIPS, need\n  the light; from — The y')).toEqual([
      { path: 'docs/notes.md', problem: 'has text from question m01-q01' },
    ]);
  });

  it('finds an option of exactly 6 words, alone in a file', () => {
    expect(check('What the keeper had for lunch')).toEqual([{ path: 'docs/notes.md', problem: 'has text from question m02-q02' }]);
  });

  it('accepts 5 words', () => {
    expect(check('x ships need the light from y')).toEqual([]);
  });

  it('accepts the words of a short option', () => {
    expect(check('At noon, at sunset, at midnight')).toEqual([]);
  });

  it('names each question once for each file', () => {
    const stem = 'When does the keeper light the lamp?';
    expect(check(`${stem} ${stem} Which entries belong in the fog log?`)).toEqual([
      { path: 'docs/notes.md', problem: 'has text from question m01-q01' },
      { path: 'docs/notes.md', problem: 'has text from question m02-q02' },
    ]);
  });

  it.each(['questions/Some course.json', 'Questions/notes.txt'])('refuses the file %s, whatever it holds', (path) => {
    expect(findContent([{ path, content: 'nothing' }], [])).toEqual([{ path, problem: 'is in the questions folder' }]);
  });

  it('accepts a file whose name only looks like the folder', () => {
    expect(findContent([{ path: 'docs/questions/a.md', content: '' }, { path: 'questions.md', content: '' }], [])).toEqual([]);
  });
});
