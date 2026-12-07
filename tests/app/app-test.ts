// Playwright's `test` with the app open from disk, the checks that every app test makes, and what a user does.
// The texts come from src/ui/text.ts, so the wording can change without breaking a test (P3-D12).
import { writeFile } from 'node:fs/promises';
import { expect, test as base } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';
import { text } from '../../src/ui/text.ts';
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
    this.#newPath = newPath;
  }

  button(name: string): Locator {
    return this.page.getByRole('button', { name, exact: true });
  }

  /** The screen's main heading, with exactly this text. */
  title(title: string): Locator {
    return this.page.getByRole('heading', { level: 1, name: title, exact: true });
  }

  /** Chooses a file with this content in the browser's file dialog. The app may refuse it. */
  async chooseFile(content: string, name = 'questions.json'): Promise<void> {
    const path = this.#newPath(name);
    await writeFile(path, content);
    const dialog = this.page.waitForEvent('filechooser');
    await this.importButton.click();
    await (await dialog).setFiles(path);
  }

  /** Imports a file that the app accepts. */
  async importFile(file: QuestionFile): Promise<void> {
    await this.chooseFile(JSON.stringify(file));
    await expect(this.page.getByRole('heading', { level: 2 })).toHaveText(file.course);
  }

  /** From the main screen with a course loaded, starts a test of this length. */
  async startTest(length: number): Promise<void> {
    await this.lengthField.fill(String(length));
    await this.startButton.click();
    await expect(this.title(text.position(1, length))).toBeVisible();
  }

  /** Every line of text that the user can see, from top to bottom. */
  async visibleLines(): Promise<string[]> {
    const shown = await this.main.innerText();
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
