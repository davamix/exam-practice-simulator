// The question bank, and the check of a question file (specification, Appendix A).

export interface Option {
  /** The source key. During a test the screen uses it to name the option in an action, and never shows it (TQ-11). */
  readonly key: string;
  readonly text: string;
  readonly correct: boolean;
  readonly explanation: string | null;
}

export interface Question {
  readonly id: string;
  readonly module: number;
  readonly moduleTitle: string;
  readonly number: number;
  readonly lesson: string;
  /** The file's `question`. */
  readonly stem: string;
  /** In the order of the file. */
  readonly options: readonly Option[];
  readonly explanation: string | null;
}

export interface QuestionBank {
  readonly course: string;
  readonly generated: string;
  readonly notice: string;
  readonly questions: readonly Question[];
}

/** The source keys of the correct set, in the order of the file. N is how many there are (rule 1). */
export function correctKeys(question: Question): readonly string[] {
  return question.options.filter((option) => option.correct).map((option) => option.key);
}

export const SUPPORTED_VERSION = 1;

/** A field of the file, of a question or of an option, with its name in the file. */
export type FieldName =
  | 'version' | 'course' | 'generated' | 'notice' | 'questions'
  | 'id' | 'module' | 'moduleTitle' | 'number' | 'lesson' | 'question' | 'options'
  | 'key' | 'text' | 'correct'
  | 'explanation';

/** What must be true. A missing field breaks the same rule as a wrong one. */
export type FileRule =
  /** It is a JSON object, not a list, a text, a number or null. */
  | 'object'
  /** It is a list. */
  | 'array'
  /** It is a string with more than spaces. */
  | 'text'
  /** It is present, and a string or null. */
  | 'text-or-null'
  | 'integer'
  /** It is a whole number, 1 or more. */
  | 'positive-integer'
  | 'boolean'
  /** No earlier question has the same ID, or no earlier option of the question the same key. */
  | 'unique'
  /** At least 1. */
  | 'enough-questions'
  /** At least 2. */
  | 'enough-options'
  /** At least 1 option is correct. */
  | 'has-correct';

/** Where a problem is: the position in its list, from 1, and its ID or source key, or null when it has no usable one. */
export interface Place {
  readonly position: number;
  readonly name: string | null;
}

export type ImportProblem =
  /** The browser couldn't read the file. The check never finds it: there is no text to check (P3-D2). */
  | { readonly kind: 'unreadable' }
  | { readonly kind: 'not-json' }
  | { readonly kind: 'unsupported-version'; readonly version: number }
  | {
      readonly kind: 'broken-rule';
      readonly rule: FileRule;
      /** The field's name in the file, or null when the file, the question or the option itself isn't an object. */
      readonly field: FieldName | null;
      /** Null when the problem isn't in a question. */
      readonly question: Place | null;
      /** Null when the problem isn't in an option. */
      readonly option: Place | null;
    };

export type ImportResult =
  | { readonly ok: true; readonly bank: QuestionBank }
  | { readonly ok: false; readonly problem: ImportProblem };

/** Checks the text of a question file, and returns its question bank or the first problem found. Never throws. */
export function readQuestionFile(text: string): ImportResult {
  let file: unknown;
  try {
    file = JSON.parse(text);
  } catch {
    return { ok: false, problem: { kind: 'not-json' } };
  }
  try {
    return { ok: true, bank: readBank(file) };
  } catch (error) {
    if (error instanceof FoundProblem) return { ok: false, problem: error.problem };
    throw error;
  }
}

/** Ends the check at the first problem. It never leaves this file. */
class FoundProblem extends Error {
  readonly problem: ImportProblem;

  constructor(problem: ImportProblem) {
    super(problem.kind);
    this.problem = problem;
  }
}

/** The object being checked, and where it is. */
interface Item {
  readonly fields: Readonly<Partial<Record<FieldName, unknown>>>;
  readonly question: Place | null;
  readonly option: Place | null;
}

// The order of the checks decides which problem is the first (P2-D2). In the three functions below, it is the order in
// which the fields are read, so it must stay the one of Appendix A.

function readBank(value: unknown): QuestionBank {
  const file = readObject(value, null, null);
  const version = file.fields.version;
  if (!isInteger(version)) fail(file, 'integer', 'version');
  if (version !== SUPPORTED_VERSION) throw new FoundProblem({ kind: 'unsupported-version', version });
  const course = readText(file, 'course');
  const generated = readText(file, 'generated');
  const notice = readText(file, 'notice');
  const list = readList(file, 'questions');
  if (list.length < 1) fail(file, 'enough-questions', 'questions');
  const ids = new Set<string>();
  const questions = list.map((question, index) => readQuestion(question, index + 1, ids));
  return { course, generated, notice, questions };
}

/** `ids` has the IDs of the questions before this one, and gets its ID. */
function readQuestion(value: unknown, position: number, ids: Set<string>): Question {
  const unnamed = readObject(value, { position, name: null }, null);
  const id = readText(unnamed, 'id');
  const place = { position, name: id };
  const item = { ...unnamed, question: place };
  addUnique(item, 'id', id, ids);
  const module = readPositiveInteger(item, 'module');
  const moduleTitle = readText(item, 'moduleTitle');
  const number = readPositiveInteger(item, 'number');
  const lesson = readText(item, 'lesson');
  const stem = readText(item, 'question');
  const list = readList(item, 'options');
  if (list.length < 2) fail(item, 'enough-options', 'options');
  const keys = new Set<string>();
  const options = list.map((option, index) => readOption(option, place, index + 1, keys));
  if (!options.some((option) => option.correct)) fail(item, 'has-correct', 'options');
  const explanation = readExplanation(item);
  return { id, module, moduleTitle, number, lesson, stem, options, explanation };
}

/** `keys` has the source keys of the options before this one, and gets its key. */
function readOption(value: unknown, question: Place, position: number, keys: Set<string>): Option {
  const unnamed = readObject(value, question, { position, name: null });
  const key = readText(unnamed, 'key');
  const item = { ...unnamed, option: { position, name: key } };
  addUnique(item, 'key', key, keys);
  const text = readText(item, 'text');
  const correct = item.fields.correct;
  if (typeof correct !== 'boolean') fail(item, 'boolean', 'correct');
  const explanation = readExplanation(item);
  return { key, text, correct, explanation };
}

function fail(item: Pick<Item, 'question' | 'option'>, rule: FileRule, field: FieldName | null): never {
  throw new FoundProblem({ kind: 'broken-rule', rule, field, question: item.question, option: item.option });
}

function readObject(value: unknown, question: Place | null, option: Place | null): Item {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) fail({ question, option }, 'object', null);
  return { fields: value, question, option };
}

function readList(item: Item, field: FieldName): readonly unknown[] {
  const value = item.fields[field];
  if (!Array.isArray(value)) fail(item, 'array', field);
  return value;
}

function readText(item: Item, field: FieldName): string {
  const value = item.fields[field];
  if (typeof value !== 'string' || isBlank(value)) fail(item, 'text', field);
  return value;
}

/** A blank explanation becomes null, so that the screen has one case less (P2-D4). */
function readExplanation(item: Item): string | null {
  const value = item.fields.explanation;
  if (value !== null && typeof value !== 'string') fail(item, 'text-or-null', 'explanation');
  return value === null || isBlank(value) ? null : value;
}

function readPositiveInteger(item: Item, field: FieldName): number {
  const value = item.fields[field];
  if (!isInteger(value) || value < 1) fail(item, 'positive-integer', field);
  return value;
}

function addUnique(item: Item, field: FieldName, value: string, earlier: Set<string>): void {
  if (earlier.has(value)) fail(item, 'unique', field);
  earlier.add(value);
}

function isInteger(value: unknown): value is number {
  return Number.isInteger(value);
}

function isBlank(text: string): boolean {
  return text.trim() === '';
}
