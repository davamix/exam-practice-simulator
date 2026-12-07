import { realpathSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import type { Page } from '@playwright/test';

/** The folder the build writes to. Its real path, because Edge shows `F:` even when the tests start in `f:\…`. */
export const distFolder = realpathSync.native(join(import.meta.dirname, '..', '..', 'dist'));

/** The built app, as a `file://` address. */
export const appUrl = pathToFileURL(join(distFolder, 'exam-practice-simulator.html')).href;

/** Opens the built app from disk. */
export async function openApp(page: Page): Promise<void> {
  await page.goto(appUrl);
}
