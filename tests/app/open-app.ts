import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import type { Page } from '@playwright/test';

/** The folder the build writes to. */
export const distFolder = join(import.meta.dirname, '..', '..', 'dist');

/** The built app, as a `file://` address. */
export const appUrl = pathToFileURL(join(distFolder, 'exam-practice-simulator.html')).href;

/** Opens the built app from disk. */
export async function openApp(page: Page): Promise<void> {
  await page.goto(appUrl);
}
