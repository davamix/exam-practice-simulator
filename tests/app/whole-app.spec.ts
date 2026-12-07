import { text } from '../../src/ui/text.ts';
import { lighthouse } from '../fixtures/question-files.ts';
import { expect, test } from './app-test.ts';

test('the example of the specification gives its numbers, from the import to the review', async ({ app }) => {
  const drawn = await app.fixDraw(lighthouse(), ['m02-q02', 'm01-q01', 'm02-q03', 'm01-q02']);
  /** Clicks on the options of the question at this position that have these source keys. */
  const select = async (position: number, ...keys: string[]) => {
    await expect(app.title(text.position(position, 4))).toBeVisible();
    const { options } = drawn[position - 1]!.question;
    await app.click(...keys.map((key) => options.find((option) => option.key === key)!.text));
  };

  await app.importFile(lighthouse());
  await expect(app.lengthField).toHaveValue('5');
  await app.startTest(4);
  await select(1, 'A', 'B', 'C');
  await app.button(text.next).click();
  await select(2, 'A');
  await app.button(text.next).click();
  await select(3, 'A');
  await app.button(text.next).click();
  await select(4, 'C', 'A');
  await app.button(text.first).click();
  await app.button(text.next).click();
  expect(await app.selected()).toEqual(['At noon']);
  await select(2, 'B');
  await app.button(text.final).click();
  await expect(app.title(text.position(4, 4))).toBeVisible();
  expect((await app.selected()).toSorted()).toEqual(['Cleaning the lens', 'Trimming the wick']);
  await app.finish();

  const marks: Record<string, (option: string) => string[]> = {
    A: (option) => [text.correctSymbol, option, text.correctAndSelected],
    B: (option) => [text.correctSymbol, option, text.correctAndSelected],
    C: (option) => [text.wrongSymbol, option, text.selectedOnly],
    D: (option) => [text.correctSymbol, option, text.correctOnly],
    E: (option) => [option],
    F: (option) => [option],
  };
  expect(await app.visibleLines()).toEqual([
    expect.stringMatching(/^3 of 4\b.*\b75%/),
    text.newTest,
    text.failedQuestions(1),
    'Which entries belong in the fog log?',
    ...drawn[0]!.options.flatMap((option) => marks[option.key]!(option.text)),
    `${text.explanation} The fog log says when the fog came and went, and how the horn was used in between. Nothing else goes in it.`,
    'Module 2: The Fog Horn · Assessment',
    'm02-q02, options A, B, D',
  ]);
  await expect(app.failed).toHaveCount(1);
});
