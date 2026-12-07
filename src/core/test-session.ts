// A test in progress: what is selected, where the user is, and what they can do.
import type { TestQuestion } from './draw.ts';
import { correctKeys } from './question-file.ts';

export interface TestSession {
  readonly questions: readonly TestQuestion[];
  /** For each question of the test, the source keys selected now. */
  readonly selections: readonly ReadonlySet<string>[];
  /** The current question's index, from 0. */
  readonly current: number;
  /** Whether the final question has been reached in this test (TQ-20). */
  readonly finalReached: boolean;
}

export type SessionAction =
  | { readonly type: 'select' | 'clear'; readonly key: string }
  | { readonly type: 'first' | 'previous' | 'next' | 'final' };

/** What the test screen shows. It has nothing that tells the answer (TQ-10) or where the question comes from (TQ-11). */
export interface TestView {
  /** From 1. */
  readonly position: number;
  readonly testLength: number;
  readonly onFinalQuestion: boolean;
  readonly stem: string;
  /** N, for "Choose N". 1 means single-choice. */
  readonly choose: number;
  /** In the order shown. `enabled`: the user can select it, or clear it if it is selected. */
  readonly options: readonly {
    readonly key: string;
    readonly text: string;
    readonly selected: boolean;
    readonly enabled: boolean;
  }[];
  readonly available: {
    readonly first: boolean;
    readonly previous: boolean;
    readonly next: boolean;
    readonly final: boolean;
    readonly finish: boolean;
  };
}

/** A test at its first question, with nothing selected. */
export function startSession(questions: readonly TestQuestion[]): TestSession {
  return { questions, selections: questions.map(() => new Set()), current: 0, finalReached: questions.length === 1 };
}

/** The session after the action, or the same object when the action isn't available or changes nothing. */
export function updateSession(session: TestSession, action: SessionAction): TestSession {
  const view = viewTest(session);
  const selection = session.selections[session.current]!;
  switch (action.type) {
    case 'select': {
      const option = view.options.find(({ key }) => key === action.key);
      if (option === undefined || option.selected || !option.enabled) return session;
      return withSelection(session, view.choose === 1 ? [action.key] : [...selection, action.key]);
    }
    case 'clear':
      // A single-choice question, once answered, stays answered: its selection can only be replaced.
      if (view.choose === 1 || !selection.has(action.key)) return session;
      return withSelection(session, [...selection].filter((key) => key !== action.key));
    default: {
      if (!view.available[action.type]) return session;
      const final = session.questions.length - 1;
      const target = { first: 0, previous: session.current - 1, next: session.current + 1, final }[action.type];
      return { ...session, current: target, finalReached: session.finalReached || target === final };
    }
  }
}

/** Decides what is available during a test. The updates ask it, so the screen can't offer what they refuse. */
export function viewTest(session: TestSession): TestView {
  const { questions, selections, current, finalReached } = session;
  const { question, options } = questions[current]!;
  const selection = selections[current]!;
  const choose = correctKeys(question).length;
  const onFirstQuestion = current === 0;
  const onFinalQuestion = current === questions.length - 1;
  const answered = isAnswered(session, current);
  const answeredBeforeFinal = questions.slice(0, -1).every((_, index) => isAnswered(session, index));
  return {
    position: current + 1,
    testLength: questions.length,
    onFinalQuestion,
    stem: question.stem,
    choose,
    options: options.map(({ key, text }) => {
      const selected = selection.has(key);
      return { key, text, selected, enabled: choose === 1 || selected || selection.size < choose };
    }),
    available: {
      first: !onFirstQuestion,
      previous: !onFirstQuestion,
      next: answered && !onFinalQuestion,
      final: finalReached && !onFinalQuestion && answeredBeforeFinal,
      finish: answered && onFinalQuestion,
    },
  };
}

/** Whether exactly N options are selected in the question with this index. */
function isAnswered({ questions, selections }: TestSession, index: number): boolean {
  return selections[index]!.size === correctKeys(questions[index]!.question).length;
}

function withSelection(session: TestSession, keys: readonly string[]): TestSession {
  return { ...session, selections: session.selections.with(session.current, new Set(keys)) };
}
