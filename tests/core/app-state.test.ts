import { describe, expect, it } from 'vitest';
import { initialState, updateApp } from '../../src/core/app-state.ts';
import type { AppAction, AppState } from '../../src/core/app-state.ts';
import type { RandomSource } from '../../src/core/shuffle.ts';
import { viewTest } from '../../src/core/test-session.ts';
import { generatedFile, lighthouse } from '../fixtures/question-files.ts';
import { bankOf, deepFreeze, seeded, sequence } from './helpers.ts';

type StateOf<Screen extends AppState['screen']> = Extract<AppState, { screen: Screen }>;

/** For the actions that must not use any random number. */
const noRandom = sequence();

const importOf = (file: unknown): AppAction => ({ type: 'import', text: JSON.stringify(file) });
const notJson: AppAction = { type: 'import', text: 'not a question file' };
const unreadable: AppAction = { type: 'import', text: null };

/** An action in short: `A` selects the option A, and the others are the names of the actions without data. */
function actionOf(step: string): AppAction {
  return /^[A-Z]$/.test(step) ? { type: 'select', key: step } : ({ type: step } as AppAction);
}

/** The state after these actions. Each one must change something, and the last must lead to the given screen. */
function play<Screen extends AppState['screen']>(
  screen: Screen, state: AppState, actions: string | AppAction[], random: RandomSource = noRandom,
): StateOf<Screen> {
  let current = deepFreeze(state);
  for (const action of typeof actions === 'string' ? actions.split(' ').map(actionOf) : actions) {
    const next = deepFreeze(updateApp(current, action, random));
    if (next === current) throw new Error(`${JSON.stringify(action)} did nothing`);
    current = next;
  }
  if (current.screen !== screen) throw new Error(`the state is ${current.screen}, not ${screen}`);
  return current as StateOf<Screen>;
}

function expectRefused(state: AppState, ...actions: AppAction[]) {
  for (const action of actions) expect(updateApp(state, action, noRandom), JSON.stringify(action)).toBe(state);
}

/** In setup, with the example's file and this length entry. */
const ready = (entry = '4') => play('setup', initialState, [importOf(lighthouse()), { type: 'set-length', entry }]);
/** The random numbers that give the example's draw, and then an order of options for each question. */
const exampleDraw = () => {
  const others = seeded(7);
  return sequence(0.5, 0.375, 0.8334, 0.25, ...Array.from({ length: 15 }, others));
};
/** The example's test, at its first question. */
const started = () => play('test', ready(), 'start', exampleDraw());
/** The example's steps, up to the moment before finishing. */
const EXAMPLE_STEPS = 'A B C next A next A next C A first next B final';

const drawn = (state: StateOf<'test'>) => state.session.questions.map(({ question }) => question.id);

describe('the app at the start', () => {
  it('is in setup without a question bank', () => {
    expect(initialState).toStrictEqual({ screen: 'setup', loaded: null, problem: null });
  });

  it("can't start a test, or take a length", () => {
    expectRefused(initialState, { type: 'start' }, { type: 'set-length', entry: '4' });
  });
});

describe('importing a file', () => {
  it('gives its question bank and the default length', () => {
    const state = play('setup', initialState, [importOf(lighthouse())]);
    expect(state).toStrictEqual({ screen: 'setup', loaded: { bank: bankOf(lighthouse()), lengthEntry: '5' }, problem: null });
  });

  it('without a bank before, and refused, leaves the app without one and says why', () => {
    const state = play('setup', initialState, [notJson]);
    expect(state).toStrictEqual({ screen: 'setup', loaded: null, problem: { kind: 'not-json' } });
    expectRefused(state, { type: 'start' });
  });

  it.each(['4', '5', '', '0', 'four'])('that is refused keeps the bank and the length entry %j, and says why', (entry) => {
    const before = ready(entry);
    const refused = play('setup', before, [notJson]);
    expect(refused.loaded).toStrictEqual({ bank: bankOf(lighthouse()), lengthEntry: entry });
    expect(refused.problem).toStrictEqual({ kind: 'not-json' });
    const again = play('setup', refused, [importOf({ ...lighthouse(), version: 2 })]);
    expect(again.loaded).toStrictEqual(before.loaded);
    expect(again.problem).toStrictEqual({ kind: 'unsupported-version', version: 2 });
  });

  it("that the browser can't read says so, and keeps the bank and the length entry", () => {
    const problem = { kind: 'unreadable' };
    expect(play('setup', initialState, [unreadable])).toStrictEqual({ screen: 'setup', loaded: null, problem });
    for (const entry of ['4', '', 'four']) {
      const before = ready(entry);
      expect(play('setup', before, [unreadable])).toStrictEqual({ screen: 'setup', loaded: before.loaded, problem });
    }
  });

  it('that is accepted removes the problem of the one before', () => {
    for (const refused of [notJson, unreadable]) {
      expect(play('setup', ready(), [refused, importOf(lighthouse())]).problem).toBeNull();
    }
  });

  it('of the same course leaves only the new questions, and the default length', () => {
    const file = lighthouse();
    file.questions = file.questions.slice(1, 4);
    file.questions[0]!.question = 'A corrected stem';
    expect(play('setup', ready('2'), [importOf(file)]).loaded).toStrictEqual({ bank: bankOf(file), lengthEntry: '3' });
    expect(play('setup', ready('2'), [importOf(lighthouse())]).loaded).toStrictEqual({ bank: bankOf(lighthouse()), lengthEntry: '5' });
  });

  it('of another course replaces the first one, and sets the default length', () => {
    const file = { ...generatedFile(250), course: 'Harbour Basics' };
    for (const question of file.questions) question.id = `harbour-${question.id}`;
    expect(play('setup', ready('2'), [importOf(file)]).loaded).toStrictEqual({ bank: bankOf(file), lengthEntry: '65' });
  });
});

describe('the length entry', () => {
  it.each(['', '0', '6', 'four', '4.0'])("that isn't allowed stays as typed, and can't start a test: %j", (entry) => {
    const state = ready(entry);
    expect(state.loaded!.lengthEntry).toBe(entry);
    expectRefused(state, { type: 'start' });
  });

  it.each([['1', 1], [' 3 ', 3], ['5', 5]])('%j starts a test of %d, and stays as typed', (entry, length) => {
    const state = play('test', ready(entry), 'start', seeded(1));
    expect(state.session.questions).toHaveLength(length);
    expect(state.loaded.lengthEntry).toBe(entry);
  });

  it('can change while the problem of a refused file is shown, and the problem stays', () => {
    const state = play('setup', ready(), [notJson, { type: 'set-length', entry: '2' }]);
    expect(state.loaded!.lengthEntry).toBe('2');
    expect(state.problem).toStrictEqual({ kind: 'not-json' });
  });
});

describe('the end of a test', () => {
  it('by abandoning leads to setup with the same bank and length entry, and no score', () => {
    const before = ready(' 4');
    for (const steps of ['abandon', 'A B abandon', 'A B C next abandon', `${EXAMPLE_STEPS} abandon`]) {
      const test = play('test', before, 'start', exampleDraw());
      expect(play('setup', test, steps), steps).toStrictEqual({ screen: 'setup', loaded: before.loaded, problem: null });
    }
  });

  it('by finishing, and then asking for a new test, leads to setup with the same bank and length entry', () => {
    const before = ready(' 4');
    const review = play('review', play('test', before, 'start', exampleDraw()), `${EXAMPLE_STEPS} finish`);
    expect(play('setup', review, 'new-test')).toStrictEqual({ screen: 'setup', loaded: before.loaded, problem: null });
  });

  it("doesn't bring back the problem of a file that was refused before the test", () => {
    const test = play('test', play('setup', ready(), [notJson]), 'start', exampleDraw());
    expect(play('setup', test, 'abandon').problem).toBeNull();
  });

  it.each([
    ['abandoning', 'abandon'],
    ['a review', `${EXAMPLE_STEPS} finish new-test`],
  ])('is followed by a new draw, with nothing selected: after %s', (_, steps) => {
    const next = play('test', play('setup', started(), steps), 'start', seeded(3));
    expect(drawn(next)).toHaveLength(4);
    expect(drawn(next)).not.toEqual(drawn(started()));
    expect(next.session).toMatchObject({ current: 0, finalReached: false });
    expect(next.session.selections.map((keys) => keys.size)).toEqual([0, 0, 0, 0]);
  });

  it("isn't reached by finishing before the final question is answered", () => {
    const steps = ['A B C', 'A B C next A', 'A B C next A next A next', 'A B C next A next A next C', `${EXAMPLE_STEPS} first`];
    for (const before of steps) expectRefused(play('test', started(), before), { type: 'finish' });
  });
});

describe('an action of another state changes nothing', () => {
  const inSetup: AppAction[] = [
    importOf(generatedFile(7)), notJson, unreadable, { type: 'set-length', entry: '2' }, { type: 'start' },
  ];
  const inTest: AppAction[] = [
    { type: 'select', key: 'A' },
    { type: 'clear', key: 'A' },
    ...(['first', 'previous', 'next', 'final', 'finish', 'abandon'] as const).map((type) => ({ type })),
  ];

  it('in setup, with and without a bank', () => {
    for (const state of [initialState, ready()]) expectRefused(state, ...inTest, { type: 'new-test' });
  });

  it('in a test, such as a file that finishes loading late', () => {
    for (const state of [started(), play('test', started(), EXAMPLE_STEPS)]) {
      expectRefused(state, ...inSetup, { type: 'new-test' });
    }
  });

  it("in a test, like one of its own that isn't available", () => {
    expectRefused(started(), { type: 'previous' }, { type: 'next' }, { type: 'final' }, { type: 'clear', key: 'A' });
  });

  it("in review: a finished test can't be reopened", () => {
    expectRefused(play('review', started(), `${EXAMPLE_STEPS} finish`), ...inSetup, ...inTest);
  });
});

describe('the example of the specification', () => {
  it('gives its numbers, from the import to the review', () => {
    const imported = play('setup', initialState, [importOf(lighthouse())]);
    expect(imported.loaded!.lengthEntry).toBe('5');

    const test = play('test', imported, [{ type: 'set-length', entry: '4' }, { type: 'start' }], exampleDraw());
    expect(drawn(test)).toEqual(['m02-q02', 'm01-q01', 'm02-q03', 'm01-q02']);

    const atFinal = play('test', test, 'A B C next A next A next C A');
    expect(viewTest(atFinal.session).position).toBe(4);
    const changing = play('test', atFinal, 'first next');
    expect(viewTest(changing.session).options.filter((option) => option.selected).map((option) => option.key)).toEqual(['A']);

    const back = play('test', changing, 'B final');
    const view = viewTest(back.session);
    expect(view.position).toBe(4);
    expect(view.options.filter((option) => option.selected).map((option) => option.key).sort()).toEqual(['A', 'C']);

    const { result } = play('review', back, 'finish');
    expect(result).toMatchObject({ correctCount: 3, testLength: 4, percentage: 75 });
    expect(result.failed).toStrictEqual([{ ...test.session.questions[0], answer: new Set('ABC') }]);
    expect(result.failed[0]!.question.id).toBe('m02-q02');
  });
});
