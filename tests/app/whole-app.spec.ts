import { readdir, readFile, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { problemText, text } from '../../src/ui/text.ts';
import { bankOf } from '../core/helpers.ts';
import { lighthouse, markupFile } from '../fixtures/question-files.ts';
import { App, expect, test, watchPage } from './app-test.ts';
import { appUrl, openApp } from './open-app.ts';

/** The example's draw. */
const EXAMPLE = ['m02-q02', 'm01-q01', 'm02-q03', 'm01-q02'];

test('the example of the specification gives its numbers, from the import to the review', async ({ app }) => {
  const drawn = await app.fixDraw(lighthouse(), EXAMPLE);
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

test('a whole test, from the import to the next one, works with the keyboard alone', async ({ app }) => {
  const { page } = app;
  // Low enough for the focus to leave the window, if nothing scrolled.
  await page.setViewportSize({ width: 800, height: 330 });
  await app.fixDraw(lighthouse(), EXAMPLE);

  /** Presses these keys. After each one, the focused element has an outline, and both are inside the window. */
  const press = async (...keys: string[]) => {
    for (const key of keys) {
      await page.keyboard.press(key);
      expect(await page.evaluate(() => {
        const focused = document.activeElement!;
        const { top, bottom, left, right } = focused.getBoundingClientRect();
        const { outlineStyle, outlineWidth, outlineOffset, outlineColor } = getComputedStyle(focused);
        const outside = parseFloat(outlineWidth) + parseFloat(outlineOffset);
        return {
          hasFocus: focused !== document.body,
          hasOutline: outlineStyle === 'solid' && parseFloat(outlineWidth) >= 2 && outlineColor === 'rgb(11, 92, 173)',
          isInside: top >= outside && left >= outside
            && bottom <= window.innerHeight - outside && right <= window.innerWidth - outside,
        };
      }), `after ${key}`).toEqual({ hasFocus: true, hasOutline: true, isInside: true });
    }
  };
  const option = async (position: number) => app.option((await app.options())[position - 1]!.text);
  const keepAnswering = app.dialog.getByRole('button', { name: text.askToFinish.cancel });

  // Opening the page leaves the focus where the browser puts it.
  expect(await page.evaluate(() => document.activeElement === document.body)).toBe(true);
  await press('Tab');
  await expect(app.importButton).toBeFocused();
  await app.chooseFile(JSON.stringify(lighthouse()), 'questions.json', () => page.keyboard.press('Enter'));
  await expect(app.lengthField).toHaveValue('5');
  await expect(app.importButton).toBeFocused();
  await press('Tab');
  await expect(app.lengthField).toBeFocused();
  await press('Control+A', '4', 'Enter');

  // Question 1, with N of 3: the others are disabled, so the next stop is the only button that is available.
  await expect(app.title(text.position(1, 4))).toBeVisible();
  await expect(app.stem).toBeFocused();
  await press('Tab');
  await expect(await option(1)).toBeFocused();
  await press('Space');
  await expect(await option(1)).toBeFocused();
  await press('Tab', 'Space', 'Tab', 'Space');
  expect((await app.options()).map((each) => each.selected)).toEqual([true, true, true, false, false, false]);
  await press('Tab');
  await expect(app.button(text.next)).toBeFocused();
  await press('Enter');

  // Question 2, with N of 1: the arrows move the selection.
  await expect(app.title(text.position(2, 4))).toBeVisible();
  await expect(app.stem).toBeFocused();
  await press('Tab', 'Space', 'ArrowDown');
  await expect(await option(2)).toBeFocused();
  expect((await app.options()).map((each) => each.selected)).toEqual([false, true, false, false]);
  await press('Tab');
  await expect(app.button(text.first)).toBeFocused();
  await press('Tab', 'Tab', 'Enter');

  // Question 3: changing one's mind about abandoning, in both ways.
  await expect(app.title(text.position(3, 4))).toBeVisible();
  await expect(app.stem).toBeFocused();
  await press('Shift+Tab');
  for (const key of ['Enter', 'Escape']) {
    await expect(app.button(text.abandonTest)).toBeFocused();
    await press('Enter');
    await expect(keepAnswering).toBeFocused();
    await press(key);
    await expect(app.dialog).toHaveCount(0);
  }
  await expect(app.button(text.abandonTest)).toBeFocused();
  await press('Tab', 'Space', 'Tab', 'Tab', 'Tab', 'Enter');

  // Question 4, then the first question, and straight to the final one.
  await expect(app.title(text.position(4, 4))).toBeVisible();
  await expect(app.stem).toBeFocused();
  await press('Tab', 'Space', 'Tab', 'Space', 'Tab', 'Enter');
  await expect(app.title(text.position(1, 4))).toBeVisible();
  await expect(app.stem).toBeFocused();
  await press('Tab', 'Tab', 'Tab', 'Tab', 'Tab');
  await expect(app.button(text.final)).toBeFocused();
  await press('Enter');
  await expect(app.title(text.position(4, 4))).toBeVisible();
  await expect(app.stem).toBeFocused();

  // One question back, to the final one again, and the end.
  await press('Tab', 'Tab', 'Tab', 'Tab');
  await expect(app.button(text.previous)).toBeFocused();
  await press('Enter');
  await expect(app.title(text.position(3, 4))).toBeVisible();
  await expect(app.stem).toBeFocused();
  await press('Tab', 'Tab', 'Tab', 'Tab', 'Tab');
  await expect(app.button(text.final)).toBeFocused();
  await press('Enter');
  await expect(app.title(text.position(4, 4))).toBeVisible();
  await press('Tab', 'Tab', 'Tab', 'Tab', 'Tab');
  await expect(app.button(text.finishTest)).toBeFocused();
  await press('Enter');
  await expect(keepAnswering).toBeFocused();
  await press('Tab', 'Enter');

  // The review, and the next test.
  const title = page.getByRole('heading', { level: 1 });
  await expect(title).toHaveText(/\bof 4\b.*%/);
  await expect(title).toBeFocused();
  await press('Tab');
  await expect(app.button(text.newTest)).toBeFocused();
  await press('Enter');
  await expect(app.title(text.appName)).toBeFocused();
  await press('Tab', 'Tab', 'Tab');
  await expect(app.startButton).toBeFocused();
  await press('Enter');
  await expect(app.title(text.position(1, 4))).toBeVisible();
  await expect(app.stem).toBeFocused();
  await press('Shift+Tab', 'Enter', 'Tab', 'Enter');
  await expect(app.title(text.appName)).toBeFocused();
});

test('every text of a file is shown as it is, never as HTML or Markdown', async ({ app }) => {
  const file = markupFile();
  const bank = bankOf(file);
  const asked: string[] = [];
  app.page.on('dialog', (dialog) => {
    asked.push(dialog.message());
    void dialog.dismiss();
  });
  const expectNoElements = () =>
    expect(app.page.locator(':is(main, dialog) :is(b, i, em, code, img, a, script)')).toHaveCount(0);

  const drawn = await app.fixDraw(file, bank.questions.map((question) => question.id));
  await app.importFile(file);
  const mainScreen = [
    text.appName, bank.course, text.courseSummary(bank), text.importAnother,
    text.testLength, text.lengthRange(5), text.startTest, bank.notice,
  ];
  expect(text.courseSummary(bank)).toContain(file.generated);
  expect(await app.visibleLines()).toEqual(mainScreen);
  await expectNoElements();

  const broken = structuredClone(file);
  broken.questions[1]!.options[2]!.text = '';
  await app.chooseFile(JSON.stringify(broken));
  const { id, options } = file.questions[1]!;
  const message = problemText({
    kind: 'broken-rule', rule: 'text', field: 'text',
    question: { position: 2, name: id }, option: { position: 3, name: options[2]!.key },
  });
  expect(message).toContain(`${id}, option ${options[2]!.key}`);
  await expect(app.refusal).toHaveText(`${message} ${text.stillLoaded(file.course)}`);
  await expectNoElements();

  await app.startTest(5);
  for (const [index, { question, options }] of drawn.entries()) {
    if (index > 0) await app.button(text.next).click();
    const lines = await app.visibleLines();
    expect(lines.slice(2, 4 + options.length))
      .toEqual([question.stem, expect.stringMatching(/^Choose \d$/), ...options.map((option) => option.text)]);
    await expectNoElements();
    await app.answer('wrong');
  }
  await app.finish();

  await expect(app.failed).toHaveCount(5);
  for (const [index, { question, options }] of drawn.entries()) {
    const explanations = options.map((option) => option.explanation).filter((explanation) => explanation !== null);
    if (question.explanation !== null) explanations.push(`${text.explanation} ${question.explanation}`);
    expect(await app.visibleLines(app.failed.nth(index))).toEqual(expect.arrayContaining([
      question.stem, ...options.map((option) => option.text), ...explanations, text.sourceLesson(question), text.sourceKeys(question),
    ]));
  }
  await expectNoElements();
  expect(asked).toEqual([]);
});

test.describe('nothing is left behind', () => {
  test('in the browser: its storage is empty, and its title, address and history are the same', async ({ app }) => {
    const trace = () => app.page.evaluate(() => ({ title: document.title, address: location.href, entries: history.length }));
    const before = await trace();
    expect(before).toMatchObject({ title: text.appName, address: appUrl });
    await app.importFile(lighthouse());
    expect(await trace()).toEqual(before);
    await app.startTest(5);
    await app.answerAll(['right', 'wrong', 'right', 'wrong', 'right']);
    expect(await trace()).toEqual(before);
    await app.finish();
    expect(await trace()).toEqual(before);

    // On a file:// page, the service workers can't even be asked.
    expect(await app.page.evaluate(async () => ({
      localStorage: localStorage.length,
      sessionStorage: sessionStorage.length,
      cookies: document.cookie,
      databases: await indexedDB.databases(),
      caches: await caches.keys(),
    }))).toEqual({ localStorage: 0, sessionStorage: 0, cookies: '', databases: [], caches: [] });
  });

  test("by the script: it doesn't name any function that stores something", async () => {
    const page = await readFile(fileURLToPath(appUrl), 'utf8');
    expect(page).toContain('addEventListener');
    const names = /localStorage|sessionStorage|indexedDB|\bcaches\b|cookie|serviceWorker|getDirectory|FilePicker|pushState|replaceState/gi;
    expect(page.match(names)).toBeNull();
  });

  // Edge writes the state of its open tabs to disk, to restore them. `autocomplete="off"` keeps the forms out of it.
  // It is closed on each screen, because a state that is replaced soon may never be written.
  for (const screen of ['main', 'test', 'review'] as const) {
    test(`on disk, when Edge is closed on the ${screen} screen: no text of the course, and no selection`, async ({ playwright, channel }, testInfo) => {
      test.slow();
      /** Uses the app in a profile of its own, and returns which of the searched texts the profile's files have. */
      const traces = async (profile: string, removeAttribute: boolean): Promise<string[]> => {
        const folder = testInfo.outputPath(profile);
        const context = await playwright.chromium.launchPersistentContext(folder, { channel: channel! });
        const page = context.pages()[0]!;
        const problems = watchPage(page);
        if (removeAttribute) {
          await page.addInitScript(() => new MutationObserver(() => {
            for (const form of document.querySelectorAll('form')) form.removeAttribute('autocomplete');
          }).observe(document, { childList: true, subtree: true }));
        }
        const app = new App(page, (name) => testInfo.outputPath(name));
        await openApp(page);
        await app.importFile(lighthouse());
        await app.lengthField.fill('2');
        if (screen !== 'main') {
          await app.startTest(2);
          await app.answerAll(['wrong', 'wrong']);
        }
        if (screen === 'review') await app.finish();
        const title = await page.getByRole('heading', { level: 1 }).innerText();
        // Edge notes the state about a second after it changes.
        await page.waitForTimeout(2500);
        expect(problems).toEqual([]);
        await context.close();

        const { course, notice, questions } = lighthouse();
        const searched = [
          'serialized form state', course, notice,
          ...questions.flatMap(({ id, question, options }) => [id, question, ...options.map((option) => option.text)]),
        ];
        // The main screen's title is the page's own.
        if (screen !== 'main') searched.push(title);
        const entries = await readdir(folder, { recursive: true, withFileTypes: true });
        const files = await Promise.all(entries.filter((entry) => entry.isFile())
          .map((entry) => readFile(join(entry.parentPath, entry.name))));
        const has = (wanted: string) =>
          files.some((content) => content.includes(wanted, 0, 'utf8') || content.includes(wanted, 0, 'utf16le'));
        // The address is in the history, so the files that were read are the right ones.
        expect(has(appUrl)).toBe(true);
        await rm(folder, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 });
        return searched.filter(has);
      };

      expect(await traces('profile', false)).toEqual([]);
      // Without the attribute, the same search finds the state. So it would find it above, if it were there.
      if (screen !== 'review') expect(await traces('profile-without-attribute', true)).toEqual(['serialized form state']);
    });
  }
});
