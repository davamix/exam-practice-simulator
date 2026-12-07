// Playwright's `test` with the app open from disk, the checks that every app test makes, and what a user does.
// The texts come from src/ui/text.ts, so the wording can change without breaking a test (P3-D12).
import { writeFile } from 'node:fs/promises';
import { expect, test as base } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';
import { drawTest } from '../../src/core/draw.ts';
import type { TestQuestion } from '../../src/core/draw.ts';
import { text } from '../../src/ui/text.ts';
import { bankOf, seeded, sequence } from '../core/helpers.ts';
import type { QuestionFile } from '../fixtures/question-files.ts';
import { appUrl, openApp } from './open-app.ts';

export { expect } from '@playwright/test';

/**
 * A list that gets what the app must never do: write to the console, throw an error, or request anything but its own
 * file. A violation of the page's policy is in the console too.
 */
export function watchPage(page: Page): readonly string[] {
  const problems: string[] = [];
  page.on('console', (message) => problems.push(`console, ${message.type()}: ${message.text()}`));
  page.on('pageerror', (error) => problems.push(`error: ${error.message}`));
  page.on('request', (request) => {
    if (request.url() !== appUrl) problems.push(`request: ${request.url()}`);
  });
  return problems;
}

/** A question, as it is in the question file. */
export type FileQuestion = QuestionFile['questions'][number];

/** The random numbers with which the core's shuffle puts these items first, in this order. */
function numbersForOrder(items: readonly string[], first: readonly string[]): number[] {
  const wanted = [...first, ...items.filter((item) => !first.includes(item))];
  const current = [...items];
  const numbers: number[] = [];
  for (let last = items.length - 1; last > 0; last--) {
    const chosen = current.indexOf(wanted[last]!);
    numbers.push((chosen + 0.5) / (last + 1));
    [current[last], current[chosen]] = [current[chosen]!, current[last]!];
  }
  return numbers;
}

/** The open app, with its controls and what a user does with them. */
export class App {
  readonly page: Page;
  /** Everything the app shows. */
  readonly main: Locator;
  readonly importButton: Locator;
  readonly fileInput: Locator;
  readonly refusal: Locator;
  readonly lengthField: Locator;
  readonly startButton: Locator;
  readonly stem: Locator;
  readonly dialog: Locator;
  /** The failed questions, in review. */
  readonly failed: Locator;
  /** The last file imported with `importFile`. */
  #file: QuestionFile | null = null;
  readonly #newPath: (name: string) => string;

  /** `newPath` gives the path of a temporary file with this name. */
  constructor(page: Page, newPath: (name: string) => string) {
    this.page = page;
    this.main = page.getByRole('main');
    this.importButton = this.button(text.importFirst).or(this.button(text.importAnother));
    this.fileInput = page.locator('input[type=file]');
    this.refusal = page.getByRole('alert');
    this.lengthField = page.getByLabel(text.testLength);
    this.startButton = this.button(text.startTest);
    this.dialog = page.getByRole('dialog');
    this.failed = page.locator('ol > li');
    this.stem = page.getByRole('group').getByRole('heading');
    this.#newPath = newPath;
    // Playwright takes over the file dialog while something listens to it. If that began with `chooseFile`, a key
    // pressed at once could open the browser's own dialog.
    page.on('filechooser', () => undefined);
  }

  button(name: string): Locator {
    return this.page.getByRole('button', { name, exact: true });
  }

  /** The screen's main heading, with exactly this text. */
  title(title: string): Locator {
    return this.page.getByRole('heading', { level: 1, name: title, exact: true });
  }

  /**
   * Chooses a file with this content in the browser's file dialog. The app may refuse it. `open` opens the dialog: by
   * itself, with a click.
   */
  async chooseFile(content: string, name = 'questions.json', open = () => this.importButton.click()): Promise<void> {
    const path = this.#newPath(name);
    await writeFile(path, content);
    const dialog = this.page.waitForEvent('filechooser');
    await open();
    await (await dialog).setFiles(path);
  }

  /** Imports a file that the app accepts. */
  async importFile(file: QuestionFile): Promise<void> {
    await this.chooseFile(JSON.stringify(file));
    await expect(this.page.getByRole('heading', { level: 2 })).toHaveText(file.course);
    this.#file = file;
  }

  /**
   * Opens the app again, so that its next test has the questions with these IDs, in this order (P3-D9). Returns the
   * test as the app will draw it, with the options in the order shown.
   */
  async fixDraw(file: QuestionFile, ids: readonly string[]): Promise<readonly TestQuestion[]> {
    const bank = bankOf(file);
    const inFile = bank.questions.map((question) => question.id);
    const numbers = [...numbersForOrder(inFile, ids), ...Array.from({ length: 10 * ids.length }, seeded(7))];
    await this.page.addInitScript((numbers) => {
      const random = Math.random;
      let next = 0;
      Math.random = () => numbers[next++] ?? random();
      // The app has taken the function by then. What else runs in the page, such as axe, would use up the numbers.
      document.addEventListener('DOMContentLoaded', () => (Math.random = random));
    }, numbers);
    await this.page.reload();
    return drawTest(bank, ids.length, sequence(...numbers));
  }

  /** From the main screen with a course loaded, starts a test of this length. */
  async startTest(length: number): Promise<void> {
    await this.lengthField.fill(String(length));
    await this.startButton.click();
    await expect(this.title(text.position(1, length))).toBeVisible();
  }

  /** The current question, found in the file by its stem. */
  async question(): Promise<FileQuestion> {
    const stem = await this.stem.innerText();
    const question = this.#file?.questions.find((question) => question.question === stem);
    if (question === undefined) throw new Error(`The file has no question "${stem}".`);
    return question;
  }

  /** The control of the option with this text. */
  option(optionText: string): Locator {
    return this.page.getByRole('group').getByLabel(optionText, { exact: true });
  }

  /** Clicks on the options with these texts, which selects or clears them. */
  async click(...optionTexts: string[]): Promise<void> {
    for (const optionText of optionTexts) {
      await this.page.getByRole('group').getByText(optionText, { exact: true }).click();
    }
  }

  /** Answers the current question, on which nothing is selected yet. A wrong answer has N options too. */
  async answer(how: 'right' | 'wrong'): Promise<void> {
    const { options } = await this.question();
    const correct = options.filter((option) => option.correct);
    const other = options.find((option) => !option.correct)!;
    await this.click(...(how === 'right' ? correct : [...correct.slice(1), other]).map((option) => option.text));
  }

  /** From the first question of a test on which nothing is selected yet, answers every question up to the final one. */
  async answerAll(how: readonly ('right' | 'wrong')[]): Promise<void> {
    for (const [index, each] of how.entries()) {
      if (index > 0) await this.button(text.next).click();
      await this.answer(each);
    }
  }

  /** Finishes the test from its answered final question, and confirms it. */
  async finish(): Promise<void> {
    await this.button(text.finishTest).click();
    await this.dialog.getByRole('button', { name: text.askToFinish.confirm }).click();
  }

  /** Abandons the test, and confirms it. */
  async abandon(): Promise<void> {
    await this.button(text.abandonTest).click();
    await this.dialog.getByRole('button', { name: text.askToAbandon.confirm }).click();
  }

  /** The same helpers, for another tab. `watchPage` doesn't watch it. */
  inTab(page: Page): App {
    return new App(page, this.#newPath);
  }

  /** The options of the current question, in the order shown. */
  async options(): Promise<{ text: string; type: string; selected: boolean; enabled: boolean }[]> {
    return this.page.getByRole('group').locator('label').evaluateAll((labels) => labels.map((label) => {
      const { type, checked, disabled } = (label as HTMLLabelElement).control as HTMLInputElement;
      return { text: (label as HTMLLabelElement).innerText.trim(), type, selected: checked, enabled: !disabled };
    }));
  }

  /** The texts of the selected options of the current question. */
  async selected(): Promise<string[]> {
    return (await this.options()).filter((option) => option.selected).map((option) => option.text);
  }

  /** The screen's buttons, and whether each is enabled. */
  async buttons(): Promise<Record<string, boolean>> {
    const buttons = await this.main.getByRole('button').evaluateAll((all) =>
      all.map((button) => [button.textContent, !(button as HTMLButtonElement).disabled] as const));
    return Object.fromEntries(buttons);
  }

  /** Every line of text that the user can see, from top to bottom, on the screen or in a part of it. */
  async visibleLines(part: Locator = this.main): Promise<string[]> {
    const shown = await part.innerText();
    return shown.split('\n').map((line) => line.trim()).filter((line) => line !== '');
  }
}

/** Opens the app before the test. After it, fails if the page did anything that `watchPage` lists. */
export const test = base.extend<{ app: App }>({
  app: async ({ page }, use, testInfo) => {
    const problems = watchPage(page);
    await openApp(page);
    await use(new App(page, (name) => testInfo.outputPath(name)));
    expect(problems, 'what the page must never do').toEqual([]);
  },
});
