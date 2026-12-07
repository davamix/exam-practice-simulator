// What must hold on every screen: the widths and long texts of NF-6 and NF-8, and the contrast of NF-11.
import AxeBuilder from '@axe-core/playwright';
import { text } from '../../src/ui/text.ts';
import { END, lighthouse, longTextsFile } from '../fixtures/question-files.ts';
import type { QuestionFile } from '../fixtures/question-files.ts';
import { expect, test } from './app-test.ts';
import type { App } from './app-test.ts';

/** Goes through every screen with this file, and calls `check` on each one. */
async function visitEveryScreen(app: App, file: QuestionFile, check: (screen: string) => Promise<void>): Promise<void> {
  // A single-choice question with explanations in its options, and a multi-select one with its own.
  const [single, multiple] = file.questions;
  await app.fixDraw(file, [single!.id, multiple!.id]);
  await check('the main screen before an import');
  await app.importFile(file);
  await check('the main screen with a course');

  const broken = structuredClone(file);
  broken.questions[3]!.lesson = '';
  await app.chooseFile(JSON.stringify(broken));
  await expect(app.refusal).toContainText(file.questions[3]!.id);
  await check('the main screen with a refused file');
  await app.lengthField.fill('6');
  await check("the main screen with a length that isn't allowed");

  await app.startTest(2);
  await check('a single-choice question');
  await app.answerAll(['wrong', 'wrong']);
  expect((await app.options()).some((option) => !option.enabled)).toBe(true);
  await check('a multi-select question with N selected');
  for (const [button, words] of [[text.abandonTest, text.askToAbandon], [text.finishTest, text.askToFinish]] as const) {
    await app.button(button).click();
    await expect(app.dialog).toHaveAccessibleName(words.title);
    await check(`the dialog "${words.title}"`);
    await app.page.keyboard.press('Escape');
  }
  await app.finish();
  await expect(app.failed).toHaveCount(2);
  await check('the review with failed questions');

  await app.button(text.newTest).click();
  await app.startTest(1);
  await app.answer('right');
  await app.finish();
  await expect(app.main).toContainText(text.noneFailed);
  await check('the review without failed questions');
}

/** Runs in the page. Says which texts can't be read in full, and gives the number of characters of the longest line. */
function measureTexts(): { problems: string[]; longestLine: number; texts: string[] } {
  const problems = new Set<string>();
  const { clientWidth, scrollWidth } = document.documentElement;
  if (scrollWidth > clientWidth) problems.add(`the page is ${scrollWidth} pixels wide, in a window of ${clientWidth}`);

  // Behind an open dialog, the page can't be used, and the dialog may cover it.
  const root = document.querySelector('dialog[open]') ?? document.body;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  const texts: string[] = [];
  const rects: { name: string; rect: DOMRect }[] = [];
  let longestLine = 0;
  let line = null as { block: Element; top: number; length: number } | null;
  while (walker.nextNode()) {
    const node = walker.currentNode as Text;
    const parent = node.parentElement!;
    if (node.data.trim() === '' || parent.closest('script, style') || !parent.checkVisibility()) continue;
    texts.push(node.data);
    const name = `"${node.data.slice(0, 25)}" in ${parent.tagName}`;

    range.selectNodeContents(node);
    for (const rect of range.getClientRects()) {
      rects.push({ name, rect });
      if (rect.left < 0 || rect.right > clientWidth) problems.add(`${name} is outside the window`);
      for (let box = parent; box !== document.documentElement; box = box.parentElement!) {
        // A line's characters can be a little taller than the line itself.
        const edge = box.getBoundingClientRect();
        const inside = rect.left >= edge.left - 1 && rect.right <= edge.right + 1
          && rect.top >= edge.top - 4 && rect.bottom <= edge.bottom + 4;
        if (!inside) problems.add(`${name} is outside its ${box.tagName}`);
      }
    }

    // Counts the characters of each line, as the browser broke them. A line can have more than one text node.
    const block = [...ancestors(parent)].find((element) => getComputedStyle(element).display !== 'inline')!;
    for (let index = 0; index < node.length; index++) {
      range.setStart(node, index);
      range.setEnd(node, index + 1);
      const rect = range.getClientRects()[0];
      if (rect !== undefined && rect.width > 0 && (line?.block !== block || rect.top > line.top + 4)) {
        line = { block, top: rect.top, length: 0 };
      }
      if (line !== null) longestLine = Math.max(longestLine, ++line.length);
    }
  }

  rects.forEach((one, index) => {
    for (const other of rects.slice(index + 1)) {
      const width = Math.min(one.rect.right, other.rect.right) - Math.max(one.rect.left, other.rect.left);
      const height = Math.min(one.rect.bottom, other.rect.bottom) - Math.max(one.rect.top, other.rect.top);
      if (width > 1 && height > 8) problems.add(`${one.name} covers ${other.name}`);
    }
  });
  return { problems: [...problems], longestLine, texts };

  function* ancestors(element: Element): Generator<Element> {
    for (let current: Element | null = element; current !== null; current = current.parentElement) yield current;
  }
}

/** Runs in the page. Lists the visible texts that have less than 4.5:1 with their background, by the computed colours. */
function findLowContrast(): { checked: number; low: string[] } {
  type Colour = [red: number, green: number, blue: number, alpha: number];
  const parse = (colour: string): Colour => {
    const numbers = /^rgba?\(([^)]*)\)$/.exec(colour)?.[1]?.split(/[,/ ]+/).map(Number);
    if (numbers === undefined || numbers.some(Number.isNaN)) throw new Error(`a colour that the test can't read: ${colour}`);
    return [numbers[0]!, numbers[1]!, numbers[2]!, numbers[3] ?? 1];
  };
  const over = (front: Colour, back: Colour): Colour =>
    [0, 1, 2].map((part) => front[part]! * front[3] + back[part]! * (1 - front[3])).concat(1) as Colour;
  const backgroundOf = (element: Element | null): Colour => {
    if (element === null) return [255, 255, 255, 1];
    const own = parse(getComputedStyle(element).backgroundColor);
    return own[3] === 1 ? own : over(own, backgroundOf(element.parentElement));
  };
  const luminance = (colour: Colour) => {
    const [red, green, blue] = colour.slice(0, 3).map((part) => {
      const value = part / 255;
      return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * red! + 0.7152 * green! + 0.0722 * blue!;
  };

  const root = document.querySelector('dialog[open]') ?? document.body;
  const elements = [...root.querySelectorAll('*')].filter((element) => {
    if (element.matches('script, style') || !element.checkVisibility()) return false;
    const hasText = [...element.childNodes].some((node) => node.nodeType === Node.TEXT_NODE && node.textContent!.trim() !== '');
    return hasText || element.matches('input[type=text]');
  });
  const low = elements.flatMap((element) => {
    const background = backgroundOf(element);
    const colour = parse(getComputedStyle(element).color);
    for (let box: Element | null = element; box !== null; box = box.parentElement) colour[3] *= Number(getComputedStyle(box).opacity);
    const [lighter, darker] = [luminance(over(colour, background)), luminance(background)].sort((a, b) => b - a);
    const contrast = (lighter! + 0.05) / (darker! + 0.05);
    return contrast < 4.5 ? [`${contrast.toFixed(2)}:1, "${(element.textContent ?? '').slice(0, 25)}" in ${element.tagName}`] : [];
  });
  return { checked: elements.length, low };
}

for (const width of [800, 2560]) {
  for (const kind of ['words', 'unbroken'] as const) {
    test(`every screen shows long texts in full in a window ${width} pixels wide: ${kind}`, async ({ app }) => {
      test.slow();
      await app.page.setViewportSize({ width, height: 900 });
      await visitEveryScreen(app, longTextsFile(kind), async (screen) => {
        const { problems, longestLine, texts } = await app.page.evaluate(measureTexts);
        expect.soft(problems, screen).toEqual([]);
        // Without spaces, a line has as many characters as fit: NF-8 is about lines of words.
        if (kind === 'words') expect.soft(longestLine, screen).toBeLessThanOrEqual(90);
        const long = texts.filter((shown) => shown.length >= 250);
        if (screen.startsWith('a ') || screen.endsWith('with failed questions')) {
          expect.soft(long.length, screen).toBeGreaterThan(1);
          expect.soft(long.filter((shown) => !shown.endsWith(END)), screen).toEqual([]);
        }
        // To look at: they stay in test-results/.
        await app.page.screenshot({ path: test.info().outputPath(`${screen.replaceAll(/[^a-z ]/gi, '')}.png`), fullPage: true });
      });
    });
  }
}

test('every screen passes axe, and every text has a contrast of 4.5:1', async ({ app }) => {
  test.slow();
  await visitEveryScreen(app, lighthouse(), async (screen) => {
    const { violations } = await new AxeBuilder({ page: app.page }).analyze();
    expect.soft(violations.map((violation) => `${violation.id}: ${violation.help}`), screen).toEqual([]);

    const { checked, low } = await app.page.evaluate(findLowContrast);
    expect.soft(checked, screen).toBeGreaterThan(2);
    expect.soft(low, screen).toEqual([]);
    // The mouse over a button changes its colours. axe leaves out the disabled ones, and this doesn't.
    const buttons = (await app.dialog.isVisible()) ? app.dialog.getByRole('button') : app.page.getByRole('button');
    for (const button of await buttons.all()) {
      await button.hover({ force: true });
      expect.soft((await app.page.evaluate(findLowContrast)).low, `${screen}, the mouse on ${await button.innerText()}`).toEqual([]);
    }
  });
});
