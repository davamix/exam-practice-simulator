# P4 — Acceptance and release 1.0: Specification

| | |
|---|---|
| **Status** | Ready v0.2 |
| **Phase** | P4, see [implementation plan §5](../../IMPLEMENTATION_PLAN.md#5-phases) |
| **Depends on** | P3 |
| **Branch** | `phase/p4-release` |
| **Handover** | [HANDOVER.md](HANDOVER.md) |

This document holds everything needed to implement the phase. Working on it shouldn't require reading the full specification or plan.

## 1. Goal

Version 1.0.0 is published as a GitHub release: one HTML file that the user downloads and double-clicks. Before that, every requirement has a passing result in `ACCEPTANCE.md`, checked on the user's PC with the same file that is released. The app itself is finished: this phase measures its speed, gives it a version, and adds the instructions and the licence.

## 2. Requirements covered

Every requirement, for its acceptance. The text is quoted from [SPECIFICATION.md](../../SPECIFICATION.md) (version v0.6), so this document stands on its own.

The third column is the plan for `ACCEPTANCE.md` §4. It names the test files without their ending, with a group or the start of a test's name in quotation marks:

- `question-file`, `test-length`, `shuffle`, `draw`, `test-session`, `marking` and `app-state` are in `tests/core/`.
- `text` is in `tests/ui/`, and `single-file` and `check-content` in `tests/tools/`.
- `foundation`, `main-screen`, `test-screen`, `review-screen`, `whole-app`, `layout` and `speed` are in `tests/app/`. Only `speed` is new.
- "The example" is the first test of `whole-app`. A1 to A5 are the checks of §6.2.

| ID | Requirement (quoted) | What this phase does for it |
|---|---|---|
| QB-1 | On the main screen, the user imports a question file by choosing a JSON file from their computer. | `main-screen` "importing a file". A1, A5 |
| QB-2 | The app accepts every file that follows Appendix A, whatever its course. | `question-file` "a question file that is accepted"; `main-screen` "of another course". A1 |
| QB-3 | The app refuses a file whose `version` it doesn't support, and the message says which version the file has and which the app supports. Version 1 is the only supported one. | `question-file` "has version"; `text` "says the file's version"; `main-screen` "that has another version" |
| QB-4 | The app refuses a file that the browser can't read, that isn't valid JSON, or that breaks a rule marked "checked" in Appendix A. The message says what is wrong with the first problem found, and names the question's ID when the problem is in a question. | `question-file` "a question file that is refused", "the first problem of several"; `text` "the text of a refused file"; `main-screen` "a refused file" |
| QB-5 | A refused file changes nothing: the question bank and the test length stay as they were. | `app-state` "that is refused", "that the browser can't read"; `main-screen` "a refused file" |
| QB-6 | Importing a course's file again replaces that course's questions. No question is ever in the bank twice. | `app-state` "of the same course"; `main-screen` "again, after changing the length" |
| QB-7 | The question bank holds one course at a time: importing another course's file replaces the current one. | `app-state` and `main-screen` "of another course" |
| QB-8 | After an import, the main screen shows the course's name, its number of questions and the date the file was generated. | `main-screen` "shows its course". A1, A5 |
| QB-9 | The main screen shows the file's copyright notice while its course is loaded. | `main-screen` "shows its course". A1, A5 |
| QB-10 | The question bank lasts until the page is closed or reloaded. The user imports the file again each time they open the app. | `main-screen` "reloading the main screen". A5 |
| TS-1 | On the main screen, the user sets the test length. | `main-screen` "the test length". A5 |
| TS-2 | The app accepts only a test length allowed by rule 4. For any other value it shows the allowed range, and the test can't be started. | `test-length` "parseTestLength"; `app-state` "the length entry"; `main-screen` "the test length" |
| TS-3 | After an import, the test length is set to its default (rule 4). | `test-length` "defaultTestLength"; `main-screen` "shows its course", "of 250 questions". A1, A5 |
| TS-4 | The user starts the test from the main screen. The app draws its questions from the question bank (rules 2 and 3). | `shuffle`; `draw`; `main-screen` "the test length"; the example. A1, A5 |
| TS-5 | Until a file is imported, the test can't be started, and the main screen says that a question file is needed. | `app-state` "the app at the start"; `main-screen` "before an import". A5 |
| TQ-1 | The app shows the test's questions one at a time: the stem and all its options. | `test-screen` "shows its position". A1, A5 |
| TQ-2 | The app moves to the next question only when the user asks it to. Selecting an option never does. | `test-screen` "stays on the screen", "does nothing when Enter". A5 |
| TQ-3 | A single-choice question uses radio buttons, and a multi-select question uses checkboxes. | `test-screen` "has radio buttons". A1 |
| TQ-4 | Every question shows how many options to select, as "Choose N" with N from rule 1. | `question-file` "uses the options marked correct"; `test-screen` "shows its position". A1 |
| TQ-5 | In a multi-select question, once N options are selected, the others can't be selected until one is cleared. | `test-session` "selecting in a multi-select question"; `test-screen` "with N of 3" |
| TQ-6 | The user can change the selection of any question they have reached until they finish the test. | `test-session` "lets the user change"; `test-screen` "brings back each question". A5 |
| TQ-7 | The user can go to the next question, or finish the test, only when the current question is answered: exactly N options are selected. | `test-session` "going to the next question", "finishing"; `test-screen` "of a test of 4" |
| TQ-9 | The app shows the question's position in the test and the test length, such as 3 of 20. | `test-screen` "shows its position". A5 |
| TQ-10 | During the test, nothing shows whether an answer is right: no correct options, no explanations and no running score. | `test-session` "has what the screen shows"; `test-screen` "shows its position" |
| TQ-11 | During the test, the app doesn't show a question's module, lesson, ID or source keys, because they can hint at the answer. | `test-session` "has what the screen shows"; `test-screen` "shows its position" |
| TQ-12 | On the final question, the actions to go to the next and to the final question are replaced by one that finishes the test and leads to the review screen. | `test-screen` "of a test of 4", "of a test of 1"; the example. A5 |
| TQ-13 | The user can abandon a test. The app asks for confirmation, then returns to the main screen without a score. The question bank and the test length stay. | `app-state` "by abandoning"; `test-screen` "a confirmation" |
| TQ-14 | Closing, reloading or leaving the page during a test, with the browser's Back button too, makes the browser ask for confirmation first, because the test would be lost. | `test-screen` "leaving the page". A5 |
| TQ-15 | During a test, the user can go back to the previous question, one at a time, up to the first. | `test-session` "going to the first and to the previous question"; `test-screen` "the navigation". A5 |
| TQ-16 | When the user returns to a question, earlier or later, it shows the options in the same order and with the selection they left. | `test-session` "going away from a question and back"; `test-screen` "brings back each question" |
| TQ-17 | Going back, to the previous or to the first question, is possible even when the current question isn't answered. | `test-session` "going to the first and to the previous question"; `test-screen` "of a test of 4" |
| TQ-18 | Finishing the test asks for confirmation first, because the answers can't be changed afterwards. | `test-screen` "a confirmation". A5 |
| TQ-19 | During a test, the user can go straight back to the first question. | `test-session` "going to the first and to the previous question"; `test-screen` "leads to the question" |
| TQ-20 | During a test, the user can go straight to the final question, only if they have already reached it in this test. | `test-session` "going straight to the final question"; `test-screen` "the navigation". A5 |
| TQ-21 | Going straight to the final question also needs every question before it to be answered, so that a test is never finished with an incomplete answer. | `test-session` "going straight to the final question", "random walks"; `test-screen` "of a test of 4" |
| TQ-22 | A navigation action that isn't available stays visible but disabled, except where TQ-12 replaces it. On the first question, going to the previous and to the first question aren't available. | `test-screen` "of a test of 4" |
| RV-1 | When the user finishes the test, the review screen shows the score as a count and a percentage (rules 5 and 6). | `marking`; the example. A1, A5 |
| RV-2 | The review screen lists every failed question, and only those, in the order of the test. | `marking` "lists the failed questions"; `review-screen` "is in the list". A1, A5 |
| RV-3 | Each failed question shows its stem and all its options, with every correct option marked. | The example; `review-screen` "a failed question". A5 |
| RV-4 | Each failed question also marks the options the user selected. | The example; `text` "the marks of an option in review". A5 |
| RV-5 | Each failed question shows its explanations: next to each option that has one, or once under the question when the explanation is for the whole question. An option without an explanation shows no empty space or label for it. | `review-screen` "shows an explanation", "with both forms of explanation". A1 |
| RV-6 | Each failed question shows where it comes from: its module title, its lesson, its ID and the source keys of its correct options, such as "m02-q02, options A, B, D". | The example; `text` "is right for a question's source"; `review-screen` "shows an explanation". A1 |
| RV-7 | When no question failed, the review screen says so instead of showing an empty list. | `marking` "lists no question"; `review-screen` "with every answer right" |
| RV-8 | From the review screen, the user returns to the main screen for a new test. The question bank and the last test length are still there, so no import is needed. | `app-state` "by finishing"; `review-screen` "a new test needs no import". A5 |
| NF-1 | The app runs locally on the user's PC and needs no hosted service. | `foundation` "the file opens from disk". A5 |
| NF-2 | The app makes no request to the internet, and works without a connection. Question content never leaves the browser. | `foundation` "opening the page requests nothing", "the page's policy refuses a connection"; every other app test fails on a request. A5, on a PC without a connection |
| NF-3 | The app stores nothing: no question, answer or score is left in the browser's storage or on disk. | `whole-app` "nothing is left behind" |
| NF-4 | The `questions` folder is git-ignored. No real question content is in the repository, in its history or in a release; tests and documents use only the example of §4.4. | `check-content`, and `npm run check:content`. **New:** it can also read the history and the files of a release (§4.3.3). A2 |
| NF-5 | Text from a question file is shown as plain text that wraps: never interpreted as HTML or Markdown, and with its typographic characters and symbols intact. | `whole-app` "every text of a file"; `text` "a text from the file" |
| NF-6 | A stem of 700 characters, an option of 250 and an explanation of 800 are shown in full, without being cut off. | `layout` "every screen shows long texts" |
| NF-7 | The app works in the current version of Microsoft Edge on Windows 11. | Every app test runs in the installed Edge, whose version the record gives. A5 |
| NF-8 | In a window from 800 to 2560 CSS pixels wide, no screen scrolls horizontally, and lines of text are at most 90 characters long. | `layout` "every screen shows long texts" |
| NF-9 | Importing a file of 250 questions takes at most 1 second, and showing the next question at most 100 ms, on the PC of §3. | **First measured here** (§4.3.1): `speed`. A3 |
| NF-10 | Every action can be done with the keyboard alone, and the focused control is always visible. | `whole-app` "a whole test" |
| NF-11 | Text has a contrast of at least 4.5:1 with its background. Correct and selected options are marked with text or a symbol, not with colour alone. | `layout` "every screen passes axe"; `text` "the marks of an option in review" |
| NF-12 | The app's own text is in English. | A4 |
| NF-13 | The user opens the app by double-clicking an HTML file, which opens it in the browser. Using the app needs no installation, server or command. | `foundation` "the build makes only the one file", "the file opens from disk". A5 |

### 2.1 Quoted from the specification and the plan

**Release 1.0 holds** (specification §2): importing a question file, with checks that it can be used; choosing the number of questions and starting a test; answering single-choice and multi-select questions one by one, and going back to earlier ones before finishing; the final score, and a review of the failed questions with their correct answers and explanations.

**Out of scope** (specification §2), among others: hosting the app anywhere, and shipping any question file with it.

**The PC** (specification §3), as read on 2026-12-07:

| Fact | Value |
|---|---|
| OS | Windows 11 Pro |
| Default browser | Microsoft Edge 158 (Chromium), the only major browser found |
| Screen | 3840 × 2160 at 150% scaling, so 2560 × 1440 CSS pixels |

**Rules** (specification §4.3):

1. **N comes from the data.** N is the number of options marked correct. The stem's wording is never used for it.
2. **Draw.** A test of length L has L different questions, drawn at random from the whole question bank.
3. **Order.** The questions of a test are shown in random order. The options of each question are put in random order once, when the test starts, and keep that order until its review ends.
4. **Test length.** A whole number from 1 to the number of questions in the bank. After an import it is set to 65, or to the size of the bank if that is smaller.
5. **Marking.** A question is correct only if its answer is exactly its correct set. There is no partial credit.
6. **Score.** The count is the number of correct questions. The percentage is count ÷ test length × 100, rounded to the nearest whole number, with halves rounded up.
7. **States.** Setup, test in progress and review, each with its own screen.

**The example** (specification §4.4) is the course "Lighthouse Keeping Basics", with 5 questions. It is in `tests/fixtures/lighthouse.json`, and is the only content that tests, documents and screenshots use.

**The first real file** (specification A.6) is "AWS Cloud Practitioner Essentials", version 1, generated on 2026-12-04. It is in `questions/`, which is git-ignored:

| What | Count |
|---|---|
| Questions | 248, in 13 modules: 133 assessment questions and 115 knowledge checks from 66 lessons |
| N | 227 with 1, 14 with 2, 7 with 3 |
| Options per question | 228 with 4, 13 with 5, 7 with 6 |
| Explanations | 218 per option, 30 for the whole question |
| Longest texts | Stem 656 characters, option 225, explanation 732 |

A question of the end-of-module assessment has the lesson `Assessment`. Every other question is a knowledge check.

**The scenario of the brief** (plan §5.2): import, choose the number of questions, answer to the end, and see the score with the failed questions.

**Plan decisions:**

- **D-1, D-2, D-3:** the app is one HTML file. `build/single-file.ts` puts Vite's script and styles into the page, and writes a policy that allows only those two, by hash.
- **D-4:** no dependency at run time, so the released file holds only this project's code.
- **D-14:** the project has the MIT licence, in `LICENSE`, with `davamix` as the copyright holder. It covers everything in the repository and the released file. Question files aren't part of either.
- **PQ-3:** 1.0 is published as a GitHub release in the public repository, with the single HTML file to download and no questions in it.
- **Plan §4, speed:** NF-9 is tested with a generated bank of 250 questions. The PC of specification §3 counts; CI only reports.
- **Plan §4, by hand:** the real question file against the counts above, and a whole test by double-clicking the file, by the user on their PC.
- **Plan §5.2:** the version is set in `package.json`, and the build writes it into the page.

### 2.2 From earlier phases

**Pending wiring:** none. Plan §5.4 is empty, so 1.0 has no open item.

**State of the code** at the end of P3: `npm run check` takes about a minute, with 274 core, text and tool tests, 70 app tests and the content check. The user did a short test with the real file in P3, and nothing had to change.

**Decisions and measurements that this phase uses:**

- **TQ-14 (P1 handover):** Edge asks before closing, reloading or leaving only once the user has clicked or pressed a key in the page. During a test they always have.
- **P1-D3:** Node.js runs the scripts directly, so imports name the file with its `.ts` extension, and only syntax that can be erased is used.
- **P1-D5:** the content check compares sequences of 6 words. It never prints the text that it finds, because CI's log is public.
- **P3-D4:** the page's title and address never change, so the version can't go there.
- **P3-D12:** app tests take the app's texts from `src/ui/text.ts`. Several compare the whole text of the main screen, which is one more reason not to show a version there (Q1).

**App test helpers,** in `tests/app/app-test.ts` (P3): `test` opens the built file and fails if the page writes to the console or requests anything. `App` has `importFile`, `startTest`, `answer`, `answerAll`, `finish`, `button` and `question`, which finds the current question in the file by its stem.

**Pitfalls:**

- With 6 browsers at a time, a Playwright click can take more than 2.5 seconds on this PC (P3 handover). So speed is never measured while other tests run, and never from outside the page.
- `fixDraw` replaces `Math.random` before the app starts (P3-D9). The speed tests don't need it.
- The checks of P2 and P3 with the real file used throwaway scripts outside the repository that printed only numbers. A1 and A3 do the same.
- Playwright keeps a trace of a failed test, with the page's content. So the real file is never used through `playwright test`, only through a script of its own.
- CLAUDE.md's Environment says how to run deliberate bugs with the patched runner, for core and for app tests.

## 3. Scope

### In scope

- The speed of NF-9: measured on the PC, with a test that keeps checking it.
- The version 1.0.0 in `package.json`, `package-lock.json` and the page.
- The content check for the whole history and for the files of a release.
- The README's instructions: getting the file, opening it and importing questions.
- The MIT licence.
- CLAUDE.md's Release section.
- `ACCEPTANCE.md`, with a result for each of the 57 requirements.
- The release of 1.0.0, with the user's go-ahead.

### Out of scope

- Any new feature, and any change to a screen. A mistake found by a check is corrected (§4.3.4).
- Everything in the specification's "Future ideas": for a later release.
- Other browsers than Edge, phones, and hosting the app on a web address.
- An automatic release from CI, which can only read the repository (plan §3).
- Screenshots in the README.

## 4. Design

### 4.1 Packages and files owned

New:

```
tests/app/speed.spec.ts               the limits of NF-9
docs/phases/P4-release/ACCEPTANCE.md  the acceptance record
LICENSE                               the MIT licence
```

Changed:

| File | Change |
|---|---|
| `build/single-file.ts`, `vite.config.ts` | The version goes into the page. |
| `package.json`, `package-lock.json` | The version, 1.0.0, and the licence. |
| `scripts/check-content.ts` | `--history`, and files given by their path. |
| `playwright.config.ts` | Two projects, so that the speed tests run last and alone. |
| `tests/fixtures/question-files.ts` | `generatedFile` can repeat another file than the example. |
| `tests/tools/single-file.test.ts`, `check-content.test.ts`, `fixture.test.ts`, `tests/app/foundation.spec.ts` | Their tests. |
| `README.md` | The instructions, and the licence. |
| `CLAUDE.md` | Release, Commands and Code structure. |

`src/` changes only if the speed isn't enough, or if a check finds a mistake.

### 4.2 Interfaces and data

```ts
// build/single-file.ts

/** The page with the policy, the version, the styles and the script inside it. Throws when they can't be put in safely. */
export function inlinePage(page: { html: string; script: string; styles: string; version: string }): string;

/** The Vite plugin that replaces the build's output with the one file. */
export function singleFile(fileName: string, version: string): Plugin;
```

```ts
// scripts/check-content.ts: added. `findContent` and `textsOf` stay as they are.

/** Every version of every file, on every branch and tag, and the message of every commit. */
export function historyFiles(root: string): RepositoryFile[];
```

```ts
// tests/fixtures/question-files.ts

/** A file with this many questions: those of `from`, by default the example, repeated with new IDs, in modules of 10. */
export function generatedFile(count: number, from?: QuestionFile): QuestionFile;
```

```ts
// tests/app/speed.spec.ts, not exported

/** Does `act`, and returns the milliseconds from its event in the page to the first frame that shows the result. */
async function timeToShow(page: Page, event: 'change' | 'click', act: () => Promise<void>): Promise<number>;
```

| Command | What it does |
|---|---|
| `npm run check:content` | As before. |
| `npm run check:content -- --history <file> …` | Also checks the whole history, and each file given, wherever it is. |
| `npm version X.Y.Z --no-git-tag-version` | Sets the version in `package.json` and `package-lock.json`, without a commit or a tag. |

### 4.3 Behaviour

#### 4.3.1 Speed

NF-9 doesn't say where the time starts and ends. Both are measured inside the page, as the user would notice them (P4-D1):

| | Starts | Ends | Limit |
|---|---|---|---|
| Import | The `change` event of the file control: the user has chosen the file | The first frame after the course is on the screen | 1,000 ms |
| Next question | The `click` event of Next, by its own `timeStamp` | The first frame after the new question is on the screen | 100 ms |

The end is a task that runs after the next `requestAnimationFrame`, once the content of `main` has changed. Every measured time must be within the limit, not their average: the requirement says "at most".

**The file** has 250 questions with the longest texts of NF-6: `generatedFile(250, longTextsFile('words'))`. It is about 1 MB. The real file has 441 KB.

**The tests,** in `speed.spec.ts`:

- The import, 5 times, each on a newly opened page.
- The next question, 40 times, in a test of all 250.
- Each prints one line with the limit, the number of times and the longest time. On the PC the test fails above the limit. In CI (`process.env.CI`) it only prints.
- They are in a Playwright project of their own, `speed`, which depends on the project `app` with all the others. So they run last, one at a time. To run them alone: `npx playwright test --project=speed --no-deps`.

#### 4.3.2 What T1 measures

With throwaway scripts outside the repository, in the installed Edge, from `file://`. The results go into the handover.

| What | Assumed until then |
|---|---|
| Both times of §4.3.1, with the generated file and with the real one. In a window as large as the PC's screen, and without a window. For the click, also with the browser's own event timing (`PerformanceObserver`, type `event`), to see that both methods agree. | Less than half of each limit (Q3) |
| A copy of the built file with the mark that Windows puts on a downloaded file: a stream `Zone.Identifier` with `ZoneId=3`. Whether its script, its styles and the import work in Edge. | The same as without the mark (Q4) |
| Whether the build gives the same bytes every time: twice in this folder, and once in a fresh clone in another one. | The same SHA-256 |

What follows if an assumption is wrong:

- **A limit isn't met:** SPEC.md gets a new version with the change that meets it, before T2. The limits don't change.
- **A time is over half of its limit:** it still passes, but the test could fail on a busy PC. The handover says how the test avoids it.
- **The marked file doesn't work:** stop and ask the user, because the release would have to be something else than one HTML file to download.
- **The bytes differ:** look for the cause. If it can't be avoided, A1, A3 and A5 are done again on the file built from `main`, before it is published.

#### 4.3.3 Version, content check, README and licence

**The version** is in `package.json`, and nowhere else by hand.

- `vite.config.ts` reads it there and gives it to `singleFile`. The page gets `<meta name="version" content="1.0.0">`, right after the policy.
- The build fails when the version isn't three numbers with dots.
- The screens don't show it. The user sees it in the downloaded file's name, `exam-practice-simulator-1.0.0.html` (Q1).

**The content check** today reads the files as they are now. NF-4 also names the history and the release:

- `--history` adds every version of every file that any branch or tag has had, deleted files included, and every commit's message. A finding says the path and the short hash where it is. A path in `questions/` is a finding in the history too.
- Each path given as an argument is read and checked like a file of the repository.
- With `--history` and no file in `questions/`, it fails: there would be nothing to compare with, and the check would prove nothing.
- As before, it never prints the text found.
- `npm run check` and CI keep running it without arguments.

**The README** is for someone who wants to use the app. It describes the released version, and has no status line that goes out of date (P4-D6). The wording is a suggestion:

1. What the app is, as today.
2. **Get it:** download `exam-practice-simulator-<version>.html` from the latest release (`https://github.com/davamix/exam-practice-simulator/releases/latest`). It is made for Microsoft Edge on Windows 11. There is nothing to install.
3. **Use it:** double-click the file. Import a question file, choose the number of questions and start. Answer, go back if needed, finish, and read the review. It works without a connection.
4. **Question files:** the app comes with none. A link to the format (specification, Appendix A), and to `tests/fixtures/lighthouse.json` as a small file to try.
5. **What it keeps:** nothing. The file is imported again each time the app is opened. A new version replaces the old file.
6. **Build it** and **How it is made,** as today.
7. **Licence:** MIT, with a link to `LICENSE`. Question files aren't covered: each has its own terms.

**The licence** (D-14):

- `LICENSE`, at the root, has the standard MIT text, unchanged, with the line "Copyright (c) 2026 davamix". GitHub recognises the standard text, and shows the licence on the repository's page.
- `package.json` has `"license": "MIT"`, and `npm install --package-lock-only` copies it into `package-lock.json`. That command must change nothing else there.
- The release notes name the licence, with a link to `LICENSE` at the tag.

#### 4.3.4 Acceptance

`ACCEPTANCE.md` follows the kit's template, `templates/phase/ACCEPTANCE.md` in the installed plugin. `check_docs.py` checks its headings:

| Part | What it has |
|---|---|
| Header | Status, Version, Commit, Specification, and How |
| 1. Environment | The PC, with the versions of Windows, Edge and Node.js on that day, and CI's |
| 2. The build | The commit, the command, the file's size and its SHA-256 |
| 3. Automated tests | Each part of `npm run check` with its count and result, on the PC; a link to CI's checks on the pull request |
| 4. Requirements | The 57 rows of §2: how each was checked, and its result |
| 5. Checks | One subsection for each of A1 to A5: what was done and seen, with its date |

- **Order:** T2 to T5 are done first. Then the file is built once, and every check uses that file. Later commits change documents only.
- **A row passes** when its tests ran and passed on that commit, and its checks passed. While writing a row, look at the named tests and confirm that they check the whole sentence. If a part of a requirement has no test and no check, add one, and say so in the handover.
- **A mistake in the app** is corrected on the branch, with a test that fails without the correction. The file is then another one: run the automated tests again, repeat the checks that the change can affect, and give the mistake its own subsection in §5.
- **A requirement that can't pass** isn't dropped or weakened here: stop and ask the user.

#### 4.3.5 From the pull request to the release

A release is made from `main`, so its task comes after the merge:

1. **On the branch:** T1 to T6. The user's check A5 comes before the pull request.
2. **The pull request:** the user reviews and merges it. The phase isn't closed yet.
3. **On `main`:** T7, with the `release` skill. It builds the file, and its SHA-256 must be the one in `ACCEPTANCE.md` §2 (P4-D5). The skill shows the release notes first, and publishes only with the user's go-ahead.
4. **The download:** the user's last check (§6.2).
5. **Then `phase-close`** marks P4 as `Done`.

The results of steps 3 and 4 go into HANDOVER.md, straight on `main`. `ACCEPTANCE.md` doesn't change after the tag, so the release notes can link to it.

The README's link to the latest release has nothing to show between steps 2 and 3. That is accepted.

**CLAUDE.md's Release section,** for this release and the next ones:

- **Version:** `npm version X.Y.Z --no-git-tag-version`, on the branch of the release's last phase, before its acceptance.
- **Build:** `npm run check` on `main`. It leaves `dist/exam-practice-simulator.html`, published as `exam-practice-simulator-X.Y.Z.html`.
- **Checks:** the SHA-256 is the one in the phase's `ACCEPTANCE.md`. `npm run check:content -- --history`, with the paths of the file and of the release notes, finds nothing.
- **Install or upgrade check:** the user downloads the file with Edge, double-clicks it and does a short test. There is no data to keep: the new file replaces the old one.

### 4.4 Dependencies

No new package. From P1, the build step and the content check. From P3, the app and the helpers of §2.2. No fakes: everything this phase needs is merged.

### 4.5 Decisions made in this phase

| ID | Decision | Reason |
|---|---|---|
| P4-D1 | Speed is measured inside the page, from the event of the user's action to the first frame that shows the result. | It is what the user notices. Playwright's own time for a click isn't the app's. |
| P4-D2 | The speed tests run after all the others, one at a time, in a Playwright project of their own. | Six browsers at a time make this PC slow enough to fail them without a mistake in the app. |
| P4-D3 | The version is in a `<meta>` element, and not on a screen. | The plan wants it in the page, and no requirement asks to show it. The user agreed (Q1). |
| P4-D4 | The content check learns to read the history, instead of a throwaway script. | Every release needs this check (NF-4), and what it looks for can't be taken back once it is public. |
| P4-D5 | The released file is the accepted one, shown by its SHA-256. | The checks on one file say nothing sure about another. It also shows that merging changed nothing in the app. |
| P4-D6 | The README has no status line. | It went out of date in every phase (KF-8). The latest release and plan §5.1 say the same. |
| P4-D7 | The phase is closed after the release, not right after the merge. | Plan §5.2 counts the published release as part of the phase. |

## 5. Security and privacy

From plan §3:

- **A release is public, and can't really be taken back.** Tagging and publishing need the user's go-ahead, whatever the review gates.
- **No real question content** in the repository, its history, the pull requests or the release (NF-4). GitHub adds the source code of the tag to each release, so the repository's files are in it too. If A2 finds something in the history, stop and ask the user: correcting it means rewriting `main`.
- **The checks with the real file** (A1, A3) use scripts outside the repository that print only numbers. They take no screenshots and no traces, and are deleted afterwards. `ACCEPTANCE.md` has only counts and times, and the course's name, which specification A.6 already has.
- **No personal data** in `ACCEPTANCE.md` or in the release notes: of the PC, only the versions and the screen, as in specification §3. No folder with a user's name. The licence names the copyright holder by their GitHub name.
- **No new dependency, permission, secret or network access.** The release is published from the PC with `gh`. CI keeps its read-only access.
- **The version element** holds only numbers and dots, so it can't change the page or its policy.

## 6. Testing

### 6.1 Automated tests

| Test | Type | Covers |
|---|---|---|
| The import of 250 questions with the longest texts, 5 times, each on a new page: every one within 1,000 ms. | UI | NF-9 |
| The next question, 40 times in a test of 250: every one within 100 ms. | UI | NF-9 |
| The built page has one version element, with the version of `package.json`. | UI | Plan §5.2 |
| `inlinePage` puts the version after the policy and before the styles. `1.0`, `v1.0.0`, an empty text and one with a quotation mark are refused. | unit | Plan §5.2 |
| `historyFiles`, in a temporary repository: `findContent` then finds a text that was changed later, one in a deleted file, one only on another branch, and one in a commit's message. It finds a file that was once in `questions/`. A repository without any of it gives nothing. | integration | NF-4 |
| `generatedFile(250, longTextsFile('words'))` is accepted by the import check, has 250 different IDs, and keeps the lengths of NF-6. | unit | NF-9's test data |

Every other test is there already, and runs again for the acceptance.

**Deliberate bugs,** with the `deliberate-bugs` skill. Every one must be caught:

| Part | Bugs |
|---|---|
| Speed | 1.2 seconds of work in the import; 150 ms of work when the question changes; the same 150 ms after the click's handler but before the frame |
| Version | No element; a fixed version instead of the one in `package.json`; a version that isn't checked |
| Content check | Only the current branch; only the last version of each file; no deleted files; no messages |

### 6.2 Manual checks

**For the acceptance,** on the user's PC, with the file of `ACCEPTANCE.md` §2. A1 to A4 are done by Claude, A5 by the user.

**A1. The real file against its counts (Claude).** A throwaway script opens the built file in Edge and imports the real question file. It reads only what the screens show, and prints only numbers:

1. The main screen: 248 questions, 2026-12-04, a notice, and the length 65.
2. A test of 248, with every question answered wrong. From "Choose N": 227, 14 and 7 questions with N of 1, 2 and 3, the first with radio buttons and the others with checkboxes. From the options: 228, 13 and 7 questions with 4, 5 and 6.
3. The review: 0 of 248, 0%, and 248 failed questions with 248 different IDs. 218 have explanations next to their options, and 30 have one for the whole question. 13 module titles, 133 questions from `Assessment`, and 115 from 66 other lessons.
4. The longest stem, option and explanation on the screen: 656, 225 and 732 characters.

**A2. No real content anywhere (Claude).** After `git fetch --all --tags`, `npm run check:content -- --history` with the built file, and with the descriptions and comments of the repository's pull requests saved to files. It finds nothing, and says that it compared with the texts of 1 question file. To see that it would: the same command with a file outside the repository that has a real stem fails. Delete that file.

**A3. Speed (Claude).** The measurement of T1 again, on this file: in a window as large as the screen, with the generated file and with the real one, and nothing else running. The longest times are within the limits.

**A4. English (Claude).** Read `src/ui/text.ts` and `index.html`: every text is in English, and the page says `lang="en"`. No other file of `src/` has a text for the user.

**A5. The scenario of the brief (the user), before the pull request.** About 10 minutes. Claude puts a copy of the file in a folder outside the repository, with the release's name and the mark of a downloaded file, and gives its path. The PC is disconnected from the network during steps 1 to 7, so Claude can't answer until it is connected again:

1. Disconnect the PC from the network. Double-click the file. Edge opens it, and the screen asks for a question file.
2. Import the real file. The screen shows "AWS Cloud Practitioner Essentials", 248 questions, 2026-12-04, its notice, and the length 65.
3. Set the length to 20 and start. Answer to the end, with some wrong on purpose. On the way, go back and change an answer. From the final question go back once, then straight to the final one.
4. Try to close Edge's window: it asks. Stay. The test is still there.
5. Finish, and confirm. The score is right. Each failed question shows the correct options, yours and the explanation.
6. Ask for a new test: the course and the length 20 are still there.
7. Reload the page: the course is gone, and the screen asks for a question file again.
8. Connect the PC again, and tell Claude what you saw.

**After the release,** which is the one check by the user that can't come before the pull request:

1. **By Claude:** the published file has the SHA-256 of `ACCEPTANCE.md` §2.
2. **By the user:** follow the README from its start. Download the file with Edge, double-click it, import `lighthouse.json` or the real file, and do a test of a few questions. Say whether Edge or Windows showed a warning, so that the README can mention it.

## 7. Tasks

In order. Each task takes one working session or less. T2 to T4 include their tests and their deliberate bugs. T1 to T6 end with the checks and a commit on the branch.

| ID | Task |
|---|---|
| T1 | The measurements of §4.3.2, recorded in the handover. No code in the repository. |
| T2 | The speed tests, their Playwright project, and the larger generated file. |
| T3 | The version in the page, and 1.0.0 in `package.json` and `package-lock.json`. |
| T4 | The content check with `--history` and with files. |
| T5 | The README, the licence, and CLAUDE.md's Release, Commands and Code structure. |
| T6 | The acceptance: the build, A1 to A4, `ACCEPTANCE.md`, and the user's A5 with what comes out of it. Then the pull request. |
| T7 | After the merge, on `main`: the release with the `release` skill and the user's go-ahead, the checks of the download, and their results in the handover. |

## 8. Done criteria

The checks that must all pass before the phase is merged, and then those that need the merge.

Before the pull request:

- [x] T1 to T6 are done
- [x] `npm run check` passes locally, and CI passes on the pull request
- [x] The measurements of §4.3.2 are in the handover, and both limits of NF-9 are met on the PC
- [x] Every deliberate bug is caught, and the handover lists them with the tests that caught them
- [x] `ACCEPTANCE.md` has the 57 requirements, each with a passing result, and A1 to A5, the user's one included
- [x] The README's instructions are enough to get, open and use the app
- [x] `LICENSE` has the MIT text, and `package.json` and the README name it
- [x] CLAUDE.md's Release section is filled in, and the file is within its budget
- [x] Plan §5.4 has no open item
- [x] HANDOVER.md is up to date, with every decision

After the merge, before `phase-close`:

- [x] 1.0.0 is published on GitHub with the user's go-ahead, and its file has the SHA-256 of `ACCEPTANCE.md` §2
- [x] The user has downloaded it, opened it with a double-click, and done a short test
- [x] GitHub shows the MIT licence for the repository (`gh repo view --json licenseInfo`)
- [x] CLAUDE.md's status and the specification's header row Releases say that 1.0.0 is out

## 9. Open questions

None.

| # | Question | Draft assumption |
|---|---|---|

### 9.1 Answered questions

| # | Question | Decision |
|---|---|---|
| Q1 | Where the user sees the app's version | In the downloaded file's name, `exam-practice-simulator-1.0.0.html`, and not on the screen. The page has it in its source (P4-D3). |
| Q2 | A licence for the public repository | Yes, a permissive one, so that anyone can reuse it: MIT (D-14, plan v0.3). T5 adds it. |
| Q3 | Whether the app is fast enough for NF-9 as it is | Measured in T1, as assumed: yes, with less than half of each limit. The table is in the handover. |
| Q4 | Whether the file works in Edge when Windows has marked it as downloaded from the internet | Measured in T1, as assumed: yes. The user opened such a file with a double-click in A5, and then the published one. |

## 10. Change log

| Version | Date | Changes |
|---|---|---|
| 0.1 | 2026-12-08 | First draft |
| 0.2 | 2026-12-08 | First review: Q1 answered as drafted. Q2: the project gets the MIT licence, which is D-14 in plan v0.3. Q3 and Q4 stay open for T1 to measure. Ready to implement. |
