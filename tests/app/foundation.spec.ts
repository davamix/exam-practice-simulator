import { readdir } from 'node:fs/promises';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import packageFile from '../../package.json' with { type: 'json' };
import { watchPage } from './app-test.ts';
import { appUrl, distFolder, openApp } from './open-app.ts';

test('the build makes only the one file', async () => {
  expect(await readdir(distFolder)).toEqual(['exam-practice-simulator.html']);
});

test('the file opens from disk, and its script and styles work', async ({ page }) => {
  const problems: string[] = [];
  page.on('console', (message) => problems.push(`${message.type()}: ${message.text()}`));
  page.on('pageerror', (error) => problems.push(error.message));
  await openApp(page);

  expect(new URL(page.url()).protocol).toBe('file:');
  await expect(page).toHaveTitle('Exam practice simulator');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Exam practice simulator');
  await expect(page.locator('body')).toHaveCSS('margin', '0px');
  expect(problems).toEqual([]);
});

test('the page has the version of package.json', async ({ page }) => {
  await openApp(page);
  const versions = await page.locator('meta[name=version]').evaluateAll((all) => all.map((meta) => meta.getAttribute('content')));

  expect(versions).toEqual([packageFile.version]);
});

test('opening the page requests nothing but the file itself', async ({ page }) => {
  const requests: string[] = [];
  page.on('request', (request) => requests.push(request.url()));
  await openApp(page);
  await page.waitForLoadState('networkidle');

  expect(requests).toEqual([appUrl]);
});

test("the page's policy refuses a connection", async ({ page }) => {
  await openApp(page);
  const result = await page.evaluate(async () => {
    const violation = new Promise<string>((resolve) => {
      document.addEventListener('securitypolicyviolation', (event) => resolve(event.effectiveDirective), { once: true });
    });
    const outcome = await fetch('https://example.com/').then(() => 'connected', () => 'refused');
    return { outcome, directive: await violation };
  });

  expect(result).toEqual({ outcome: 'refused', directive: 'connect-src' });
});

test("the page's policy refuses a script that isn't its own", async ({ page }) => {
  await openApp(page);
  const result = await page.evaluate(async () => {
    const violation = new Promise<string>((resolve) => {
      document.addEventListener('securitypolicyviolation', (event) => resolve(event.effectiveDirective), { once: true });
    });
    const script = document.createElement('script');
    script.textContent = 'document.title = "injected";';
    document.body.append(script);
    return { directive: await violation, title: document.title };
  });

  expect(result).toEqual({ directive: 'script-src-elem', title: 'Exam practice simulator' });
});

test('the checks of every app test notice what the page must never do', async ({ page }) => {
  const problems = watchPage(page);
  await openApp(page);
  expect(problems).toEqual([]);

  await page.evaluate(() => console.log('a message'));
  await page.evaluate(() => void setTimeout(() => { throw new Error('a mistake'); }));
  await page.evaluate(() => fetch('https://example.com/').catch(() => null));
  await page.goto(`${appUrl}.missing`).catch(() => null);
  await expect.poll(() => problems).toEqual(expect.arrayContaining([
    'console, log: a message',
    'error: a mistake',
    expect.stringMatching(/^console, error: .*Content Security Policy/),
    `request: ${appUrl}.missing`,
  ]));
});

test('axe finds no accessibility problem', async ({ page }) => {
  await openApp(page);
  const { violations } = await new AxeBuilder({ page }).analyze();

  expect(violations.map((violation) => `${violation.id}: ${violation.help}`)).toEqual([]);
});
