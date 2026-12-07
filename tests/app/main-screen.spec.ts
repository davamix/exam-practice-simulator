import type { ImportProblem } from '../../src/core/question-file.ts';
import { problemText, text } from '../../src/ui/text.ts';
import { generatedFile, lighthouse } from '../fixtures/question-files.ts';
import { expect, test } from './app-test.ts';

/** The example's file, with a problem in a question. */
function brokenFile(): unknown {
  const file = lighthouse();
  file.questions[1]!.lesson = ' ';
  return file;
}

const refusedFiles: { name: string; fileName?: string; content: () => string; problem: ImportProblem }[] = [
  { name: "isn't JSON", content: () => 'not a question file', problem: { kind: 'not-json' } },
  {
    name: 'has another version',
    content: () => JSON.stringify({ ...lighthouse(), version: 2 }),
    problem: { kind: 'unsupported-version', version: 2 },
  },
  {
    name: 'has a problem in a question',
    content: () => JSON.stringify(brokenFile()),
    problem: {
      kind: 'broken-rule', rule: 'text', field: 'lesson', question: { position: 2, name: 'm01-q02' }, option: null,
    },
  },
  {
    name: "can't be read",
    fileName: 'unreadable.json',
    content: () => JSON.stringify(generatedFile(7)),
    problem: { kind: 'unreadable' },
  },
];

test.describe('before an import', () => {
  test('the main screen says that a file is needed, and has no way to start', async ({ app }) => {
    expect(await app.visibleLines()).toEqual([text.appName, text.fileNeeded, text.importFirst]);
    await expect(app.page.getByRole('button')).toHaveCount(1);
    await expect(app.page.getByRole('textbox')).toHaveCount(0);
  });

  test('a refused file shows its message, and there is still no way to start', async ({ app }) => {
    await app.chooseFile('not a question file');
    await expect(app.refusal).toHaveText(problemText({ kind: 'not-json' }));
    expect(await app.visibleLines())
      .toEqual([text.appName, text.fileNeeded, text.importFirst, problemText({ kind: 'not-json' })]);
  });
});

test.describe('importing a file', () => {
  test('shows its course, its questions, its date, its notice and the default length', async ({ app }) => {
    await app.importFile(lighthouse());
    const lines = await app.visibleLines();
    expect(lines).toEqual([
      text.appName,
      'Lighthouse Keeping Basics',
      expect.stringMatching(/^5 questions\b.*\b2026-12-01$/),
      text.importAnother,
      text.testLength,
      text.lengthRange(5),
      text.startTest,
      'Invented content for tests and documentation.',
    ]);
    await expect(app.lengthField).toHaveValue('5');
    await expect(app.startButton).toBeEnabled();
    await expect(app.importButton).toBeFocused();
  });

  test('of 250 questions sets the length to 65', async ({ app }) => {
    await app.importFile(generatedFile(250));
    await expect(app.lengthField).toHaveValue('65');
    await expect(app.main).toContainText(text.lengthRange(250));
  });

  test('that starts with an invisible mark (BOM) works', async ({ app }) => {
    await app.chooseFile(String.fromCodePoint(0xfeff) + JSON.stringify(lighthouse()));
    await expect(app.lengthField).toHaveValue('5');
  });

  test('without choosing one changes nothing', async ({ app }) => {
    await app.importFile(lighthouse());
    await app.lengthField.fill('4');
    const before = await app.visibleLines();
    const dialog = app.page.waitForEvent('filechooser');
    await app.importButton.click();
    await (await dialog).setFiles([]);
    expect(await app.visibleLines()).toEqual(before);
    await expect(app.lengthField).toHaveValue('4');
  });

  test('again, after changing the length, brings back the default', async ({ app }) => {
    await app.importFile(lighthouse());
    await app.lengthField.fill('2');
    await app.chooseFile(JSON.stringify(lighthouse()));
    await expect(app.lengthField).toHaveValue('5');
    // Playwright reports every choice. The browser reports the same file only when the control was emptied before.
    await expect(app.fileInput).toHaveValue('');
  });

  test('of another course replaces the first one', async ({ app }) => {
    await app.importFile(lighthouse());
    await app.importFile({ ...generatedFile(7), course: 'Harbour Basics', generated: '2026-12-02', notice: 'Also invented.' });
    expect(await app.visibleLines()).toEqual([
      text.appName,
      'Harbour Basics',
      expect.stringMatching(/^7 questions\b.*\b2026-12-02$/),
      text.importAnother,
      text.testLength,
      text.lengthRange(7),
      text.startTest,
      'Also invented.',
    ]);
    await expect(app.lengthField).toHaveValue('7');
  });
});

test.describe('a refused file', () => {
  for (const { name, fileName, content, problem } of refusedFiles) {
    test(`that ${name} shows its message, and the course and the length stay`, async ({ app }) => {
      // No file on disk is unreadable for long enough, so the browser's function fails for this one (P3-D9).
      await app.page.addInitScript(() => {
        const read = File.prototype.text;
        File.prototype.text = function () {
          return this.name === 'unreadable.json' ? Promise.reject(new DOMException('', 'NotReadableError')) : read.call(this);
        };
      });
      await app.page.reload();
      await app.importFile(lighthouse());
      await app.lengthField.fill('4');
      const before = await app.visibleLines();

      await app.chooseFile(content(), fileName);
      const message = `${problemText(problem)} ${text.stillLoaded('Lighthouse Keeping Basics')}`;
      await expect(app.refusal).toHaveText(message);
      expect(await app.visibleLines()).toEqual(before.toSpliced(before.indexOf(text.importAnother) + 1, 0, message));
      await expect(app.lengthField).toHaveValue('4');
      await expect(app.importButton).toBeFocused();
      await expect(app.fileInput).toHaveValue('');

      await app.importFile(lighthouse());
      await expect(app.refusal).toHaveCount(0);
      expect(await app.visibleLines()).toEqual(before);
    });
  }

  test('is announced again when it is refused again for the same reason', async ({ app }) => {
    await app.chooseFile('not a question file');
    const first = await app.refusal.elementHandle();
    await app.chooseFile('not a question file');
    await expect.poll(() => first!.evaluate((message) => message.isConnected)).toBe(false);
    await expect(app.refusal).toHaveText(problemText({ kind: 'not-json' }));
  });

  test("isn't announced again while the user changes the length", async ({ app }) => {
    await app.importFile(lighthouse());
    await app.chooseFile('not a question file');
    const message = await app.refusal.elementHandle();
    await app.lengthField.fill('3');
    expect(await message!.evaluate((element) => element.isConnected)).toBe(true);
  });
});

test.describe('the test length', () => {
  for (const entry of ['0', '6', 'four', '']) {
    test(`"${entry}" shows the allowed range, and the test can't be started`, async ({ app }) => {
      await app.importFile(lighthouse());
      await app.lengthField.fill(entry);
      await expect(app.main).toContainText(text.lengthNotAllowed(5));
      await expect(app.lengthField).toHaveAttribute('aria-invalid', 'true');
      await expect(app.startButton).toBeDisabled();
      await app.lengthField.press('Enter');
      await app.startButton.click({ force: true });
      await expect(app.title(text.appName)).toBeVisible();
      await expect(app.lengthField).toHaveValue(entry);

      await app.lengthField.fill('5');
      await expect(app.main).not.toContainText(text.lengthNotAllowed(5));
      await expect(app.lengthField).toHaveAttribute('aria-invalid', 'false');
      await expect(app.startButton).toBeEnabled();
    });
  }

  for (const length of [1, 5]) {
    test(`${length} starts a test of that length, with the button and with Enter`, async ({ app }) => {
      await app.importFile(lighthouse());
      await app.startTest(length);

      await app.page.reload();
      await app.importFile(lighthouse());
      await app.lengthField.fill(String(length));
      await app.lengthField.press('Enter');
      await expect(app.title(text.position(1, length))).toBeVisible();
    });
  }

  test('can be typed in the middle of the field', async ({ app }) => {
    await app.importFile(generatedFile(250));
    await app.lengthField.press('Home');
    await app.lengthField.pressSequentially('12');
    await expect(app.lengthField).toHaveValue('1265');
  });
});

test('reloading the main screen leaves no course, and the browser asks nothing', async ({ app }) => {
  const asked: string[] = [];
  app.page.on('dialog', (dialog) => {
    asked.push(dialog.type());
    void dialog.accept();
  });
  await app.importFile(lighthouse());
  await app.page.reload();
  expect(await app.visibleLines()).toEqual([text.appName, text.fileNeeded, text.importFirst]);
  expect(asked).toEqual([]);
});
