import { mkdtemp, realpath, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { build } from 'vite';
import { afterEach, describe, expect, it } from 'vitest';
import { contentSecurityPolicy, inlinePage, singleFile } from '../../build/single-file.ts';

const html = '<!doctype html><html><head><meta charset="utf-8"><title>T</title></head><body><main></main></body></html>';
const script = 'document.title = "x";';
const styles = 'p { color: red }';

describe('contentSecurityPolicy', () => {
  it('allows only the given script and styles, by hash', () => {
    // The hashes were computed apart from this code, with: printf '%s' '<text>' | openssl dgst -sha256 -binary | base64
    expect(contentSecurityPolicy(script, styles)).toBe(
      "default-src 'none'; script-src 'sha256-SMvsNDpfnjuHfEuQmiwN5xVKOubsOJP6wvxn2UhM8x8='; style-src 'sha256-ngewhhP73WDIbgwseeu52VAAJgKdGUsu1IUQQsAm8m4='; base-uri 'none'; form-action 'none'",
    );
  });
});

describe('inlinePage', () => {
  it('puts the policy first, then the styles, then the script', () => {
    const page = inlinePage({ html, script, styles });
    const policy = page.indexOf(`<meta http-equiv="Content-Security-Policy" content="${contentSecurityPolicy(script, styles)}">`);
    const style = page.indexOf(`<style>${styles}</style>`);
    const code = page.indexOf(`<script type="module">${script}</script>`);
    expect(policy).toBeGreaterThan(page.indexOf('<head>'));
    expect(style).toBeGreaterThan(policy);
    expect(code).toBeGreaterThan(style);
    expect(page).toContain('<main></main>');
  });

  it("keeps patterns that JavaScript's replace treats specially", () => {
    const special = "const a = '$& $1 $$ $` $\'';";
    expect(inlinePage({ html, script: special, styles })).toContain(`<script type="module">${special}</script>`);
  });

  it.each([
    ['a script that ends its element', { script: 'const a = "</script>";' }, /<\/script/],
    ['a script that ends its element, in capitals', { script: 'const a = "</SCRIPT>";' }, /<\/script/],
    ['a script with an HTML comment', { script: 'const a = "<!--";' }, /<!--/],
    ['styles that end their element', { styles: 'p::after { content: "</style>" }' }, /<\/style/],
    ['a script with a carriage return', { script: 'let a;\r\nlet b;' }, /carriage return/],
    ['styles with a carriage return', { styles: 'p {}\r\n' }, /carriage return/],
    ['a page without a head', { html: '<p>no head</p>' }, /<head>/],
  ])('refuses %s', (_, change, message) => {
    expect(() => inlinePage({ html, script, styles, ...change })).toThrow(message);
  });
});

describe('singleFile', () => {
  const folders: string[] = [];
  afterEach(async () => {
    for (const folder of folders.splice(0)) await rm(folder, { recursive: true });
  });

  /** Builds a project with these files, and returns the files the build makes. */
  async function buildProject(files: Record<string, string>) {
    const root = await realpath(await mkdtemp(join(tmpdir(), 'single-file-')));
    folders.push(root);
    for (const [name, content] of Object.entries(files)) await writeFile(join(root, name), content);
    const result = await build({
      root,
      configFile: false,
      logLevel: 'silent',
      build: { write: false, modulePreload: false },
      plugins: [singleFile('app.html')],
    });
    if (!('output' in result)) throw new Error('not a single build');
    return result.output.map((file) => ({ name: file.fileName, content: 'source' in file ? String(file.source) : file.code }));
  }

  const page = (head: string) => `<!doctype html><html><head><title>T</title>${head}</head><body></body></html>`;
  const script = '<script type="module" src="/main.js"></script>';

  it('makes one file that loads nothing', async () => {
    const files = await buildProject({
      'index.html': page(`<link rel="stylesheet" href="/main.css">${script}`),
      'main.js': 'document.title = "from the script";',
      'main.css': 'p { color: red }',
    });
    expect(files.map((file) => file.name)).toEqual(['app.html']);
    expect(files[0]?.content).toContain('from the script');
    expect(files[0]?.content).toContain('color:red');
    expect(files[0]?.content).not.toMatch(/src=|href=/);
  });

  it('makes one file without styles', async () => {
    const files = await buildProject({ 'index.html': page(script), 'main.js': 'document.title = "x";' });
    expect(files.map((file) => file.name)).toEqual(['app.html']);
  });

  it('refuses a second script', async () => {
    const project = { 'index.html': page(script), 'main.js': 'import("./later.js");', 'later.js': 'document.title = "x";' };
    await expect(buildProject(project)).rejects.toThrow(/one page, one script .* but the build made: .*later/);
  });

  it('refuses an image', async () => {
    const image = `<svg xmlns="http://www.w3.org/2000/svg"><!-- ${'x'.repeat(5000)} --></svg>`;
    const project = { 'index.html': page(script), 'main.js': 'import url from "./big.svg"; document.title = url;', 'big.svg': image };
    await expect(buildProject(project)).rejects.toThrow(/one page, one script .* but the build made: .*big/);
  });
});
