// Starts Vitest from this folder's real path.
//
// On Windows, VS Code can start a terminal in `f:\…` instead of `F:\…`. Vitest is then loaded twice, once from each, and
// every test file fails with "Cannot read properties of undefined (reading 'config')". No Vitest or Vite option avoids it.
import { spawnSync } from 'node:child_process';
import { realpathSync } from 'node:fs';
import { join } from 'node:path';

const root = realpathSync.native(join(import.meta.dirname, '..'));
const vitest = join(root, 'node_modules', 'vitest', 'vitest.mjs');
const result = spawnSync(process.execPath, [vitest, ...process.argv.slice(2)], { cwd: root, stdio: 'inherit' });
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
