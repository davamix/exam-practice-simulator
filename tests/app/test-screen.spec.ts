import { text } from '../../src/ui/text.ts';
import { lighthouse } from '../fixtures/question-files.ts';
import { expect, test } from './app-test.ts';
import type { App } from './app-test.ts';

/** The example's draw: the questions with N of 3, 1, 1 and 2. */
const EXAMPLE = ['m02-q02', 'm01-q01', 'm02-q03', 'm01-q02'];

/** Starts the test with these questions of the example's file, in this order. */
async function startTest(app: App, ids: readonly string[] = EXAMPLE) {
  const drawn = await app.fixDraw(lighthouse(), ids);
  await app.importFile(lighthouse());
  await app.startTest(ids.length);
  return drawn;
}

/** The screen's buttons, with the ones that are enabled. The others in the list are disabled. */
function buttons(all: readonly string[], enabled: readonly string[]): Record<string, boolean> {
  return Object.fromEntries([text.abandonTest, ...all].map((name) => [name, name === text.abandonTest || enabled.includes(name)]));
}
const { first, previous, next, final, finishTest } = text;
const before = (...enabled: string[]) => buttons([first, previous, next, final], enabled);
const onFinal = (...enabled: string[]) => buttons([first, previous, finishTest], enabled);

test.describe('a question', () => {
  test('shows its position, its stem, how many to choose and its options, and nothing else', async ({ app }) => {
    const ids = lighthouse().questions.map((question) => question.id).toReversed();
    const drawn = await startTest(app, ids);
    // The order shown isn't the order of the file, or this test couldn't tell them apart.
    expect(drawn.map(({ options }) => options)).not.toEqual(drawn.map(({ question }) => question.options));

    for (const [index, { question, options }] of drawn.entries()) {
      expect(await app.visibleLines()).toEqual([
        text.position(index + 1, 5),
        text.abandonTest,
        question.stem,
        `Choose ${question.options.filter((option) => option.correct).length}`,
        ...options.map((option) => option.text),
        first,
        previous,
        ...(index < 4 ? [next, final] : [finishTest]),
      ]);

      // Nothing else is hidden in the page either: not where it comes from, not an explanation, not a key.
      const page = await app.page.evaluate(() => ({
        html: document.documentElement.outerHTML.replace(/<script[^]*?<\/script>|<style[^]*?<\/style>/g, ''),
        attributes: [...document.body.querySelectorAll('*')].flatMap((element) => [...element.attributes]).map(({ value }) => value),
      }));
      expect(page.html).toContain(question.stem);
      const hints = [question.id, question.moduleTitle, question.lesson, question.explanation]
        .concat(options.map((option) => option.explanation));
      for (const hint of hints) if (hint !== null) expect(page.html).not.toContain(hint);
      const keys = options.map((option) => option.key);
      const words = page.attributes.flatMap((value) => value.split(/[^A-Za-z0-9]/));
      expect(words.filter((word) => keys.includes(word))).toEqual([]);

      await app.answer('right');
      if (index < 4) await app.button(next).click();
    }
  });

  test('has radio buttons when N is 1, and checkboxes when it is more', async ({ app }) => {
    await startTest(app);
    for (const [count, type] of [[6, 'checkbox'], [4, 'radio'], [4, 'radio'], [5, 'checkbox']] as const) {
      expect((await app.options()).map((option) => option.type)).toEqual(Array(count).fill(type));
      await app.answer('right');
      if (await app.button(next).isVisible()) await app.button(next).click();
    }
  });

  test('stays on the screen when an option is selected', async ({ app }) => {
    await startTest(app);
    for (const position of [1, 2, 3, 4]) {
      await app.answer('right');
      await expect(app.title(text.position(position, 4))).toBeVisible();
      if (position < 4) await app.button(next).click();
    }
  });

  test('with N of 1 changes its selection with a click on another option', async ({ app }) => {
    await startTest(app, ['m01-q01', 'm02-q02']);
    await app.click('At noon');
    expect(await app.selected()).toEqual(['At noon']);
    await app.click('At sunset');
    expect(await app.selected()).toEqual(['At sunset']);
    expect((await app.options()).every((option) => option.enabled)).toBe(true);
    await app.click('At sunset');
    expect(await app.selected()).toEqual(['At sunset']);
  });

  test('with N of 3 disables the others once 3 are selected, until one is cleared', async ({ app }) => {
    await startTest(app);
    const disabled = async () => (await app.options()).filter((option) => !option.enabled).map((option) => option.text);
    await app.click('When the fog came in', 'The number of stairs');
    expect(await disabled()).toEqual([]);

    await app.click('When the fog lifted');
    const others = ['What the keeper had for lunch', 'How often the horn sounded', 'The colour of the door'];
    expect((await disabled()).toSorted()).toEqual(others.toSorted());
    await app.page.getByText('How often the horn sounded').click({ force: true });
    expect((await app.selected()).toSorted()).toEqual(['The number of stairs', 'When the fog came in', 'When the fog lifted']);

    await app.click('The number of stairs');
    expect(await disabled()).toEqual([]);
    await app.click('How often the horn sounded');
    expect((await app.selected()).toSorted()).toEqual(['How often the horn sounded', 'When the fog came in', 'When the fog lifted']);
  });

  test('does nothing when Enter is pressed on an option', async ({ app }) => {
    await startTest(app);
    for (const option of ['When the fog came in', 'At noon']) {
      await app.option(option).press('Enter');
      expect(await app.selected()).toEqual([]);
      await app.answer('right');
      const before = await app.options();
      await app.page.getByRole('group').locator('input:checked').first().press('Enter');
      expect(await app.options()).toEqual(before);
      await app.button(next).click();
    }
    await expect(app.title(text.position(3, 4))).toBeVisible();
  });

  test('does nothing when the browser submits its form', async ({ app }) => {
    await startTest(app);
    await app.answer('right');
    const before = await app.options();
    await app.page.locator('form').evaluate((form) => (form as HTMLFormElement).requestSubmit());
    expect(await app.options()).toEqual(before);
    await expect(app.title(text.position(1, 4))).toBeVisible();
  });
});

test.describe('the navigation', () => {
  test('of a test of 4 offers only what is available, in each state', async ({ app }) => {
    // N is 1, 3, 2 and 1.
    await startTest(app, ['m01-q01', 'm02-q02', 'm01-q02', 'm02-q03']);
    expect(await app.buttons(), 'the first question, not answered').toEqual(before());
    await app.click('At noon');
    expect(await app.buttons(), 'the first question, answered').toEqual(before(next));

    await app.button(next).click();
    expect(await app.buttons(), 'a question not answered').toEqual(before(first, previous));
    await app.click('When the fog came in', 'When the fog lifted');
    expect(await app.buttons(), 'with 2 of 3 selected').toEqual(before(first, previous));
    await app.button(previous).click();
    expect(await app.buttons(), 'before an incomplete question').toEqual(before(next));
    await app.button(next).click();
    await app.click('The number of stairs');
    expect(await app.buttons(), 'with 3 of 3 selected').toEqual(before(first, previous, next));

    await app.button(next).click();
    await app.answer('right');
    expect(await app.buttons(), 'before the final question is reached').toEqual(before(first, previous, next));

    await app.button(next).click();
    expect(await app.buttons(), 'the final question, not answered').toEqual(onFinal(first, previous));
    await app.button(previous).click();
    expect(await app.buttons(), 'the final question reached, not answered').toEqual(before(first, previous, next, final));
    await app.button(final).click();
    await app.answer('right');
    expect(await app.buttons(), 'the final question, answered').toEqual(onFinal(first, previous, finishTest));

    await app.button(first).click();
    expect(await app.buttons(), 'the first question, with all answered').toEqual(before(next, final));
    await app.button(next).click();
    await app.click('The number of stairs');
    expect(await app.buttons(), 'the final question reached, and one incomplete').toEqual(before(first, previous));
    await app.button(first).click();
    expect(await app.buttons(), 'before the incomplete one').toEqual(before(next));
  });

  test('of a test of 1 can only finish', async ({ app }) => {
    await startTest(app, ['m01-q02']);
    expect(await app.buttons()).toEqual(onFinal());
    await app.answer('right');
    expect(await app.buttons()).toEqual(onFinal(finishTest));
  });

  test('leads to the question that each button names', async ({ app }) => {
    const drawn = await startTest(app);
    const expectQuestion = async (position: number) => {
      await expect(app.title(text.position(position, 4))).toBeVisible();
      await expect(app.stem).toHaveText(drawn[position - 1]!.question.stem);
    };
    await expectQuestion(1);
    for (const position of [2, 3, 4]) {
      await app.answer('right');
      await app.button(next).click();
      await expectQuestion(position);
    }
    for (const [button, position] of [[previous, 3], [previous, 2], [final, 4], [first, 1], [next, 2], [first, 1], [final, 4]] as const) {
      await app.button(button).click();
      await expectQuestion(position);
    }
  });

  test('brings back each question as the user left it, and it can be changed', async ({ app }) => {
    await startTest(app);
    const left = new Map<number, Awaited<ReturnType<App['options']>>>();
    for (const position of [1, 2, 3, 4]) {
      await app.answer(position % 2 === 0 ? 'right' : 'wrong');
      left.set(position, await app.options());
      if (position < 4) await app.button(next).click();
    }
    const visits = [[previous, 3], [previous, 2], [first, 1], [next, 2], [final, 4]] as const;
    for (const [button, position] of visits) {
      await app.button(button).click();
      expect(await app.options(), `question ${position}, with ${button}`).toEqual(left.get(position));
      expect(left.get(position)!.some((option) => option.selected)).toBe(true);
    }

    // Each question gets another answer, on the way back and on the way forward.
    for (const [button, position] of visits) {
      await app.button(button).click();
      const before = await app.options();
      const other = before.find((option) => !option.selected)!.text;
      const selected = before.filter((option) => option.selected).map((option) => option.text);
      await app.click(...(before[0]!.type === 'radio' ? [other] : [selected[0]!, other]));
      const after = await app.options();
      expect(after.find((option) => option.text === other)!.selected, `question ${position}`).toBe(true);
      expect(after.map((option) => option.text)).toEqual(before.map((option) => option.text));
      left.set(position, after);
    }
    for (const [button, position] of visits) {
      await app.button(button).click();
      expect(await app.options(), `question ${position}, changed`).toEqual(left.get(position));
    }
  });
});

test.describe('the focus', () => {
  test('goes to the stem of each new question, and the window to its top', async ({ app }) => {
    // Low enough for every question to scroll.
    await app.page.setViewportSize({ width: 800, height: 260 });
    await startTest(app);
    await expect(app.stem).toBeFocused();
    const visits = [next, next, next, previous, first, final];
    for (const [index, button] of visits.entries()) {
      if (index < 4) await app.answer('right');
      await app.page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      expect(await app.page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
      await app.button(button).click();
      await expect(app.stem).toBeFocused();
      expect(await app.page.evaluate(() => window.scrollY)).toBe(0);
    }
  });

  test('stays on an option that is selected or cleared', async ({ app }) => {
    await startTest(app);
    const names = ['When the fog came in', 'When the fog lifted', 'The number of stairs'];
    for (const name of [...names, ...names]) {
      await app.option(name).press('Space');
      await expect(app.option(name)).toBeFocused();
    }
    await app.answer('right');
    await app.button(next).click();
    await app.option('At noon').press('Space');
    await expect(app.option('At noon')).toBeFocused();
    await app.page.keyboard.press('ArrowDown');
    const order = (await app.options()).map((option) => option.text);
    const below = order[(order.indexOf('At noon') + 1) % order.length]!;
    await expect(app.option(below)).toBeFocused();
    expect(await app.selected()).toEqual([below]);
  });
});
