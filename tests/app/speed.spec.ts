// The limits of NF-9, with 250 questions that have the longest texts of NF-6. The time is measured inside the page, from
// the user's action to the first frame that shows its result (P4-D1): Playwright's own time for a click isn't the app's.
//
// These tests are a Playwright project of their own, which runs after all the others (P4-D2). To run only them:
// `npx playwright test --project=speed --no-deps`
import type { Page } from '@playwright/test';
import { text } from '../../src/ui/text.ts';
import { generatedFile, longTextsFile } from '../fixtures/question-files.ts';
import { expect, test } from './app-test.ts';
import { openApp } from './open-app.ts';

const QUESTIONS = 250;

/** Does `act`, and returns the milliseconds from its event in the page to the first frame that shows the result. */
async function timeToShow(page: Page, event: 'change' | 'click', act: () => Promise<void>): Promise<number> {
  // In an object, because Playwright would wait for the promise itself.
  const measurement = await page.evaluateHandle((event) => ({
    time: new Promise<number>((resolve) => {
      const content = new MutationObserver(() => {
        content.disconnect();
        // The browser draws the frame after this callback, so the time ends in the first task after it.
        requestAnimationFrame(() => {
          const { port1, port2 } = new MessageChannel();
          port1.onmessage = () => resolve(performance.now() - start);
          port2.postMessage(null);
        });
      });
      let start: number;
      document.addEventListener(event, ({ timeStamp }) => {
        start = timeStamp;
        content.observe(document.querySelector('main')!, { childList: true, characterData: true, subtree: true });
      }, { capture: true, once: true });
    }),
  }), event);
  await act();
  return measurement.evaluate(({ time }) => time);
}

/** Prints the longest time. On the user's PC, it must be within the limit: CI's computers are slower, and not all alike. */
function checkTimes(what: string, times: readonly number[], limit: number): void {
  const longest = Math.max(...times);
  console.log(`${what}: at most ${limit} ms. Measured ${times.length} times, the longest ${Math.ceil(longest)} ms.`);
  if (!process.env['CI']) expect(longest, what).toBeLessThanOrEqual(limit);
}

test(`importing ${QUESTIONS} questions takes at most 1 second`, async ({ app, page }) => {
  const file = generatedFile(QUESTIONS, longTextsFile('words'));
  const times: number[] = [];
  for (let count = 0; count < 5; count++) {
    await openApp(page);
    times.push(await timeToShow(page, 'change', () => app.importFile(file)));
  }
  checkTimes(`Importing ${QUESTIONS} questions`, times, 1000);
});

test('showing the next question takes at most 100 ms', async ({ app, page }) => {
  await app.importFile(generatedFile(QUESTIONS, longTextsFile('words')));
  await app.startTest(QUESTIONS);
  const times: number[] = [];
  for (let position = 2; position <= 41; position++) {
    await app.answer('right');
    times.push(await timeToShow(page, 'click', () => app.button(text.next).click()));
    await expect(app.title(text.position(position, QUESTIONS))).toBeVisible();
  }
  checkTimes('Showing the next question', times, 100);
});
