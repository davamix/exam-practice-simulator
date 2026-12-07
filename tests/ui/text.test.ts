// The wording can change freely. These tests write only the words that they are about (P3-D13).
import { describe, expect, it } from 'vitest';
import type { FieldName, FileRule, ImportProblem, Place } from '../../src/core/question-file.ts';
import { problemText, text } from '../../src/ui/text.ts';
import { bankOf } from '../core/helpers.ts';
import { generatedFile, lighthouse, markupFile } from '../fixtures/question-files.ts';

/** Every rule, with a field that can break it. The type check fails when one is missing. */
const fields: Record<FileRule, FieldName | null> = {
  object: null,
  array: 'options',
  text: 'lesson',
  'text-or-null': 'explanation',
  integer: 'version',
  'positive-integer': 'module',
  boolean: 'correct',
  unique: 'id',
  'enough-questions': 'questions',
  'enough-options': 'options',
  'has-correct': 'options',
};
const rules = Object.keys(fields) as FileRule[];

function broken(
  rule: FileRule, place: { question?: Place; option?: Place } = {}, field: FieldName | null = fields[rule],
): ImportProblem {
  return { kind: 'broken-rule', rule, field, question: place.question ?? null, option: place.option ?? null };
}

const named = { question: { position: 7, name: 'm01-q02' }, option: { position: 9, name: 'B' } };
const unnamed = { question: { position: 7, name: null }, option: { position: 9, name: null } };

describe('the text of a refused file', () => {
  it('is different for each kind of problem, and for each rule', () => {
    const problems: ImportProblem[] = [
      { kind: 'unreadable' },
      { kind: 'not-json' },
      { kind: 'unsupported-version', version: 2 },
      // The same field in all of them: the texts must differ by more than its name.
      ...rules.map((rule) => broken(rule, {}, 'options')),
    ];
    expect(new Set(problems.map(problemText)).size).toBe(problems.length);
  });

  it("says the file's version, and then the one that the app supports", () => {
    expect(problemText({ kind: 'unsupported-version', version: 27 })).toMatch(/version 27\b.*\bversion 1\b/);
  });

  it.each(['array', 'text', 'text-or-null', 'integer', 'positive-integer', 'boolean'] as const)(
    'names the field that breaks the rule %j', (rule) => {
      expect(problemText(broken(rule))).toContain(`“${fields[rule]}”`);
      expect(problemText(broken(rule, named))).toContain(`“${fields[rule]}”`);
    },
  );

  it('says whether an ID or a key is repeated', () => {
    expect(problemText(broken('unique', { question: named.question }, 'id'))).toMatch(/question has the same ID/);
    expect(problemText(broken('unique', named, 'key'))).toMatch(/option has the same key/);
  });

  it.each(rules)('names the question by its ID, or by its position when it has none: %s', (rule) => {
    const withId = problemText(broken(rule, { question: named.question }));
    expect(withId).toContain('Question m01-q02');
    expect(withId).not.toContain('7');
    expect(withId).not.toContain('option B');
    expect(problemText(broken(rule, { question: unnamed.question }))).toContain('Question 7');
  });

  it.each(rules)('names the option too, by its key or by its position: %s', (rule) => {
    const withKey = problemText(broken(rule, named));
    expect(withKey).toContain('Question m01-q02, option B');
    expect(withKey).not.toMatch(/[79]/);
    expect(problemText(broken(rule, { ...named, option: unnamed.option }))).toContain('Question m01-q02, option 9');
  });

  it("names no question when the problem isn't in one", () => {
    for (const rule of rules) expect(problemText(broken(rule)), rule).not.toMatch(/Question|option \w+[ :]/);
    expect(problemText(broken('object'))).toContain('The file');
  });
});

describe('a text with a number', () => {
  it('is right for one question and for more', () => {
    const summary = (count: number) => text.courseSummary(bankOf(generatedFile(count)));
    expect(summary(1)).toMatch(/^1 question\b/);
    expect(summary(2)).toMatch(/^2 questions\b/);
    expect(summary(250)).toMatch(/^250 questions\b/);
    expect(summary(5)).toContain('2026-12-01');
  });

  it("is right for a question's source with one correct option and with more", () => {
    const source = new Map(bankOf(lighthouse()).questions.map((question) => [question.id, text.sourceKeys(question)]));
    expect(source.get('m01-q01')).toBe('m01-q01, option B');
    expect(source.get('m02-q02')).toBe('m02-q02, options A, B, D');
  });
});

describe('a text from the file', () => {
  it('goes into the others as it is, with its symbols', () => {
    const bank = bankOf(markupFile());
    expect(bank.course).toContain('$&');
    expect(text.courseSummary(bank)).toContain(bank.generated);
    expect(text.stillLoaded(bank.course)).toContain(bank.course);
    const [question] = bank.questions;
    const [option] = question!.options;
    expect(text.sourceLesson(question!)).toContain(question!.moduleTitle);
    expect(text.sourceLesson(question!)).toContain(question!.lesson);
    expect(text.sourceKeys(question!)).toContain(question!.id);
    expect(text.sourceKeys(question!)).toContain(question!.options[1]!.key);
    const place = { question: { position: 1, name: question!.id }, option: { position: 1, name: option!.key } };
    expect(problemText(broken('text', place))).toContain(question!.id);
    expect(problemText(broken('text', place))).toContain(option!.key);
  });
});

describe('the marks of an option in review', () => {
  it('are different for each case, and the symbol tells a correct option from a wrong one', () => {
    expect(new Set([text.correctAndSelected, text.correctOnly, text.selectedOnly]).size).toBe(3);
    expect(text.correctSymbol).not.toBe(text.wrongSymbol);
  });
});
