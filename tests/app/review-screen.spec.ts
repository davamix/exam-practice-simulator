import type { TestQuestion } from '../../src/core/draw.ts';
import { text } from '../../src/ui/text.ts';
import { lighthouse } from '../fixtures/question-files.ts';
import type { QuestionFile } from '../fixtures/question-files.ts';
import { expect, test } from './app-test.ts';
import type { App } from './app-test.ts';

type Answers = Readonly<Record<string, 'right' | 'wrong'>>;

/** Does a test with these questions of the file, in this order, and finishes it. Returns the test as drawn. */
async function review(app: App, answers: Answers, file: QuestionFile = lighthouse()): Promise<readonly TestQuestion[]> {
  const ids = Object.keys(answers);
  const drawn = await app.fixDraw(file, ids);
  await app.importFile(file);
  await app.startTest(ids.length);
  await app.answerAll(Object.values(answers));
  await app.finish();
  return drawn;
}

/** The lines of an option in review: its marks and its explanation, if it has them. */
type Marks = Readonly<Record<string, 'correct, selected' | 'correct' | 'selected' | 'none'>>;
function optionLines({ options }: TestQuestion, marks: Marks): string[] {
  return options.flatMap(({ key, text: optionText, explanation }) => {
    const lines = {
      'correct, selected': [text.correctSymbol, optionText, text.correctAndSelected],
      correct: [text.correctSymbol, optionText, text.correctOnly],
      selected: [text.wrongSymbol, optionText, text.selectedOnly],
      none: [optionText],
    }[marks[key]!];
    return explanation === null ? lines : [...lines, explanation];
  });
}

test.describe('a failed question', () => {
  test('shows an explanation next to each option that has one, and its source', async ({ app }) => {
    // A wrong answer has the file's first wrong option in place of the first correct one.
    const [lamp, fog] = await review(app, { 'm01-q01': 'wrong', 'm02-q01': 'wrong' });
    await expect(app.page.getByRole('heading', { level: 1 })).toHaveText(/^0 of 2\b.*\b0%/);
    await expect(app.page.getByRole('heading', { level: 2 })).toHaveText(text.failedQuestions(2));
    await expect(app.failed).toHaveCount(2);

    expect(lamp!.question.options.every((option) => option.explanation !== null)).toBe(true);
    expect(await app.visibleLines(app.failed.nth(0))).toEqual([
      'When does the keeper light the lamp?',
      ...optionLines(lamp!, { A: 'selected', B: 'correct', C: 'none', D: 'none' }),
      'Module 1: The Lamp · Lighting the Lamp',
      'm01-q01, option B',
    ]);

    expect(fog!.question.options.map((option) => option.explanation !== null)).toEqual([true, true, true, false]);
    expect(await app.visibleLines(app.failed.nth(1))).toEqual([
      'Fog hides the harbour. What does the keeper do first?',
      ...optionLines(fog!, { A: 'correct', B: 'selected', C: 'none', D: 'none' }),
      'Module 2: The Fog Horn · Sounding the Horn',
      'm02-q01, option A',
    ]);
    // No empty space either, where there is no mark or explanation.
    await expect(app.failed.locator(':empty')).toHaveCount(0);
  });

  test('with both forms of explanation shows both, and with neither shows no label', async ({ app }) => {
    const file = lighthouse();
    const [both, , neither] = file.questions;
    both!.explanation = 'The lamp is for the night.';
    for (const option of neither!.options) option.explanation = null;
    const drawn = await review(app, { 'm02-q01': 'wrong', 'm01-q01': 'wrong' }, file);

    expect(await app.visibleLines(app.failed.nth(0))).toEqual([
      neither!.question,
      ...optionLines(drawn[0]!, { A: 'correct', B: 'selected', C: 'none', D: 'none' }),
      'Module 2: The Fog Horn · Sounding the Horn',
      'm02-q01, option A',
    ]);
    expect(await app.visibleLines(app.failed.nth(1))).toEqual([
      both!.question,
      ...optionLines(drawn[1]!, { A: 'selected', B: 'correct', C: 'none', D: 'none' }),
      `${text.explanation} The lamp is for the night.`,
      'Module 1: The Lamp · Lighting the Lamp',
      'm01-q01, option B',
    ]);
    await expect(app.failed.locator(':empty')).toHaveCount(0);
  });

  test('is in the list, in the order of the test, and the others are not', async ({ app }) => {
    const drawn = await review(app, {
      'm02-q03': 'wrong', 'm01-q01': 'right', 'm02-q02': 'wrong', 'm01-q02': 'right', 'm02-q01': 'wrong',
    });
    await expect(app.page.getByRole('heading', { level: 1 })).toHaveText(/^2 of 5\b.*\b40%/);
    await expect(app.page.getByRole('heading', { level: 2 })).toHaveText(text.failedQuestions(3));
    const stems = [0, 2, 4].map((index) => drawn[index]!.question.stem);
    await expect(app.page.getByRole('heading', { level: 3 })).toHaveText(stems);
    // The number before each one is its place in this list (Q2).
    const list = app.page.locator('ol');
    expect(await list.evaluate((element) => [(element as HTMLOListElement).start, getComputedStyle(element).listStyleType]))
      .toEqual([1, 'decimal']);
  });

  test("hides its symbols from assistive technology, because the words say the same", async ({ app }) => {
    await review(app, { 'm02-q02': 'wrong' });
    const symbols = app.failed.getByText(new RegExp(`^(${text.correctSymbol}|${text.wrongSymbol})$`));
    await expect(symbols).toHaveCount(4);
    for (const symbol of await symbols.all()) await expect(symbol).toHaveAttribute('aria-hidden', 'true');
  });
});

test('with every answer right, the review says so and has no list', async ({ app }) => {
  await review(app, { 'm01-q01': 'right', 'm01-q02': 'right', 'm02-q02': 'right' });
  const lines = await app.visibleLines();
  expect(lines).toEqual([expect.stringMatching(/^3 of 3\b.*\b100%/), text.newTest, text.noneFailed]);
  await expect(app.page.getByRole('list')).toHaveCount(0);
  await expect(app.page.getByRole('heading')).toHaveCount(1);
});

test('a new test needs no import: the course and the length are still there', async ({ app }) => {
  await app.importFile(lighthouse());
  await app.lengthField.fill('2');
  const mainScreen = await app.visibleLines();
  for (const how of ['right', 'wrong'] as const) {
    await app.startButton.click();
    await app.answerAll([how, how]);
    await app.finish();
    await app.button(text.newTest).click();
    await expect(app.title(text.appName)).toBeFocused();
    expect(await app.visibleLines()).toEqual(mainScreen);
    await expect(app.lengthField).toHaveValue('2');
  }
  await app.startButton.click();
  await expect(app.title(text.position(1, 2))).toBeVisible();
  expect(await app.selected()).toEqual([]);
});
