import { describe, expect, it } from 'vitest';
import { drawTest } from '../../src/core/draw.ts';
import type { TestQuestion } from '../../src/core/draw.ts';
import { startSession, updateSession, viewTest } from '../../src/core/test-session.ts';
import type { SessionAction, TestSession } from '../../src/core/test-session.ts';
import { generatedFile, lighthouse } from '../fixtures/question-files.ts';
import { bankOf, deepFreeze, seeded } from './helpers.ts';

const bank = bankOf(lighthouse());

/** A test with these questions of the example, each with its options from the last to the first. */
function start(...ids: string[]): TestSession {
  const questions = ids.map((id) => {
    const question = bank.questions.find((candidate) => candidate.id === id)!;
    return { question, options: question.options.toReversed() };
  });
  return deepFreeze(startSession(questions));
}

/** An action in short: `A` selects the option A, `-A` clears it, and the others are the names of the navigation actions. */
function actionOf(step: string): SessionAction {
  if (step === 'first' || step === 'previous' || step === 'next' || step === 'final') return { type: step };
  return step.startsWith('-') ? { type: 'clear', key: step.slice(1) } : { type: 'select', key: step };
}

/** The session after these steps. Each one must be available and change something. Only for use inside a test. */
function play(session: TestSession, steps: string): TestSession {
  return steps.split(' ').filter(Boolean).reduce((before, step) => {
    const after = updateSession(before, actionOf(step));
    if (after === before) throw new Error(`"${step}" of "${steps}" did nothing`);
    return deepFreeze(after);
  }, session);
}

function expectRefused(session: TestSession, ...steps: string[]) {
  for (const step of steps) expect(updateSession(session, actionOf(step)), step).toBe(session);
}

const selected = (session: TestSession) => [...session.selections[session.current]!].sort().join('');
const enabled = (session: TestSession) =>
  viewTest(session).options.filter((option) => option.enabled).map((option) => option.key).sort().join('');

// The example's test: N is 3, 1, 1 and 2.
const example = start('m02-q02', 'm01-q01', 'm02-q03', 'm01-q02');
/** From the start of the example's test to its final question, with nothing selected there. */
const TO_FINAL = 'A B C next B next A next';

describe('the view of a test', () => {
  it('has what the screen shows, and nothing that tells the answer or the source', () => {
    expect(viewTest(play(example, 'A B C next D next A next C'))).toStrictEqual({
      position: 4,
      testLength: 4,
      onFinalQuestion: true,
      stem: 'Which tasks keep the lamp bright? (Select TWO.)',
      choose: 2,
      options: [
        { key: 'E', text: 'Sweeping the stairs', selected: false, enabled: true },
        { key: 'D', text: 'Winding the clock', selected: false, enabled: true },
        { key: 'C', text: 'Trimming the wick', selected: true, enabled: true },
        { key: 'B', text: 'Painting the door', selected: false, enabled: true },
        { key: 'A', text: 'Cleaning the lens', selected: false, enabled: true },
      ],
      available: { first: true, previous: true, next: false, final: false, finish: false },
    });
  });

  it('of a new test is at the first question, with nothing selected', () => {
    const view = viewTest(example);
    expect(view).toMatchObject({ position: 1, testLength: 4, onFinalQuestion: false, choose: 3 });
    expect(view.options.map((option) => option.selected)).toEqual(Array(6).fill(false));
    expect(view.available).toEqual({ first: false, previous: false, next: false, final: false, finish: false });
  });

  it('says which question is the final one', () => {
    const steps = ['A B C next', 'B next', 'A next'];
    const positions = steps.map((_, index) => viewTest(play(example, steps.slice(0, index + 1).join(' '))));
    expect(positions.map((view) => [view.position, view.onFinalQuestion])).toEqual([[2, false], [3, false], [4, true]]);
  });
});

describe('going to the first and to the previous question', () => {
  it.each([
    ["isn't answered", 'A B C next B next'],
    ['is answered', 'A B C next B next A'],
  ])('is available when the current question %s', (_, steps) => {
    const third = play(example, steps);
    expect(viewTest(third).available).toMatchObject({ first: true, previous: true });
    expect(updateSession(third, { type: 'first' }).current).toBe(0);
    expect(updateSession(third, { type: 'previous' }).current).toBe(1);
  });

  it('is available from the final question', () => {
    const atFinal = play(example, TO_FINAL);
    expect(viewTest(atFinal).available).toMatchObject({ first: true, previous: true });
    expect(updateSession(atFinal, { type: 'first' }).current).toBe(0);
    expect(updateSession(atFinal, { type: 'previous' }).current).toBe(2);
  });

  it.each([
    ["isn't answered", ''],
    ['is answered', 'A B C'],
    ['is reached again', `${TO_FINAL} first`],
  ])("isn't available on the first question, when it %s", (_, steps) => {
    const first = play(example, steps);
    expect(viewTest(first).available).toMatchObject({ first: false, previous: false });
    expectRefused(first, 'first', 'previous');
  });
});

describe('going to the next question', () => {
  it('is available when the current question is answered', () => {
    const answered = play(example, 'A B C');
    expect(viewTest(answered).available.next).toBe(true);
    expect(updateSession(answered, { type: 'next' }).current).toBe(1);
  });

  it.each([
    ['0 of 3', ''],
    ['1 of 3', 'A'],
    ['2 of 3', 'A B'],
    ['3 of 3, less one cleared,', 'A B C -B'],
    ['0 of 1', 'A B C next'],
  ])("isn't available with %s selected", (_, steps) => {
    const session = play(example, steps);
    expect(viewTest(session).available.next).toBe(false);
    expectRefused(session, 'next');
  });

  it("isn't available on the final question, even when it is answered", () => {
    const answered = play(example, `${TO_FINAL} A C`);
    expect(viewTest(answered).available.next).toBe(false);
    expectRefused(answered, 'next');
  });
});

describe('going straight to the final question', () => {
  it.each([
    ['the first question', 'first'],
    ['a question in the middle', 'previous previous'],
    ['the one before it', 'previous'],
  ])('is available from %s, once it was reached and the others are answered', (_, steps) => {
    const session = play(example, `${TO_FINAL} ${steps}`);
    expect(viewTest(session).available.final).toBe(true);
    expect(updateSession(session, { type: 'final' }).current).toBe(3);
  });

  it("isn't available before it is reached, even when all the others are answered", () => {
    const third = play(example, 'A B C next B next A');
    expect(viewTest(third).available.final).toBe(false);
    expectRefused(third, 'final');
    const first = play(third, 'first');
    expect(viewTest(first).available.final).toBe(false);
    expectRefused(first, 'final');
  });

  it("isn't available on the final question itself", () => {
    const answered = play(example, `${TO_FINAL} A C`);
    expect(viewTest(answered).available.final).toBe(false);
    expectRefused(answered, 'final');
  });

  it("isn't available while the current question is incomplete, and is again once it is answered", () => {
    const incomplete = play(example, `${TO_FINAL} first -C`);
    expect(viewTest(incomplete).available.final).toBe(false);
    expectRefused(incomplete, 'final');
    expect(play(incomplete, 'D final').current).toBe(3);
  });

  it("isn't available while a question between the current and the final one is incomplete", () => {
    const test = start('m02-q02', 'm01-q01', 'm01-q02', 'm02-q03');
    const session = play(test, 'A B C next B next A C next previous -C previous');
    expect(session.current).toBe(1);
    expect(viewTest(session).available).toMatchObject({ next: true, final: false });
    expectRefused(session, 'final');
  });

  it('is available when only the final question is incomplete, which then waits to be finished', () => {
    const session = play(example, `${TO_FINAL} C first final`);
    expect(selected(session)).toBe('C');
    expect(viewTest(session).available.finish).toBe(false);
  });
});

describe('finishing', () => {
  it('is available on the final question when it is answered', () => {
    expect(viewTest(play(example, `${TO_FINAL} C A`)).available).toEqual({
      first: true, previous: true, next: false, final: false, finish: true,
    });
  });

  it.each([
    ['nothing selected', ''],
    ['1 of 2 selected', 'A'],
  ])("isn't available on the final question with %s", (_, steps) => {
    expect(viewTest(play(example, `${TO_FINAL} ${steps}`)).available.finish).toBe(false);
  });

  it("isn't available on another question, even when all of them are answered", () => {
    expect(viewTest(play(example, `${TO_FINAL} A C previous`)).available.finish).toBe(false);
    expect(viewTest(play(example, `${TO_FINAL} A C first`)).available.finish).toBe(false);
  });
});

describe('selecting in a single-choice question', () => {
  /** The example's second question, after these steps in it. */
  const single = (steps: string) => play(example, `A B C next ${steps}`);

  it('replaces the selection, and every option stays enabled', () => {
    expect(enabled(single(''))).toBe('ABCD');
    const answered = single('A');
    expect([selected(answered), enabled(answered)]).toEqual(['A', 'ABCD']);
    const changed = play(answered, 'B');
    expect([selected(changed), enabled(changed)]).toEqual(['B', 'ABCD']);
  });

  it("can't be undone by clearing: once answered, it stays answered", () => {
    expectRefused(single('A'), '-A');
  });

  it("changes nothing for the selected option, or for a key the question doesn't have", () => {
    expectRefused(single('A'), 'A', 'F', '-B', '-F');
  });
});

describe('selecting in a multi-select question', () => {
  it('is available until N are selected, and again when one is cleared', () => {
    expect([selected(example), enabled(example)]).toEqual(['', 'ABCDEF']);
    const two = play(example, 'F A');
    expect([selected(two), enabled(two)]).toEqual(['AF', 'ABCDEF']);
    const full = play(two, 'C');
    expect([selected(full), enabled(full)]).toEqual(['ACF', 'ACF']);
    expectRefused(full, 'B', 'D', 'E');
    const cleared = play(full, '-A');
    expect([selected(cleared), enabled(cleared)]).toEqual(['CF', 'ABCDEF']);
    expect(selected(play(cleared, 'B'))).toBe('BCF');
  });

  it('can be cleared down to nothing', () => {
    expect(selected(play(example, 'A B C -A -B -C'))).toBe('');
  });

  it("changes nothing for a selected option, a cleared one, or a key the question doesn't have", () => {
    expectRefused(play(example, 'A'), 'A', '-B', 'G', '-G');
  });
});

describe('going away from a question and back', () => {
  const orders = (session: TestSession) => viewTest(session).options.map((option) => option.key).join('');

  it('keeps an earlier question as it was', () => {
    const back = play(example, 'F A C next B previous');
    expect([selected(back), orders(back)]).toEqual(['ACF', 'FEDCBA']);
  });

  it('keeps a later question as it was, complete or not', () => {
    const complete = play(example, `${TO_FINAL} C A first next next next`);
    expect([selected(complete), orders(complete)]).toEqual(['AC', 'EDCBA']);
    const incomplete = play(example, `${TO_FINAL} C previous next`);
    expect([selected(incomplete), orders(incomplete)]).toEqual(['C', 'EDCBA']);
  });

  it('lets the user change the selection of a question they have reached, and only that one', () => {
    const changed = play(example, `${TO_FINAL} C first next D`);
    expect(changed.selections.map((keys) => [...keys].sort().join(''))).toEqual(['ABC', 'D', 'A', 'C']);
  });
});

describe('a test of length 1', () => {
  it('offers only to finish, once it is answered', () => {
    const test = start('m01-q02');
    const nothing = { first: false, previous: false, next: false, final: false, finish: false };
    expect(test.finalReached).toBe(true);
    expect(viewTest(test)).toMatchObject({ position: 1, testLength: 1, onFinalQuestion: true, available: nothing });
    expect(viewTest(play(test, 'A')).available).toEqual(nothing);
    const answered = play(test, 'A B');
    expect(viewTest(answered).available).toEqual({ ...nothing, finish: true });
    expectRefused(answered, 'first', 'previous', 'next', 'final');
  });
});

describe('random walks', () => {
  const keysOf = ({ options }: TestQuestion) => options.map((option) => option.key).join('');
  const steps = ['select', 'select', 'select', 'select', 'clear', 'first', 'previous', 'next', 'next', 'final', 'finish'] as const;
  const walkBank = deepFreeze(bankOf(generatedFile(12)));

  it('never break a rule: 200 tests of 1 to 6 questions, with 200 actions each', () => {
    const seen = { straightToFinal: 0, refusedFinal: 0, finished: 0 };
    const broken = new Set<string>();

    for (let seed = 0; seed < 200; seed++) {
      const random = seeded(seed);
      const pick = <T>(items: readonly T[]) => items[Math.floor(random() * items.length)]!;
      const questions = deepFreeze(drawTest(walkBank, (seed % 6) + 1, random));
      const needed = questions.map(({ question }) => question.options.filter((option) => option.correct).length);
      const shown = questions.map(keysOf);
      const final = questions.length - 1;
      let session = deepFreeze(startSession(questions));

      for (let count = 0; count < 200; count++) {
        const before = session;
        const isAnswered = (index: number) => before.selections[index]!.size === needed[index];
        const type = pick(steps);

        if (type === 'finish') {
          if (!viewTest(before).available.finish) continue;
          seen.finished++;
          if (!questions.every((_, index) => isAnswered(index))) broken.add('a test was finished with an incomplete question');
          session = deepFreeze(startSession(questions));
          continue;
        }
        if (type === 'select' || type === 'clear') {
          session = deepFreeze(updateSession(before, { type, key: pick([...shown[before.current]!, 'Z']) }));
        } else {
          session = deepFreeze(updateSession(before, { type }));
        }
        if (type === 'final' && before.current < final) {
          if (session.current === final) seen.straightToFinal++;
          else if (before.finalReached && !questions.slice(0, -1).every((_, index) => isAnswered(index))) seen.refusedFinal++;
        }

        const sizes = session.selections.map((keys) => keys.size);
        if (sizes.some((size, index) => size > needed[index]!)) broken.add('a question has more than N selected');
        if (sizes.slice(0, session.current).some((size, index) => size !== needed[index])) {
          broken.add('a question before the current one is incomplete');
        }
        if (session.questions.map(keysOf).join() !== shown.join()) broken.add('an order of options changed');
        if (viewTest(session).options.map((option) => option.key).join('') !== shown[session.current]) {
          broken.add('the view has another order of options');
        }
      }
    }

    expect([...broken]).toEqual([]);
    // Without these, the walks could pass by going nowhere.
    expect(seen.straightToFinal).toBeGreaterThan(20);
    expect(seen.refusedFinal).toBeGreaterThan(20);
    expect(seen.finished).toBeGreaterThan(20);
  });
});
