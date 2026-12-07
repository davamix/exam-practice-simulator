# P1 — Project foundation: Specification

| | |
|---|---|
| **Status** | Draft v0.1 |
| **Phase** | P1, see [implementation plan §5](../../IMPLEMENTATION_PLAN.md#5-phases) |
| **Depends on** | — |
| **Branch** | `phase/p1-foundation` |
| **Handover** | [HANDOVER.md](HANDOVER.md) |

This document holds everything needed to implement the phase. Working on it shouldn't require reading the full specification or plan.

## 1. Goal

An empty app that builds into one HTML file, opens in Edge with a double-click, and can't contact the internet. Its type check, its tests and a check that no real question content is in the repository run with one command on the PC, and in CI on every pull request.

## 2. Requirements covered

The text of each requirement is quoted from [SPECIFICATION.md](../../SPECIFICATION.md) (version v0.4), so this document stands on its own.

| ID | Requirement (quoted) | What this phase does for it |
|---|---|---|
| NF-1 | The app runs locally on the user's PC and needs no hosted service. | The build makes one file that runs from disk. |
| NF-2 | The app makes no request to the internet, and works without a connection. Question content never leaves the browser. | The page's security policy refuses every connection, and an app test checks it. |
| NF-4 | The `questions` folder is git-ignored. No real question content is in the repository, in its history or in a release; tests and documents use only the example of §4.4. | `check:content` looks for it before each commit that ends a session, and in CI. The example becomes the test fixture. |
| NF-7 | The app works in the current version of Microsoft Edge on Windows 11. | App tests run in the installed Edge, on the PC and in CI. |
| NF-13 | The user opens the app by double-clicking an HTML file, which opens it in the browser. Using the app needs no installation, server or command. | The build's result is `exam-practice-simulator.html`, tested from `file://`. |

This phase also measures how Edge behaves for a requirement of P3:

> **TQ-14:** Closing, reloading or leaving the page during a test, with the browser's Back button too, makes the browser ask for confirmation first, because the test would be lost.

### 2.1 Quoted from the specification and the plan

**Plan decisions** this phase puts in place:

- **D-1:** The app is one HTML file with its script and styles inside it, `exam-practice-simulator.html`. Measured in Edge 158: from a `file://` page, a separate module script, which is Vite's usual output, doesn't run; an inline one does.
- **D-2:** A build step of our own, in `build/`, puts Vite's output into the page and writes the security policy of D-3.
- **D-3:** The page carries a Content Security Policy that allows only its own script and styles, by hash, and nothing else: no connection, image, font, frame or form.
- **D-4:** No UI framework, and no dependency at run time.
- **D-5:** The rules are in a pure core that knows nothing about the browser. It is compiled without the DOM's types, so using the DOM there is a compile error.
- **D-7:** Randomness is a parameter of the core's functions: `Math.random` in the app, a fixed sequence in tests. Shuffles use the Fisher–Yates algorithm.
- **D-9:** Text from a question file reaches the page only as text nodes. Nothing uses `innerHTML` or similar.
- **D-11:** Every text the app shows is in one file, `src/ui/text.ts`.
- **D-12:** There is one light theme.
- **D-13:** No linter or formatter.

**Plan §4, on app tests:** they run on the built file, opened from `file://` in the installed Edge, never on Vite's development server. The app has no test hooks.

**The example** of specification §4.4 is in §4.2.4 below, complete.

### 2.2 From earlier phases

None.

## 3. Scope

### In scope

- The npm package with pinned versions, and the type check.
- The build of the single file, with its security policy.
- A page with the app's name.
- The first core function, `shuffle`, so the core's compilation and tests have something real to run on.
- Core, tool and app tests, with axe.
- The measurement of leaving the page, for TQ-14.
- The fixture with the example.
- The check for real question content.
- The CI workflow.
- CLAUDE.md's Commands, Checks, Phase rules, Code structure and Conventions, and the README's section on building.

### Out of scope

- The types of a question bank, the import check, the draw, the test session, the marking and the app state: P2.
- The three screens and their look: P3.
- Asking for confirmation when leaving the page: P3, with this phase's measurement.
- The version in the page, the release and the user's instructions: P4.

## 4. Design

### 4.1 Packages and files owned

P1 creates every file below. Later phases add to the folders, and change a shared file only where their SPEC says so.

```
.gitattributes              text files with LF line endings, so that every copy is the same
.github/workflows/ci.yml
package.json, package-lock.json
tsconfig.json               names the three below, for the editor and `tsc -b`
tsconfig.core.json          src/core, without the DOM or Node.js types
tsconfig.app.json           src/ui and src/main.ts, with the DOM
tsconfig.node.json          build, scripts, tests and the configuration files
vite.config.ts              the build, with the single-file step
vitest.config.ts            core and tool tests
playwright.config.ts        app tests
index.html
build/single-file.ts
scripts/check-content.ts
src/core/shuffle.ts
src/ui/text.ts
src/ui/styles.css
src/main.ts
tests/fixtures/lighthouse.json
tests/core/shuffle.test.ts
tests/tools/                single-file, check-content and fixture tests
tests/app/open-app.ts       opens the built file, for every app test
tests/app/foundation.spec.ts
```

It also changes `.gitignore` (adding `node_modules/`, `dist/`, `test-results/` and `playwright-report/`), CLAUDE.md and README.md.

### 4.2 Interfaces and data

#### 4.2.1 Commands

| Command | What it does |
|---|---|
| `npm run dev` | Vite's development server, for a quick look while working. No check counts there. |
| `npm run typecheck` | Compiles the three TypeScript projects without writing files. |
| `npm test` | Core and tool tests, with Vitest. |
| `npm run build` | Makes `dist/exam-practice-simulator.html`, the only file in `dist`. |
| `npm run test:app` | Builds, then runs the app tests on the built file. |
| `npm run check:content` | Looks for real question content (§4.3.3). |
| `npm run check` | All the checks, in CI's order: type check, tests, app tests, content. It stops at the first failure. |

#### 4.2.2 The build step

```ts
// build/single-file.ts

/** The Content Security Policy that allows exactly this script and these styles. */
export function contentSecurityPolicy(script: string, styles: string): string;

/** The page with the script, the styles and the policy inside it. Throws when they can't be put in safely. */
export function inlinePage(page: { html: string; script: string; styles: string }): string;

/** The Vite plugin that replaces the build's output with the one file. */
export function singleFile(fileName: string): Plugin;
```

#### 4.2.3 The core's first function

```ts
// src/core/shuffle.ts

/** Returns a number from 0 (included) to 1 (excluded), like Math.random. */
export type RandomSource = () => number;

/** A new array with the same items in random order. Every order is equally likely. The input isn't changed. */
export function shuffle<T>(items: readonly T[], random: RandomSource): T[];
```

#### 4.2.4 The fixture

`tests/fixtures/lighthouse.json` is the example of specification §4.4, in the format of its Appendix A. The specification gives the stems, the options and the first two questions' explanations; the other explanations are written here. The content is invented. It has a `’`, a `—` and a `$`, for later tests of NF-5.

```json
{
  "version": 1,
  "course": "Lighthouse Keeping Basics",
  "generated": "2026-12-01",
  "notice": "Invented content for tests and documentation.",
  "questions": [
    {
      "id": "m01-q01",
      "module": 1,
      "moduleTitle": "Module 1: The Lamp",
      "number": 1,
      "lesson": "Lighting the Lamp",
      "question": "When does the keeper light the lamp?",
      "options": [
        { "key": "A", "text": "At noon", "correct": false, "explanation": "At noon the sun is brighter than the lamp." },
        { "key": "B", "text": "At sunset", "correct": true, "explanation": "Ships need the light from the moment the sun goes down." },
        { "key": "C", "text": "At midnight", "correct": false, "explanation": "By midnight, ships have sailed for hours without a light." },
        { "key": "D", "text": "Only when a ship calls", "correct": false, "explanation": "The light is for ships that can’t call." }
      ],
      "explanation": null
    },
    {
      "id": "m01-q02",
      "module": 1,
      "moduleTitle": "Module 1: The Lamp",
      "number": 2,
      "lesson": "Assessment",
      "question": "Which tasks keep the lamp bright? (Select TWO.)",
      "options": [
        { "key": "A", "text": "Cleaning the lens", "correct": true, "explanation": null },
        { "key": "B", "text": "Painting the door", "correct": false, "explanation": null },
        { "key": "C", "text": "Trimming the wick", "correct": true, "explanation": null },
        { "key": "D", "text": "Winding the clock", "correct": false, "explanation": null },
        { "key": "E", "text": "Sweeping the stairs", "correct": false, "explanation": null }
      ],
      "explanation": "A clean lens and a trimmed wick both make the light stronger. The other tasks matter — but not to the lamp."
    },
    {
      "id": "m02-q01",
      "module": 2,
      "moduleTitle": "Module 2: The Fog Horn",
      "number": 1,
      "lesson": "Sounding the Horn",
      "question": "Fog hides the harbour. What does the keeper do first?",
      "options": [
        { "key": "A", "text": "Sound the horn", "correct": true, "explanation": "Ships that can’t see the light can still hear the horn." },
        { "key": "B", "text": "Go to bed", "correct": false, "explanation": "Fog is when the keeper is needed most." },
        { "key": "C", "text": "Put out the lamp", "correct": false, "explanation": "Even in fog, the lamp helps the ships that are close." },
        { "key": "D", "text": "Paint the railing", "correct": false, "explanation": null }
      ],
      "explanation": null
    },
    {
      "id": "m02-q02",
      "module": 2,
      "moduleTitle": "Module 2: The Fog Horn",
      "number": 2,
      "lesson": "Assessment",
      "question": "Which entries belong in the fog log?",
      "options": [
        { "key": "A", "text": "When the fog came in", "correct": true, "explanation": null },
        { "key": "B", "text": "When the fog lifted", "correct": true, "explanation": null },
        { "key": "C", "text": "What the keeper had for lunch", "correct": false, "explanation": null },
        { "key": "D", "text": "How often the horn sounded", "correct": true, "explanation": null },
        { "key": "E", "text": "The colour of the door", "correct": false, "explanation": null },
        { "key": "F", "text": "The number of stairs", "correct": false, "explanation": null }
      ],
      "explanation": "The fog log says when the fog came and went, and how the horn was used in between. Nothing else goes in it."
    },
    {
      "id": "m02-q03",
      "module": 2,
      "moduleTitle": "Module 2: The Fog Horn",
      "number": 3,
      "lesson": "Assessment",
      "question": "The horn fails during fog. What is the best backup?",
      "options": [
        { "key": "A", "text": "Ringing the bell", "correct": true, "explanation": null },
        { "key": "B", "text": "Waving a flag", "correct": false, "explanation": null },
        { "key": "C", "text": "Writing a letter", "correct": false, "explanation": null },
        { "key": "D", "text": "Waiting for the sun", "correct": false, "explanation": null }
      ],
      "explanation": "A $20 bell needs no power, and ships hear it through the fog. Nobody sees a flag in fog, and the other two take too long."
    }
  ]
}
```

### 4.3 Behaviour

#### 4.3.1 The page

The page is in English (`lang="en"`), with the title "Exam practice simulator". `src/main.ts` draws a heading with the app's name and one line saying that there is nothing to practise yet. Both texts come from `src/ui/text.ts`, and their wording is a suggestion. They are drawn by the script, so seeing them proves that the script runs.

`src/ui/styles.css` sets only the base: the system's font, a light background, and text with a contrast of at least 4.5:1. P3 designs the screens.

#### 4.3.2 The build

1. Vite bundles `index.html`, `src/main.ts` and `src/ui/styles.css`.
2. The build step takes the one script and the styles, and puts them into the page: the policy first, then the styles, then the script as an inline module.
3. `dist` holds only `exam-practice-simulator.html`.

The policy is this, with the SHA-256 hash of the exact text inside each element:

```text
default-src 'none'; script-src 'sha256-…'; style-src 'sha256-…'; base-uri 'none'; form-action 'none'
```

The build fails, with a message that says why, when:

- Vite's output isn't exactly one script, at most one style sheet, and the page: an image or a second script wouldn't be in the file;
- the script contains `</script` or `<!--`, or the styles contain `</style`: they would end the element early, or change how the browser reads it;
- the script or the styles contain a carriage return: the browser turns it into a line feed before it computes the hash, so the hash wouldn't match.

The text is put in without interpreting `$&` and similar patterns, which JavaScript's `replace` treats specially in a replacement string.

Two consequences for later phases: a `style` attribute in HTML is refused by the policy, so styles go in the style sheet; and the app can't use image files or web fonts.

#### 4.3.3 The content check

`check:content` looks at every file that git tracks, and every new one that it doesn't ignore.

1. It fails if any of them is in `questions/`.
2. For each JSON file in `questions/`, if the folder exists, it takes every stem, option and explanation, and fails if a file in the repository has 6 consecutive words of one of them. Case and punctuation don't count.

It prints the file's path and the question's ID, never the text, because CI's log is public. In CI the folder doesn't exist, so only the first step applies, and the output says so.

Measured on 2026-12-07 with the real file: 6 words cover all 248 stems, all 902 explanations and 513 of the 1,019 options, with no false alarm in the repository. The other options are shorter, such as a service's name, and can't be told from ordinary text. The check doesn't read images, or git's history.

#### 4.3.4 Leaving the page (measurement for TQ-14)

A throwaway page, outside the repository, opened from `file://` in the installed Edge, with a `beforeunload` handler that asks for confirmation. Measure, and record in the handover, whether Edge asks in each case:

| | Page not touched | After a click or a key |
|---|---|---|
| Close the tab | | |
| Reload | | |
| Back, to an earlier page | | |

Do it without a window and with one, because app tests run without one. Note also how Playwright can see and answer the confirmation, for P3's tests.

#### 4.3.5 CI

The workflow `CI` runs on pull requests and on pushes to `main`, on `windows-latest`, with Node.js 24. It runs `npm ci`, then each check of `npm run check` as its own step, so a failure is easy to find. It can only read the repository, and uses no secrets. When the app tests fail, it keeps Playwright's results as an artifact; they show only the fixture's content.

### 4.4 Dependencies

All are for development; `package.json` has no `dependencies`. The versions are the current ones on 2026-12-07, pinned exactly.

| Package | Version |
|---|---|
| `typescript` | 7.0.2 |
| `vite` | 8.4.1 |
| `vitest` | 5.1.2 |
| `@playwright/test` | 1.65.2 |
| `@axe-core/playwright` | 4.14.1 |
| `@types/node` | 24.19.4, to match Node.js 24 |

Playwright uses the installed Edge (`channel: 'msedge'`), so no browser is downloaded. The workflow uses GitHub's own actions `checkout`, `setup-node` and `upload-artifact`, all at `v7`.

### 4.5 Decisions made in this phase

| ID | Decision | Reason |
|---|---|---|
| P1-D1 | The build fails on a script or styles that can't be put in safely, instead of escaping them. | This app has no reason to contain such text (D-9). Escaping has cases that are easy to get wrong, and a failure shows the problem at once. |
| P1-D2 | `shuffle` is written in this phase, not in P2. | The core needs one real file for its type check and its tests. P2's draw uses it as it is. |
| P1-D3 | Scripts are TypeScript that Node.js 24 runs directly, so imports name the file with its `.ts` extension, and only syntax that can be erased is used. | No extra tool to run them, and one language everywhere. Tried on this PC with Node.js 24.18. |
| P1-D4 | Tests of the build step, the content check and the fixture are in `tests/tools/`. | They are neither core rules nor the app. Vitest runs them with the core tests. |
| P1-D5 | The content check compares sequences of 6 words, not whole texts. | It also finds part of a question. The numbers are in §4.3.3. |

## 5. Security and privacy

From plan §3:

- **No network, storage or logging** in the app. The policy refuses connections, and the app test proves it on the built file.
- **Dependencies:** only those of §4.4. Another one needs a plan change first.
- **The repository is public.** Nothing from `questions/` goes into code, tests, documents, commits or CI's log. The content check's own tests use the fixture as if it were real.
- **CI** has `contents: read` only, and no secrets.

## 6. Testing

### 6.1 Automated tests

| Test | Type | Covers |
|---|---|---|
| `shuffle` keeps every item, doesn't change its input, and handles 0 and 1 items. For 3 items, the 6 possible sequences of choices give the 6 different orders. | unit | D-7 |
| `contentSecurityPolicy` gives the exact policy for a known script and styles. | unit | D-3, NF-2 |
| `inlinePage` puts the policy before the styles and the script, keeps `$&` as it is, and throws in each case of §4.3.2. | unit | D-1, D-3 |
| The fixture has 5 questions, whose numbers of correct options are 1, 2, 1, 3 and 1. | unit | NF-4 |
| The content check finds a whole stem and 6 words of an explanation, ignoring case and punctuation; it accepts 5 words; it refuses a file in `questions/`; its message doesn't contain the text. | unit | NF-4 |
| `dist` has only `exam-practice-simulator.html`. Opened from `file://`, it shows the heading drawn by the script, with no error in the console. | UI | NF-1, NF-7, NF-13 |
| Opening the page makes no request except for the file itself. | UI | NF-2 |
| A `fetch` from the page is refused by the policy: the browser reports a violation of `connect-src`. | UI | NF-2 |
| A script added to the page doesn't run, and the browser reports a violation. | UI | D-3 |
| axe finds no problem on the page. | UI | the base for NF-11 in P3 |

The core's purity is checked by the type check. To show that it works, a deliberate bug uses `document` in `src/core`, and `npm run typecheck` must fail. New tests that pass on their first run are shown able to fail with the `deliberate-bugs` skill.

### 6.2 Manual checks

On the user's PC, with Windows 11 and Edge 158:

1. **By the user:** double-click `dist\exam-practice-simulator.html` in File Explorer. Edge opens it, and it shows the app's name (NF-13).
2. **By Claude:** run `npm run check:content` with the real file in `questions/`. It passes. Then put a copy of a real stem in a new file that isn't committed: the check fails, naming that file. Delete the file afterwards (NF-4).

## 7. Tasks

In order. Each task takes one working session or less.

| ID | Task |
|---|---|
| T1 | The package, the line endings, the TypeScript projects and Vitest; `shuffle` with its tests; the proof that the core can't use the DOM. |
| T2 | The page, the build step and its tests. `npm run build` makes the one file. |
| T3 | Playwright on the installed Edge, and the app tests of §6.1. |
| T4 | The measurement of §4.3.4, recorded in the handover. |
| T5 | The fixture, and the content check with its tests and its manual check. |
| T6 | `npm run check` and the CI workflow. |
| T7 | CLAUDE.md (Commands, Checks, Phase rules, Code structure, Conventions) and the README's section on building. |

## 8. Done criteria

The checks that must all pass before the phase is merged.

- [ ] All tasks done
- [ ] `npm run check` passes locally, and CI passes on the pull request
- [ ] The manual checks of §6.2 pass on the user's PC
- [ ] The table of §4.3.4 is filled in, in the handover
- [ ] CLAUDE.md's sections are filled in, and it is within its budget
- [ ] HANDOVER.md is up to date, with every decision and the pending wiring left for later

## 9. Open questions

| # | Question | Draft assumption |
|---|---|---|
| Q1 | Does Edge ask for confirmation when a page opened from `file://` is closed, reloaded or left with Back (TQ-14)? | Yes, once the user has clicked or pressed a key on the page, which a user in a test always has. T4 measures it. If Edge doesn't, TQ-14 goes back to the user before P3. |

### 9.1 Answered questions

| # | Question | Decision |
|---|---|---|

## 10. Change log

| Version | Date | Changes |
|---|---|---|
| 0.1 | 2026-12-07 | First draft |
