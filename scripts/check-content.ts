// Fails when the repository holds real question content (NF-4): a file in `questions/`, or a text from a file there.
//
// It looks at every file git tracks, and every new one it doesn't ignore. It never prints the text it finds, because
// CI's log is public. In CI there is no `questions/`, so only the first part applies.
//
// Before a release: `npm run check:content -- --history <file> …` also looks at the whole history, and at each file
// given, such as the one to be released.
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';

export interface RepositoryFile {
  /** From the repository's root, with `/`. In the history, the commit comes after it. */
  path: string;
  content: string;
}

/** A stem, an option or an explanation of a question file. */
export interface SourceText {
  /** The question's ID. */
  id: string;
  text: string;
}

export interface Finding {
  path: string;
  problem: string;
}

/**
 * How many consecutive words in common count as real content. With the first real file, 6 words cover every stem and
 * explanation. Shorter options, such as a service's name, can't be told from ordinary text.
 */
const WORDS = 6;

/** Every sequence of 6 consecutive words. Case and punctuation don't count. */
function sequences(text: string): string[] {
  const words = text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
  const result: string[] = [];
  for (let start = 0; start + WORDS <= words.length; start++) result.push(words.slice(start, start + WORDS).join(' '));
  return result;
}

/** Every stem, option and explanation of a question file. Throws when it isn't one, so that nothing is skipped silently. */
export function textsOf(file: unknown): SourceText[] {
  const { questions } = (file ?? {}) as { questions?: unknown };
  if (!Array.isArray(questions) || questions.length === 0) throw new Error('not a question file: it has no questions');
  const texts: SourceText[] = [];
  for (const { id, question, explanation, options } of questions) {
    if (typeof id !== 'string' || typeof question !== 'string' || !Array.isArray(options)) {
      throw new Error('not a question file: a question has no ID, stem or options');
    }
    const all: unknown[] = [question, explanation, ...options.flatMap((option) => [option.text, option.explanation])];
    for (const text of all) if (typeof text === 'string') texts.push({ id, text });
  }
  return texts;
}

/** The files that are in `questions/`, or have 6 consecutive words of one of the texts. */
export function findContent(files: readonly RepositoryFile[], texts: readonly SourceText[]): Finding[] {
  const ids = new Map<string, string>();
  for (const { id, text } of texts) for (const sequence of sequences(text)) ids.set(sequence, id);

  return files.flatMap(({ path, content }) => {
    if (path.toLowerCase().startsWith('questions/')) return [{ path, problem: 'is in the questions folder' }];
    const found = new Set(sequences(content).flatMap((sequence) => ids.get(sequence) ?? []));
    return [...found].map((id) => ({ path, problem: `has text from question ${id}` }));
  });
}

/** What git prints, in the repository with this root. */
function git(root: string, args: readonly string[], input = ''): Buffer {
  return execFileSync('git', args, { cwd: root, input, maxBuffer: 2 ** 30 });
}

function repositoryFiles(root: string): RepositoryFile[] {
  const list = git(root, ['ls-files', '-z', '--cached', '--others', '--exclude-standard']).toString();
  return [...new Set(list.split('\0'))]
    .filter((path) => path !== '' && existsSync(join(root, path)))
    .map((path) => ({ path, content: readFileSync(join(root, path), 'utf8') }));
}

/** The content of these git objects, by hash. */
function objectContents(root: string, hashes: readonly string[]): Map<string, string> {
  const contents = new Map<string, string>();
  const output = git(root, ['cat-file', '--batch'], hashes.map((hash) => `${hash}\n`).join(''));
  // For each object, a line with its hash, type and size, then the content and a line feed.
  for (let start = 0; start < output.length;) {
    const contentStart = output.indexOf('\n', start) + 1;
    const [hash, , size] = output.toString('utf8', start, contentStart - 1).split(' ');
    if (hash === undefined || size === undefined) throw new Error(`git has no object ${hash}`);
    const end = contentStart + Number(size);
    contents.set(hash, output.toString('utf8', contentStart, end));
    start = end + 1;
  }
  return contents;
}

/** Every version of every file, on every branch and tag, and the message of every commit. */
export function historyFiles(root: string): RepositoryFile[] {
  // The oldest first, so that each version is shown with the commit that added it. `--all` has the remote branches too.
  const commits = git(root, ['rev-list', '--all', '--topo-order', '--reverse']).toString().split('\n').filter((hash) => hash !== '');
  const versions = new Map<string, { path: string; hash: string; commit: string }>();
  for (const commit of commits) {
    // Each entry is "<mode> <type> <hash>", a tab and the path.
    for (const entry of git(root, ['ls-tree', '-r', '-z', '--full-tree', commit]).toString().split('\0')) {
      const [, hash, path] = /^\d+ blob (\w+)\t(.+)$/s.exec(entry) ?? [];
      const version = `${hash} ${path}`;
      if (hash !== undefined && path !== undefined && !versions.has(version)) versions.set(version, { path, hash, commit });
    }
  }

  const contents = objectContents(root, [...commits, ...new Set([...versions.values()].map((version) => version.hash))]);
  const shortHash = (commit: string) => commit.slice(0, 7);
  return [
    ...[...versions.values()].map(({ path, hash, commit }) =>
      ({ path: `${path} in commit ${shortHash(commit)}`, content: contents.get(hash)! })),
    // A commit's message comes after its first empty line.
    ...commits.map((commit) =>
      ({ path: `the message of commit ${shortHash(commit)}`, content: contents.get(commit)!.replace(/^.*?\n\n/s, '') })),
  ];
}

function questionFiles(root: string): string[] {
  const folder = join(root, 'questions');
  if (!existsSync(folder)) return [];
  return readdirSync(folder, { recursive: true, encoding: 'utf8' })
    .filter((name) => name.toLowerCase().endsWith('.json'))
    .map((name) => join(folder, name));
}

if (import.meta.main) {
  const { values, positionals } = parseArgs({ options: { history: { type: 'boolean', default: false } }, allowPositionals: true });
  const root = join(import.meta.dirname, '..');
  const sources = questionFiles(root);
  const texts = sources.flatMap((path) => textsOf(JSON.parse(readFileSync(path, 'utf8'))));
  const files = repositoryFiles(root);
  const history = values.history ? historyFiles(root) : [];
  const given = positionals.map((path) => ({ path, content: readFileSync(path, 'utf8') }));
  const findings = findContent([...files, ...history, ...given], texts);
  const checked = [
    `${files.length} files`,
    ...(values.history ? [`${history.length} versions and messages in the history`] : []),
    ...(given.length > 0 ? [`${given.length} given file(s)`] : []),
  ].join(', ');

  for (const { path, problem } of findings) console.error(`${path} ${problem}`);
  if (findings.length > 0) {
    console.error('Real question content must not be in the repository, in its history or in a release.');
    process.exitCode = 1;
  } else if (sources.length > 0) {
    console.log(`No real question content: ${checked} checked against ${texts.length} texts of ${sources.length} question file(s).`);
  } else if (values.history) {
    console.error('No file in questions/: without a question file to compare with, checking the history proves nothing.');
    process.exitCode = 1;
  } else {
    console.log(`No file in questions/: ${checked} checked. There is no question file here to compare their text with.`);
  }
}
