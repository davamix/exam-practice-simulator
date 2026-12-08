// The content check in repositories of its own: their history, and the command with its arguments.
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { findContent, historyFiles, textsOf } from '../../scripts/check-content.ts';
import lighthouse from '../fixtures/lighthouse.json' with { type: 'json' };

// The fixture plays the part of a real question file here.
const texts = textsOf(lighthouse);
const stem = 'When does the keeper light the lamp?';
const found = 'has text from question m01-q01';

let root: string;
beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'check-content-'));
  git('init', '--quiet', '--initial-branch=main');
  commit('The first commit', { 'README.md': 'Nothing from a question file, é — 日本.\n', 'docs/notes.md': 'Notes.\n' });
});
afterEach(() => rmSync(root, { recursive: true, maxRetries: 5 }));

function git(...args: string[]): string {
  const settings = ['user.name=Test', 'user.email=test@example.com', 'commit.gpgsign=false', 'core.autocrlf=false', 'core.hooksPath=none'];
  return execFileSync('git', [...settings.flatMap((setting) => ['-c', setting]), ...args], { cwd: root, encoding: 'utf8' }).trim();
}

/** Writes these files, commits everything, and returns the commit's short hash, as the check shows it. */
function commit(message: string, files: Record<string, string> = {}): string {
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), content);
  }
  git('add', '--all', '--force');
  git('commit', '--quiet', '--allow-empty', `--message=${message}`);
  return git('rev-parse', 'HEAD').slice(0, 7);
}

// Each test starts git many times, which can be slow in CI.
const timeout = 30_000;

describe('the history', { timeout }, () => {
  const check = () => findContent(historyFiles(root), texts);

  it('gives nothing when it has no content', () => {
    commit('Another one', { 'docs/notes.md': 'Other notes.\n' });
    expect(check()).toEqual([]);
  });

  it('has each version of a file once, and the message of each commit', () => {
    const first = git('rev-parse', 'HEAD').slice(0, 7);
    const second = commit('Another one\n\nWith details.', { 'docs/notes.md': 'Other notes.\n' });
    expect(historyFiles(root).sort((a, b) => a.path.localeCompare(b.path))).toEqual([
      { path: `README.md in commit ${first}`, content: 'Nothing from a question file, é — 日本.\n' },
      { path: `docs/notes.md in commit ${first}`, content: 'Notes.\n' },
      { path: `docs/notes.md in commit ${second}`, content: 'Other notes.\n' },
      { path: `the message of commit ${first}`, content: 'The first commit\n' },
      { path: `the message of commit ${second}`, content: 'Another one\n\nWith details.\n' },
    ].sort((a, b) => a.path.localeCompare(b.path)));
  });

  it('shows a text that was changed later, with the commit that added it', () => {
    const added = commit('Adds it', { 'docs/notes.md': stem });
    commit('Something else', { 'README.md': 'Still there.\n' });
    commit('Changes it', { 'docs/notes.md': 'Notes.\n' });
    expect(check()).toEqual([{ path: `docs/notes.md in commit ${added}`, problem: found }]);
  });

  it('shows a text in a file that was deleted', () => {
    const added = commit('Adds it', { 'docs/old.md': stem });
    rmSync(join(root, 'docs/old.md'));
    commit('Deletes it');
    expect(check()).toEqual([{ path: `docs/old.md in commit ${added}`, problem: found }]);
  });

  it.each(['branch', 'tag'])('shows a text that is only on another %s', (kind) => {
    git('switch', '--quiet', '--detach');
    const added = commit('Adds it', { 'docs/other.md': stem });
    git(kind, 'other');
    git('switch', '--quiet', 'main');
    expect(check()).toEqual([{ path: `docs/other.md in commit ${added}`, problem: found }]);
  });

  it("shows a text in a commit's message", () => {
    const added = commit(`A question\n\n${stem}`);
    commit('Another one');
    expect(check()).toEqual([{ path: `the message of commit ${added}`, problem: found }]);
  });

  it('shows a file that was once in the questions folder, even if the same content was in another one before and after', () => {
    commit('Adds it', { 'course.json': 'anything' });
    mkdirSync(join(root, 'questions'));
    git('mv', 'course.json', 'questions/course.json');
    const moved = commit('Moves it');
    git('mv', 'questions/course.json', 'course.json');
    commit('Moves it back');
    expect(check()).toEqual([{ path: `questions/course.json in commit ${moved}`, problem: 'is in the questions folder' }]);
  });
});

describe('the command', { timeout }, () => {
  /** Runs the repository's own copy of the script, which looks at the repository it is in. */
  function run(...args: string[]): { status: number | null; output: string } {
    const { status, stdout, stderr } = spawnSync(process.execPath, [join(root, 'scripts', 'check-content.ts'), ...args], { encoding: 'utf8' });
    return { status, output: stdout + stderr };
  }

  /** The files given as arguments are outside the repository. */
  let outside: string;
  beforeEach(() => {
    outside = mkdtempSync(join(tmpdir(), 'check-content-given-'));
    cpSync(join(import.meta.dirname, '..', '..', 'scripts', 'check-content.ts'), join(root, 'scripts', 'check-content.ts'));
    commit('The script', { 'package.json': '{ "type": "module" }', '.gitignore': '/questions/\n' });
  });
  afterEach(() => rmSync(outside, { recursive: true }));

  function addQuestionFile(): void {
    mkdirSync(join(root, 'questions'));
    writeFileSync(join(root, 'questions', 'lighthouse.json'), JSON.stringify(lighthouse));
  }

  function givenFile(name: string, content: string): string {
    writeFileSync(join(outside, name), content);
    return join(outside, name);
  }

  it('looks at the history only with --history, and never prints the text that it finds', () => {
    const added = commit('Adds it', { 'docs/notes.md': stem });
    commit('Changes it', { 'docs/notes.md': 'Notes.\n' });
    addQuestionFile();
    expect(run()).toMatchObject({ status: 0, output: expect.stringContaining('of 1 question file(s)') });
    const { status, output } = run('--history');
    expect(status).toBe(1);
    expect(output).toContain(`docs/notes.md in commit ${added} ${found}`);
    expect(output).not.toMatch(/keeper/i);
  });

  it('looks at every file given', () => {
    addQuestionFile();
    const clean = givenFile('clean.html', '<p>Nothing</p>');
    const real = givenFile('notes.md', `# 1.0.0\n\n${stem}\n`);
    expect(run('--history', clean)).toMatchObject({ status: 0, output: expect.stringContaining('1 given file(s)') });
    expect(run('--history', clean, real)).toMatchObject({ status: 1, output: expect.stringContaining(`${real} ${found}`) });
    expect(run(real)).toMatchObject({ status: 1, output: expect.stringContaining(`${real} ${found}`) });
  });

  it("fails when a file given isn't there, or an option is unknown", () => {
    addQuestionFile();
    expect(run(join(outside, 'missing.md')).status).toBe(1);
    expect(run('--histori').status).toBe(1);
  });

  it('fails with --history when there is no question file to compare with, and only then', () => {
    expect(run('--history')).toMatchObject({ status: 1, output: expect.stringContaining('No file in questions/') });
    expect(run()).toMatchObject({ status: 0, output: expect.stringContaining('No file in questions/') });
  });
});
