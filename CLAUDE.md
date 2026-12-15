# exam-practice-simulator: guide for Claude Code

A web application for practising a certification exam: the user imports a JSON file with a course's questions, chooses how many questions the test has, answers them one by one, and sees the score and the failed questions' correct answers only at the end. It is for one person's own use, and runs locally in the browser on their Windows PC. It stores nothing between visits. Stack: TypeScript without a UI framework, built with Vite into one HTML file that opens from disk; Vitest and Playwright (on Edge) for tests.

**Status:** 1.0.0 was released on 2026-12-08. The phases' status is in plan §5.1.

## Process

- **Kit:** phase-kit, contract 2. Its CONTRACT.md defines the documents, IDs, statuses, git rules and review gates.
- **Review gates:** spec, plan, phase-spec, pr
- **Between phases:** stop and ask for the user's confirmation before starting any work on the next phase, its documents included.
- **Kit feedback:** on. This is the first project to test phase-kit, and the user is developing the kit. When a kit skill, script, template or the contract is wrong, unclear or missing something, add it to `docs/PHASE_KIT_FEEDBACK.md` when it is found, with the next `KF-n`: what happened, the cause, a suggested change. The user takes it from there, so don't file issues, and don't change the installed plugin.
- **This file's budget:** 12 KB. It is loaded in every session, so it holds only what every session needs; a lesson for one layer or a few phases goes into a project skill in `.claude/skills/`.
- **Documents:** `docs/SPECIFICATION.md` (what; requirements `XX-n`, questions `Qn`), `docs/IMPLEMENTATION_PLAN.md` (how; decisions `D-n`, phases `PN` and their status in §5.1, pending wiring `W-n`), and one folder per phase, `docs/phases/PN-<name>/`, with its `SPEC.md` and `HANDOVER.md`.
- **Working on a phase:** read only its HANDOVER.md and SPEC.md (skill `phase-kit:phase-start`). Each HANDOVER.md starts with a prompt that starts or continues the phase.
- **Precedence:** specification, then plan, then phase SPEC. Fix the higher document first, then let the change flow down.

## Skills

The kit's skills, as `phase-kit:<name>`: `project-init`, `doc-review`, `plan-draft`, `phase-docs`, `phase-start`, `handover`, `phase-close`, `deliberate-bugs`, `release`.

This project's own skills, in `.claude/skills/` (plan §7):

- None yet.

## Commands

| Task | Command |
|---|---|
| Install the development tools | `npm ci` |
| Run every check, as CI does | `npm run check` |
| Type check | `npm run typecheck` |
| Core and tool tests (Vitest) | `npm test`, or `npm test -- <file> -t "<name>"` for some of them |
| Build `dist/exam-practice-simulator.html` | `npm run build` |
| App tests on the built file, in Edge (Playwright) | `npm run test:app` builds first; `npx playwright test <file>` doesn't |
| Only the speed tests | `npx playwright test --project=speed --no-deps` |
| Look for real question content | `npm run check:content`; with `-- --history <file> …`, also in the history and in those files |
| Quick look while working | `npm run dev`; no check counts there |

## Checks

What the `handover` skill runs at the end of a session, in this order, and when.

1. `npm run check`, always: it takes about a minute. It runs the type check, the core and tool tests, the app tests and the content check, and stops at the first failure.
2. The content check must say that it compared the files with the texts of a question file. If it says there is none, `questions/` is missing, and real content wouldn't be noticed.

## Phase rules

Rules `phase-docs` applies when it writes a phase's SPEC.md, on top of the kit's: which device a check counts on, what must be measured before a design relies on it, how a screen's layout is checked.

- **App checks count only on the built file,** opened from `file://` in the installed Edge. Vite's server behaves differently.
- **A screen's layout** is checked by app tests in windows 800 and 2560 CSS pixels wide, with the longest texts of NF-6.
- **Each manual check says who does it.** The user's checks come before the pull request: ask for them, and wait.
- **The user checks by hand** with the real question file, on their PC. Automated tests use only `tests/fixtures/` or content generated from it.

## Code structure

Kept current by each phase. The detail is in the phases' SPEC.md.

- `index.html`, `src/main.ts`: the page, and the code that starts the app.
- `src/core/`: the rules, as pure code. It compiles without the DOM or Node.js, and imports nothing from outside the folder.
  Each file imports only from the ones above it here.
  - `shuffle.ts`: random order, and the `RandomSource` type.
  - `question-file.ts`: the types of a question bank, and the import check, which gives the bank or the first problem as data.
  - `test-length.ts`: the default length, and reading the one the user typed.
  - `draw.ts`: the questions of a test, and the order of their options.
  - `test-session.ts`: selections and navigation. `viewTest` decides what is available, and is all the test screen shows.
  - `marking.ts`: the score and the failed questions.
  - `app-state.ts`: `AppState`, `AppAction` and `updateApp`, which the screens use. An action that isn't available returns the same object.
- `src/ui/`: what the user sees. It draws the core's state and sends actions, and has no rules.
  - `app.ts`: the current state, the screen it needs, the focus after a change, and the warning when leaving a test.
  - `screen.ts`: what each screen gives (`Screen`) and gets (`Send`).
  - `main-screen.ts`, `test-screen.ts`, `review-screen.ts`: one for each state. They change in place what is different.
  - `confirm.ts`: the confirmation dialog. `elements.ts`: creates elements, with text nodes only.
  - `text.ts`: every text. `styles.css`: every style.
- `build/single-file.ts`: the Vite plugin that puts the script, the styles and the version into the page, with its security policy.
- `scripts/`: `check-content.ts`, and `vitest.ts`, which starts Vitest from the folder's real path.
- `tests/core/`, `tests/ui/`, `tests/tools/`: Vitest, for `src/core`, for `text.ts`, and for `build`, `scripts` and the test data.
- `tests/app/`: Playwright. `app-test.ts` has the `test` that opens the app and makes the checks of every app test, and `App`, with what a user does: import, start, answer, finish. `App.fixDraw` sets the questions of the next test. `layout.spec.ts` goes through every screen, for the widths, long texts and contrast. `speed.spec.ts` measures NF-9, after all the others.
- `tests/core/helpers.ts`: fixed and seeded random sources, `deepFreeze`, and the bank of a file.
- `tests/fixtures/`: `lighthouse.json` is the example of specification §4.4, as a question file. `question-files.ts` gives a copy of it to change, generated files of any size, and files with long texts and with markup.
- `tsconfig.*.json`: one project each for the core, the app, and the tools with the tests.

## Conventions

- **No dependency at run time,** and only the development ones of plan §3. Versions are pinned exactly.
- **Text from a question file** reaches the page only through `textContent` or text nodes, never `innerHTML`.
- **The security policy** refuses `style` attributes in HTML, images, fonts and every connection: styles go in `styles.css`.
- **The app stores and logs nothing.** An app test fails on any message in the console. Every control is in a `privateForm`: otherwise, Edge writes its state to disk.
- **Every text the user sees** is in `src/ui/text.ts`, in English. App tests take it from there, so the wording can change. Only "Choose N" is fixed.
- **Randomness** is a `RandomSource` parameter, so tests can fix it.
- **Imports** name the file with its `.ts` extension, and only syntax that can be erased is used (no `enum`): Node.js runs the scripts directly.
- **Style:** 2 spaces, single quotes, semicolons, lines up to about 120 characters. There is no formatter.
- **Comments** say why, or what a function promises. They cite a decision or requirement ID where it explains the code.
- **Tests** have names that state the behaviour. A new test that passes at once is shown able to fail (`phase-kit:deliberate-bugs`). State that the code under test makes is built inside the test, not while the file loads: otherwise a bug stops the whole file, and no test catches it. A text built from data also needs a test in `tests/ui/text.test.ts`: an app test takes the expected text from the same function, so it can't notice a bug there.

## Release

How a release is built and checked, for the `release` skill. The phase is closed after the release, not after the merge.

- **Version:** `npm version X.Y.Z --no-git-tag-version`, on the branch of the release's last phase, before its acceptance.
- **Build:** `npm run check` on `main`. It leaves `dist/exam-practice-simulator.html`, published as `exam-practice-simulator-X.Y.Z.html`.
- **Checks:** its SHA-256 is the one in the phase's `ACCEPTANCE.md`. `npm run check:content -- --history <file> <notes>`, with the file and the release notes, finds nothing.
- **Install or upgrade check:** the user downloads the file with Edge, double-clicks it and does a short test. There is no data to keep: the new file replaces the old one.

## Environment

- **OS and shell:** Windows 11 Pro; PowerShell 7, with Git Bash also available.
- **Python:** `python` (3.12). `python3` is a Store shortcut. The kit's scripts need Python 3.9 or later.
- **GitHub CLI:** `gh`, signed in as davamix.
- **Tools:** Node.js 24.18 and npm 12.0, both on PATH. The browser is Microsoft Edge 158.
- **Folder names:** VS Code can start a shell in `f:\…` instead of `F:\…`. The npm commands handle it, but `npx vitest` fails there with "Cannot read properties of undefined (reading 'config')": use `npm test`.
- **Backslashes:** Claude's Bash tool turns `\\` into `\`, in heredocs too, which damages regular expressions and Windows paths without an error. It also turns a `\u` escape into its character. Write files that contain either with the Write or Edit tool.
- **Deliberate bugs:** the kit's `deliberate_bugs.py` (0.1.0) starts a bare `bash`, which on this PC is WSL's launcher, and every bug then "fails with no failing test found". Until the kit is fixed, run a patched copy: `docs/PHASE_KIT_FEEDBACK.md`'s appendix has the commands. For the tests' names, add `--reporter=junit --outputFile.junit=test-results/junit.xml` to `npm test --`. Leave the type check out of the command: it refuses the unused names that many bugs leave. A bug "caught by" a file's path, instead of a test's name, isn't caught.
- **Deliberate bugs in app tests:** the command is `npm run build && npx playwright test <files> --reporter=junit`, with `PLAYWRIGHT_JUNIT_OUTPUT_FILE=test-results/junit.xml`. Each bug takes 10 to 40 seconds: run only the files that can catch it, in the background. With waits under 4 seconds for an expectation or 10 for an action, tests fail without a bug, so check that each test's name fits its bug.
- **Question file:** `questions/AWS Cloud Practitioner Essentials.json`, git-ignored, for checks by hand only. Specification A.6 has its counts.

## Git

- The repository is public: https://github.com/davamix/exam-practice-simulator.
- **Never commit real question content.** It is © AWS and only for personal study: `questions/` stays git-ignored, and no stem, option or explanation from it goes into code, tests, documents, screenshots, commits or pull requests.
- Never commit personal data or secrets: names, addresses, device serial numbers, keys, passwords, local configuration. Examples and test data use specification §4.4.
- `main` always builds. Each phase is built on `phase/pN-<name>` and merged through a pull request with green CI.
- Links in a pull request's description need full addresses, `https://github.com/…/blob/<branch>/…`. The `handover` template's relative ones lead to the wrong page (KF-5).
- Specification, plan and phase SPEC versions, phase status changes and the pending-wiring register go straight to `main`. HANDOVER.md updates go on the phase branch.
- Tag and release only with the user's go-ahead.
