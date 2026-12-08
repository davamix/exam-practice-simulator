// Makes the app one HTML file that opens from disk: a page opened from `file://` can't load a separate module script.
import { createHash } from 'node:crypto';
import type { Plugin } from 'vite';

function hash(content: string): string {
  return `'sha256-${createHash('sha256').update(content, 'utf8').digest('base64')}'`;
}

/** The Content Security Policy that allows exactly this script and these styles. */
export function contentSecurityPolicy(script: string, styles: string): string {
  return [
    "default-src 'none'",
    `script-src ${hash(script)}`,
    `style-src ${hash(styles)}`,
    "base-uri 'none'",
    "form-action 'none'",
  ].join('; ');
}

/** Throws when the browser would read the content, inside its element, as something else than what was hashed. */
function checkInline(name: string, content: string, forbidden: readonly string[]): void {
  for (const text of forbidden) {
    if (content.toLowerCase().includes(text)) throw new Error(`${name} can't be put into the page: it contains "${text}".`);
  }
  // The browser turns it into a line feed before computing the hash.
  if (content.includes('\r')) throw new Error(`${name} can't be put into the page: it contains a carriage return.`);
}

/** The page with the policy, the version, the styles and the script inside it. Throws when they can't be put in safely. */
export function inlinePage(page: { html: string; script: string; styles: string; version: string }): string {
  const { html, script, styles, version } = page;
  if (!/^\d+\.\d+\.\d+$/.test(version)) throw new Error(`The version must be three numbers with dots, not "${version}".`);
  checkInline('The script', script, ['</script', '<!--']);
  checkInline('The style sheet', styles, ['</style']);
  const start = html.indexOf('<head>') + '<head>'.length;
  const end = html.indexOf('</head>');
  if (start < '<head>'.length || end < start) throw new Error('The page has no <head> and </head>.');
  // Joined, not replaced: `replace` would interpret `$&` and similar patterns in the script.
  return [
    html.slice(0, start),
    `<meta http-equiv="Content-Security-Policy" content="${contentSecurityPolicy(script, styles)}">`,
    `<meta name="version" content="${version}">`,
    html.slice(start, end),
    `<style>${styles}</style>`,
    `<script type="module">${script}</script>`,
    html.slice(end),
  ].join('');
}

/** Removes the one element that loads this file. */
function removeReference(html: string, element: RegExp, fileName: string): string {
  const parts = html.split(element);
  const loaded = html.match(element);
  if (parts.length !== 2 || !loaded?.[0].includes(fileName)) throw new Error(`The page doesn't load ${fileName} exactly once.`);
  return parts.join('');
}

/** The Vite plugin that replaces the build's output with the one file. */
export function singleFile(fileName: string, version: string): Plugin {
  return {
    name: 'single-file',
    apply: 'build',
    enforce: 'post',
    generateBundle(_, bundle) {
      const files = Object.values(bundle);
      const scripts = files.filter((file) => file.type === 'chunk');
      const assets = files.filter((file) => file.type === 'asset');
      const pages = assets.filter((file) => file.fileName.endsWith('.html'));
      const sheets = assets.filter((file) => file.fileName.endsWith('.css'));
      const [script] = scripts;
      const [page] = pages;
      const [sheet] = sheets;
      if (!script || !page || scripts.length + pages.length !== 2 || sheets.length > 1 || files.length !== 2 + sheets.length) {
        const names = files.map((file) => file.fileName).join(', ');
        throw new Error(`The app must be one page, one script and at most one style sheet, but the build made: ${names}.`);
      }

      const asText = (source: string | Uint8Array) => (typeof source === 'string' ? source : new TextDecoder().decode(source));
      let html = removeReference(asText(page.source), /\s*<script\b[^>]*><\/script>/g, script.fileName);
      if (sheet) html = removeReference(html, /\s*<link\b[^>]*>/g, sheet.fileName);
      const source = inlinePage({ html, script: script.code, styles: sheet ? asText(sheet.source) : '', version });

      for (const name of Object.keys(bundle)) delete bundle[name];
      this.emitFile({ type: 'asset', fileName, source });
    },
  };
}
