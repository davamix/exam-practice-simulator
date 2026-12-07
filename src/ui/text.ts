// Every text the app shows, in one place (D-11). Text from the question file goes into some of them as it is.
import type { TestResult } from '../core/marking.ts';
import { correctKeys, SUPPORTED_VERSION } from '../core/question-file.ts';
import type { FieldName, FileRule, ImportProblem, Place, Question, QuestionBank } from '../core/question-file.ts';

export const text = {
  appName: 'Exam practice simulator',

  // The main screen
  fileNeeded: 'To start, import a question file.',
  importFirst: 'Import a question file',
  importAnother: 'Import another file',
  stillLoaded: (course: string) => `${course} is still loaded.`,
  testLength: 'Number of questions',
  lengthRange: (largest: number) => `(1 to ${largest})`,
  lengthNotAllowed: (largest: number) => `Enter a whole number from 1 to ${largest}.`,
  startTest: 'Start test',
  courseSummary: ({ questions, generated }: QuestionBank) =>
    `${counted(questions.length, 'question')} · generated ${generated}`,

  // The test screen
  position: (position: number, testLength: number) => `Question ${position} of ${testLength}`,
  /** The one wording that the specification fixes (TQ-4). */
  choose: (count: number) => `Choose ${count}`,
  abandonTest: 'Abandon test',
  first: 'First',
  previous: 'Previous',
  next: 'Next',
  final: 'Final',
  finishTest: 'Finish test',
  askToFinish: {
    title: 'Finish the test?',
    detail: "You can't change your answers afterwards.",
    confirm: 'Finish test',
    cancel: 'Keep answering',
  },
  askToAbandon: {
    title: 'Abandon the test?',
    detail: 'Your answers will be lost, and there will be no score.',
    confirm: 'Abandon test',
    cancel: 'Keep answering',
  },

  // The review screen
  score: ({ correctCount, testLength, percentage }: TestResult) =>
    `${correctCount} of ${testLength} correct (${percentage}%)`,
  newTest: 'New test',
  noneFailed: 'No failed questions: every answer is correct.',
  failedQuestions: (count: number) => `Failed questions (${count})`,
  correctSymbol: '✓',
  wrongSymbol: '✗',
  correctAndSelected: 'Correct, your answer',
  correctOnly: 'Correct',
  selectedOnly: 'Your answer',
  explanation: 'Explanation:',
  sourceLesson: ({ moduleTitle, lesson }: Question) => `${moduleTitle} · ${lesson}`,
  /** The question's ID and the source keys of its correct set, such as "m02-q02, options A, B, D" (RV-6). */
  sourceKeys: (question: Question) => {
    const keys = correctKeys(question);
    return `${question.id}, ${keys.length === 1 ? 'option' : 'options'} ${keys.join(', ')}`;
  },
} as const;

function counted(count: number, noun: string): string {
  return `${count} ${noun}${count === 1 ? '' : 's'}`;
}

/** Why a file was refused, as two sentences. */
export function problemText(problem: ImportProblem): string {
  return `This file can't be used. ${reasonText(problem)}`;
}

function reasonText(problem: ImportProblem): string {
  switch (problem.kind) {
    case 'unreadable':
      return "The browser couldn't read it.";
    case 'not-json':
      return "It isn't valid JSON.";
    case 'unsupported-version':
      return `It has version ${problem.version}, and this app supports only version ${SUPPORTED_VERSION}.`;
    case 'broken-rule': {
      const { rule, field, question, option } = problem;
      const place = placeText(question, option);
      const broken = brokenRuleTexts[rule](field);
      // Here the place is the sentence's subject.
      if (rule === 'object') return `${place ?? 'The file'} ${broken}`;
      return place === null ? broken : `${place}: ${broken}`;
    }
  }
}

/** What is wrong, after the place where it is. */
const brokenRuleTexts: Readonly<Record<FileRule, (field: FieldName | null) => string>> = {
  object: () => "isn't a JSON object.",
  array: (field) => `“${field}” must be a list.`,
  text: (field) => `“${field}” must be a text that isn't empty.`,
  'text-or-null': (field) => `“${field}” must be there, as a text or null.`,
  integer: (field) => `“${field}” must be a whole number.`,
  'positive-integer': (field) => `“${field}” must be a whole number, 1 or more.`,
  boolean: (field) => `“${field}” must be true or false.`,
  unique: (field) =>
    field === 'id' ? 'an earlier question has the same ID.' : 'an earlier option has the same key.',
  'enough-questions': () => 'The file has no questions.',
  'enough-options': () => 'it needs at least 2 options.',
  'has-correct': () => 'none of its options is correct.',
};

/** The question, and the option if the problem is in one. Null when the problem isn't in a question. */
function placeText(question: Place | null, option: Place | null): string | null {
  if (question === null) return null;
  const name = (place: Place) => place.name ?? place.position;
  return `Question ${name(question)}${option === null ? '' : `, option ${name(option)}`}`;
}
