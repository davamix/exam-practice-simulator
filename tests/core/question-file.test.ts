import { describe, expect, it } from 'vitest';
import { correctKeys, readQuestionFile } from '../../src/core/question-file.ts';
import type { FieldName, FileRule, ImportProblem, Place, QuestionBank } from '../../src/core/question-file.ts';
import { generatedFile, lighthouse } from '../fixtures/question-files.ts';

type Fields = Record<string, unknown>;
type ListName = 'file' | 'question' | 'option';

/** The bank of a file that must be accepted. */
function bankOf(file: unknown): QuestionBank {
  const result = readQuestionFile(JSON.stringify(file));
  if (!result.ok) throw new Error(`refused: ${JSON.stringify(result.problem)}`);
  return result.bank;
}

/** The problem of a file that must be refused. */
function problemOf(file: unknown): ImportProblem {
  const result = readQuestionFile(JSON.stringify(file));
  if (result.ok) throw new Error('accepted');
  return result.problem;
}

function broken(rule: FileRule, field: FieldName | null, question: Place | null = null, option: Place | null = null) {
  return { kind: 'broken-rule', rule, field, question, option };
}

// The tests of one field break it in the second question, or in that question's third option.
const QUESTION = { position: 2, name: 'm01-q02' };
const OPTION = { position: 3, name: 'C' };

/** The example's file, and the question and the option of the tests of one field. */
function parts() {
  const file = lighthouse();
  const question = file.questions[1]!;
  const option = question.options[2]!;
  return { file: file as Fields, question: question as Fields, option: option as Fields };
}

/** Where a problem in this field is. A problem in an ID or a key leaves no name to use. */
function placeOf(list: ListName, field: FieldName): [Place | null, Place | null] {
  if (list === 'file') return [null, null];
  if (list === 'question') return [field === 'id' ? { ...QUESTION, name: null } : QUESTION, null];
  return [QUESTION, field === 'key' ? { ...OPTION, name: null } : OPTION];
}

/** Every field, in the order of Appendix A, with the rule that a missing one breaks. */
const FIELDS: readonly [ListName, FieldName, FileRule][] = [
  ['file', 'version', 'integer'],
  ['file', 'course', 'text'],
  ['file', 'generated', 'text'],
  ['file', 'notice', 'text'],
  ['file', 'questions', 'array'],
  ['question', 'id', 'text'],
  ['question', 'module', 'positive-integer'],
  ['question', 'moduleTitle', 'text'],
  ['question', 'number', 'positive-integer'],
  ['question', 'lesson', 'text'],
  ['question', 'question', 'text'],
  ['question', 'options', 'array'],
  ['question', 'explanation', 'text-or-null'],
  ['option', 'key', 'text'],
  ['option', 'text', 'text'],
  ['option', 'correct', 'boolean'],
  ['option', 'explanation', 'text-or-null'],
];

/** For each rule, values that break it. `undefined` leaves the field out of the JSON. */
const BAD_VALUES: Partial<Record<FileRule, readonly unknown[]>> = {
  integer: [undefined, null, '1', 1.5, true, [1], {}],
  'positive-integer': [undefined, null, 0, -1, 1.5, '1', true, [1], {}],
  text: [undefined, null, '', ' ', '   ', '\t\r\n', 5, true, ['a'], { a: 'a' }],
  'text-or-null': [undefined, 0, 5, false, true, ['a'], {}],
  boolean: [undefined, null, 0, 1, '', 'true', [true], {}],
  array: [undefined, null, 2, true, 'ab', { length: 2 }],
};

const NOT_OBJECTS = [null, 5, true, 'a', [], [{}]];

describe('correctKeys', () => {
  it('gives the correct set of each question of the example, in the order of the file', () => {
    expect(bankOf(lighthouse()).questions.map(correctKeys)).toEqual([['B'], ['A', 'C'], ['A'], ['A', 'B', 'D'], ['A']]);
  });

  it('uses the options marked correct, whatever the stem says', () => {
    const file = lighthouse();
    file.questions[0]!.question = 'Which are right? (Select THREE.)';
    file.questions[1]!.options[4]!.correct = true;
    const [first, second] = bankOf(file).questions;
    expect(correctKeys(first!)).toEqual(['B']);
    expect(second!.stem).toContain('(Select TWO.)');
    expect(correctKeys(second!)).toEqual(['A', 'C', 'E']);
  });
});

describe('a question file that is accepted', () => {
  it("gives a bank with everything of the example's file", () => {
    const { version, questions, ...about } = lighthouse();
    const bank = bankOf(lighthouse());
    expect(version).toBe(1);
    expect(bank.questions).toHaveLength(5);
    expect(bank).toStrictEqual({ ...about, questions: questions.map(({ question, ...rest }) => ({ ...rest, stem: question })) });
  });

  it('can have 1 question with 2 options, all of them correct', () => {
    const file = generatedFile(1);
    file.questions[0]!.options = file.questions[0]!.options.slice(0, 2).map((option) => ({ ...option, correct: true }));
    expect(bankOf(file).questions.map(correctKeys)).toEqual([['A', 'B']]);
  });

  it('can have both forms of explanation in one question', () => {
    const file = lighthouse();
    file.questions[0]!.explanation = 'For the whole question.';
    const question = bankOf(file).questions[0]!;
    expect(question.explanation).toBe('For the whole question.');
    expect(question.options[0]!.explanation).toBe('At noon the sun is brighter than the lamp.');
  });

  it("can have fields that aren't listed, and they aren't in the bank", () => {
    const { file, question, option } = parts();
    for (const fields of [file, question, option]) fields.extra = { a: 1 };
    expect(bankOf(file)).toStrictEqual(bankOf(lighthouse()));
  });

  it('can have the same keys in every question, and other letters', () => {
    const file = lighthouse();
    file.questions[0]!.options.forEach((option, index) => (option.key = `key ${index}`));
    expect(bankOf(file).questions[0]!.options.map((option) => option.key)).toEqual(['key 0', 'key 1', 'key 2', 'key 3']);
  });

  it('can have 250 questions', () => {
    const ids = bankOf(generatedFile(250)).questions.map((question) => question.id);
    expect(new Set(ids).size).toBe(250);
  });

  it('can write a whole number as 1.0', () => {
    const text = JSON.stringify(lighthouse()).replace('"version":1,', '"version":1.0,').replace('"module":1,', '"module":1.0,');
    expect(text.match(/1\.0/g)).toHaveLength(2);
    expect(readQuestionFile(text)).toStrictEqual({ ok: true, bank: bankOf(lighthouse()) });
  });

  it('keeps every text exactly, with its spaces and its accents as they are', () => {
    const text = ' Café\n  au  lait\t';
    const { file, question, option } = parts();
    for (const field of ['course', 'generated', 'notice']) file[field] = text;
    for (const field of ['id', 'moduleTitle', 'lesson', 'question', 'explanation']) question[field] = text;
    for (const field of ['key', 'text', 'explanation']) option[field] = text;
    const bank = bankOf(file);
    expect(bank).toMatchObject({ course: text, generated: text, notice: text });
    expect(bank.questions[1]).toMatchObject({ id: text, moduleTitle: text, lesson: text, stem: text, explanation: text });
    expect(bank.questions[1]!.options[2]).toMatchObject({ key: text, text, explanation: text });
  });

  it.each(['', ' ', '\t\r\n'])('has no explanation where the file has %j', (blank) => {
    const file = lighthouse();
    file.questions[1]!.explanation = blank;
    file.questions[0]!.options[1]!.explanation = blank;
    const { questions } = bankOf(file);
    expect(questions[1]!.explanation).toBeNull();
    expect(questions[0]!.options[1]!.explanation).toBeNull();
  });
});

describe('a question file that is refused', () => {
  it.each(['', ' ', 'version: 1', '{"version": 1', "{'version': 1}", '{"version": 1,}'])("isn't JSON: %j", (text) => {
    expect(readQuestionFile(text)).toStrictEqual({ ok: false, problem: { kind: 'not-json' } });
  });

  it.each([0, 2, -1])('has version %d, and nothing else in it is checked', (version) => {
    expect(problemOf({ ...lighthouse(), version })).toStrictEqual({ kind: 'unsupported-version', version });
    expect(problemOf({ version, course: 5, questions: [] })).toStrictEqual({ kind: 'unsupported-version', version });
  });

  it("isn't an object", () => {
    expect(NOT_OBJECTS.map(problemOf)).toStrictEqual(NOT_OBJECTS.map(() => broken('object', null)));
  });

  it("has a question that isn't an object", () => {
    const problems = NOT_OBJECTS.map((value) => {
      const { file } = parts();
      (file.questions as unknown[])[1] = value;
      return problemOf(file);
    });
    expect(problems).toStrictEqual(NOT_OBJECTS.map(() => broken('object', null, { position: 2, name: null })));
  });

  it("has an option that isn't an object", () => {
    const problems = NOT_OBJECTS.map((value) => {
      const { file, question } = parts();
      (question.options as unknown[])[2] = value;
      return problemOf(file);
    });
    expect(problems).toStrictEqual(NOT_OBJECTS.map(() => broken('object', null, QUESTION, { position: 3, name: null })));
  });

  it.each(FIELDS)("has a missing or wrong field: the %s's %s breaks %s", (list, field, rule) => {
    const values = BAD_VALUES[rule]!;
    const problems = values.map((value) => {
      const all = parts();
      all[list][field] = value;
      return { value, problem: problemOf(all.file) };
    });
    expect(problems).toStrictEqual(values.map((value) => ({ value, problem: broken(rule, field, ...placeOf(list, field)) })));
  });

  it('has the same ID twice', () => {
    const file = lighthouse();
    file.questions[3]!.id = 'm01-q02';
    expect(problemOf(file)).toStrictEqual(broken('unique', 'id', { position: 4, name: 'm01-q02' }));
  });

  it('has the same key twice in a question', () => {
    const file = lighthouse();
    file.questions[1]!.options[3]!.key = 'B';
    expect(problemOf(file)).toStrictEqual(broken('unique', 'key', QUESTION, { position: 4, name: 'B' }));
  });

  it('has no questions', () => {
    expect(problemOf({ ...lighthouse(), questions: [] })).toStrictEqual(broken('enough-questions', 'questions'));
  });

  it.each([0, 1])('has a question with %d options', (count) => {
    const file = lighthouse();
    file.questions[1]!.options.length = count;
    expect(problemOf(file)).toStrictEqual(broken('enough-options', 'options', QUESTION));
  });

  it('has a question without a correct option', () => {
    const file = lighthouse();
    for (const option of file.questions[1]!.options) option.correct = false;
    expect(problemOf(file)).toStrictEqual(broken('has-correct', 'options', QUESTION));
  });
});

describe('the first problem of several', () => {
  /** The same JSON with the fields of every object in the opposite order. */
  function reversed(value: unknown): unknown {
    if (Array.isArray(value)) return value.map(reversed);
    if (typeof value !== 'object' || value === null) return value;
    return Object.fromEntries(Object.entries(value).reverse().map(([name, field]) => [name, reversed(field)]));
  }

  const neighbours = FIELDS.slice(1)
    .map(([list, field], index) => ({ list, first: FIELDS[index]!, second: field }))
    .filter(({ list, first }) => first[0] === list)
    .map(({ list, first, second }) => [list, first[1], second, first[2]] as const);

  it.each(neighbours)("in the %s, %s comes before %s, whatever their order in the file's text", (list, first, second, rule) => {
    const all = parts();
    all[list][first] = undefined;
    all[list][second] = undefined;
    const expected = broken(rule, first, ...placeOf(list, first));
    expect(problemOf(all.file)).toStrictEqual(expected);
    expect(problemOf(reversed(all.file))).toStrictEqual(expected);
  });

  it('is in the first of two questions, even in its last field', () => {
    const file = lighthouse();
    (file.questions[1] as Fields).explanation = 5;
    (file.questions[2] as Fields).id = 5;
    expect(problemOf(file)).toStrictEqual(broken('text-or-null', 'explanation', QUESTION));
  });

  it('is in the first of two options, even in its last field', () => {
    const file = lighthouse();
    (file.questions[1]!.options[2] as Fields).explanation = 5;
    (file.questions[1]!.options[3] as Fields).key = 5;
    expect(problemOf(file)).toStrictEqual(broken('text-or-null', 'explanation', QUESTION, OPTION));
  });

  it("is in an option before its question's explanation, and after its question's stem", () => {
    const { file, question, option } = parts();
    option.text = 5;
    question.explanation = 5;
    expect(problemOf(file)).toStrictEqual(broken('text', 'text', QUESTION, OPTION));
    question.question = 5;
    expect(problemOf(file)).toStrictEqual(broken('text', 'question', QUESTION));
  });

  it('is a repeated ID before the next field, and a repeated key before the next field', () => {
    const { file, question, option } = parts();
    option.key = 'A';
    option.text = 5;
    expect(problemOf(file)).toStrictEqual(broken('unique', 'key', QUESTION, { position: 3, name: 'A' }));
    question.id = 'm01-q01';
    question.module = 0;
    expect(problemOf(file)).toStrictEqual(broken('unique', 'id', { position: 2, name: 'm01-q01' }));
  });

  it('is too few options before a wrong option, and a wrong option before no correct one', () => {
    const { file, question } = parts();
    question.options = [5];
    expect(problemOf(file)).toStrictEqual(broken('enough-options', 'options', QUESTION));
    question.options = [{ key: 'A', text: 'a', correct: false, explanation: null }, 5];
    expect(problemOf(file)).toStrictEqual(broken('object', null, QUESTION, { position: 2, name: null }));
  });

  it("is no correct option before the question's explanation", () => {
    const { file, question } = parts();
    for (const option of question.options as Fields[]) option.correct = false;
    question.explanation = 5;
    expect(problemOf(file)).toStrictEqual(broken('has-correct', 'options', QUESTION));
  });
});
