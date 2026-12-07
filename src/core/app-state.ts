// The app's three states, and every action of the user (rule 7).
import { drawTest } from './draw.ts';
import { markTest } from './marking.ts';
import type { TestResult } from './marking.ts';
import { readQuestionFile } from './question-file.ts';
import type { ImportProblem, QuestionBank } from './question-file.ts';
import type { RandomSource } from './shuffle.ts';
import { defaultTestLength, parseTestLength } from './test-length.ts';
import { startSession, updateSession, viewTest } from './test-session.ts';
import type { SessionAction, TestSession } from './test-session.ts';

/** What stays from one test to the next (TQ-13, RV-8). */
export interface Loaded {
  readonly bank: QuestionBank;
  /** The test length as the user typed it, so it can be a value that isn't allowed. */
  readonly lengthEntry: string;
}

export type AppState =
  | {
      readonly screen: 'setup';
      /** Null until a file is imported. */
      readonly loaded: Loaded | null;
      /** Why the last file was refused, or null. */
      readonly problem: ImportProblem | null;
    }
  | { readonly screen: 'test'; readonly loaded: Loaded; readonly session: TestSession }
  | { readonly screen: 'review'; readonly loaded: Loaded; readonly result: TestResult };

export type AppAction =
  /** `text` is null when the browser couldn't read the file. */
  | { readonly type: 'import'; readonly text: string | null }
  | { readonly type: 'set-length'; readonly entry: string }
  /** `finish` and `abandon` mean that the user has confirmed (TQ-13, TQ-18). */
  | { readonly type: 'start' | 'finish' | 'abandon' | 'new-test' }
  | SessionAction;

/** The state of one of the three screens. */
export type StateOf<Screen extends AppState['screen']> = Extract<AppState, { screen: Screen }>;

/** Setup, with no question bank. */
export const initialState: AppState = { screen: 'setup', loaded: null, problem: null };

/** The state after the action, or the same object when the action isn't available. */
export function updateApp(state: AppState, action: AppAction, random: RandomSource): AppState {
  switch (state.screen) {
    case 'setup':
      return updateSetup(state, action, random);
    case 'test':
      return updateTest(state, action);
    case 'review':
      return action.type === 'new-test' ? backToSetup(state.loaded) : state;
  }
}

function updateSetup(state: StateOf<'setup'>, action: AppAction, random: RandomSource): AppState {
  const { loaded } = state;
  switch (action.type) {
    case 'import': {
      if (action.text === null) return { ...state, problem: { kind: 'unreadable' } };
      const result = readQuestionFile(action.text);
      if (!result.ok) return { ...state, problem: result.problem };
      const { bank } = result;
      return backToSetup({ bank, lengthEntry: String(defaultTestLength(bank)) });
    }
    case 'set-length':
      return loaded === null ? state : { ...state, loaded: { ...loaded, lengthEntry: action.entry } };
    case 'start': {
      const length = loaded === null ? null : parseTestLength(loaded.lengthEntry, loaded.bank);
      if (loaded === null || length === null) return state;
      return { screen: 'test', loaded, session: startSession(drawTest(loaded.bank, length, random)) };
    }
    default:
      return state;
  }
}

function updateTest(state: StateOf<'test'>, action: AppAction): AppState {
  const { loaded, session } = state;
  switch (action.type) {
    case 'finish':
      if (!viewTest(session).available.finish) return state;
      return { screen: 'review', loaded, result: markTest(session) };
    case 'abandon':
      return backToSetup(loaded);
    case 'import':
    case 'set-length':
    case 'start':
    case 'new-test':
      return state;
    default: {
      const updated = updateSession(session, action);
      return updated === session ? state : { ...state, session: updated };
    }
  }
}

function backToSetup(loaded: Loaded): AppState {
  return { screen: 'setup', loaded, problem: null };
}
