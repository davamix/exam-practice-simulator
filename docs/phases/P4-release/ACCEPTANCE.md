# exam-practice-simulator 1.0.0: Acceptance record

| | |
|---|---|
| **Status** | Every requirement passes, as each row of §4 says (2026-12-08) |
| **Version** | 1.0.0, the release build |
| **Commit** | The code as of `c0a32e8`; later commits change documents only |
| **Specification** | [SPECIFICATION.md](../../SPECIFICATION.md) v0.6 |
| **How** | [SPEC.md](SPEC.md) §6.2: checks A1–A5 |

This record says how each requirement of release 1.0.0 was checked before it was published: by the automated tests, and by the checks A1 to A5 on the file that is released. It holds results and conditions only. Nothing in it comes from a question of the real question file.

## 1. Environment

| Device | Details |
|---|---|
| The user's PC | Windows 11 Pro 26H2, build 26300.9974. Microsoft Edge 158.0.4370.61, the default browser. A screen of 3840 × 2160 at 150%, so 2560 × 1440 CSS pixels. Node.js 24.18.0 and npm 12.0.1 |
| CI | GitHub's `windows-latest`, image `windows-2025-vs2026` 20261129.326.1: Microsoft Edge 158.0.4370.45, Node.js 24.22.3 |

## 2. The build

| What | Value |
|---|---|
| Commit | `c0a32e8` |
| Command | `npm run check`, which builds the file and then tests it |
| File | `dist/exam-practice-simulator.html`, to be published as `exam-practice-simulator-1.0.0.html` |
| Size | 17,616 bytes |
| SHA-256 | `5b885c0474a232775ad8c5671ff8f2c385a66dee2f0b052f36f10b5c41845bcc` |

A1 to A4 were done on the build of `710f364`. The only commit after it, `c0a32e8`, changes a test, and the file has the same SHA-256. A build in another folder also gives the same bytes ([HANDOVER.md](HANDOVER.md), "Measurements of T1"). The file isn't signed.

## 3. Automated tests

`npm run check` on the user's PC, on `c0a32e8`, on 2026-12-08:

| Part | Result |
|---|---|
| Type check | Passes |
| Core, text and tool tests (Vitest) | 292 of 292 pass |
| App tests on the built file, from `file://` in Edge (Playwright) | 73 of 73 pass. 2 of them are the speed tests: an import took at most 19 ms, and the next question at most 7 ms |
| Content check | Finds nothing in 72 files, compared with the 2,169 texts of the real question file |

CI runs the same checks on [pull request #4](https://github.com/davamix/exam-practice-simulator/pull/4/checks). On 2026-12-08 they passed, with the same numbers of tests. There, the content check has no question file to compare with, and the speed tests only print their times: at most 23 ms and 16 ms.

## 4. Requirements

The text of each requirement is in [SPECIFICATION.md](../../SPECIFICATION.md). The second column names test files without their ending, with a group or the start of a test's name in quotation marks:

- `question-file`, `test-length`, `shuffle`, `draw`, `test-session`, `marking` and `app-state` are in `tests/core/`.
- `text` is in `tests/ui/`, and `single-file`, `check-content` and `check-content-history` in `tests/tools/`.
- `foundation`, `main-screen`, `test-screen`, `review-screen`, `whole-app`, `layout` and `speed` are in `tests/app/`.
- "The example" is the first test of `whole-app`.

| ID | How it was checked | Result |
|---|---|---|
| QB-1 | `main-screen` "importing a file". A1, A5 | Pass |
| QB-2 | `question-file` "a question file that is accepted"; `main-screen` "of another course". A1 | Pass |
| QB-3 | `question-file` "has version"; `text` "says the file's version"; `main-screen` "that has another version" | Pass |
| QB-4 | `question-file` "a question file that is refused", "the first problem of several"; `text` "the text of a refused file"; `main-screen` "a refused file" | Pass |
| QB-5 | `app-state` "that is refused", "that the browser can't read"; `main-screen` "a refused file" | Pass |
| QB-6 | `app-state` "of the same course"; `main-screen` "again, after changing the length" | Pass |
| QB-7 | `app-state` and `main-screen` "of another course" | Pass |
| QB-8 | `main-screen` "shows its course". A1, A5 | Pass |
| QB-9 | `main-screen` "shows its course". A1, A5 | Pass |
| QB-10 | `main-screen` "reloading the main screen". A5 | Pass |
| TS-1 | `main-screen` "the test length". A5 | Pass |
| TS-2 | `test-length` "parseTestLength"; `app-state` "the length entry"; `main-screen` "the test length" | Pass |
| TS-3 | `test-length` "defaultTestLength"; `main-screen` "shows its course", "of 250 questions". A1, A5 | Pass |
| TS-4 | `shuffle`; `draw`; `main-screen` "the test length"; the example. A1, A5 | Pass |
| TS-5 | `app-state` "the app at the start"; `main-screen` "before an import". A5 | Pass |
| TQ-1 | `test-screen` "shows its position". A1, A5 | Pass |
| TQ-2 | `test-screen` "stays on the screen", "does nothing when Enter". A5 | Pass |
| TQ-3 | `test-screen` "has radio buttons". A1 | Pass |
| TQ-4 | `question-file` "uses the options marked correct"; `test-screen` "shows its position". A1 | Pass |
| TQ-5 | `test-session` "selecting in a multi-select question"; `test-screen` "with N of 3" | Pass |
| TQ-6 | `test-session` "lets the user change"; `test-screen` "brings back each question". A5 | Pass |
| TQ-7 | `test-session` "going to the next question", "finishing"; `test-screen` "of a test of 4" | Pass |
| TQ-9 | `test-screen` "shows its position". A5 | Pass |
| TQ-10 | `test-session` "has what the screen shows"; `test-screen` "shows its position" | Pass |
| TQ-11 | `test-session` "has what the screen shows"; `test-screen` "shows its position" | Pass |
| TQ-12 | `test-screen` "of a test of 4", "of a test of 1"; the example. A5 | Pass |
| TQ-13 | `app-state` "by abandoning"; `test-screen` "a confirmation" | Pass |
| TQ-14 | `test-screen` "leaving the page". A5 | Pass |
| TQ-15 | `test-session` "going to the first and to the previous question"; `test-screen` "the navigation". A5 | Pass |
| TQ-16 | `test-session` "going away from a question and back"; `test-screen` "brings back each question" | Pass |
| TQ-17 | `test-session` "going to the first and to the previous question"; `test-screen` "of a test of 4" | Pass |
| TQ-18 | `test-screen` "a confirmation". A5 | Pass |
| TQ-19 | `test-session` "going to the first and to the previous question"; `test-screen` "leads to the question" | Pass |
| TQ-20 | `test-session` "going straight to the final question"; `test-screen` "the navigation". A5 | Pass |
| TQ-21 | `test-session` "going straight to the final question", "random walks"; `test-screen` "of a test of 4" | Pass |
| TQ-22 | `test-screen` "of a test of 4" | Pass |
| RV-1 | `marking`; the example. A1, A5 | Pass |
| RV-2 | `marking` "lists the failed questions"; `review-screen` "is in the list". A1, A5 | Pass |
| RV-3 | The example; `review-screen` "a failed question". A5 | Pass |
| RV-4 | The example; `text` "the marks of an option in review". A5 | Pass |
| RV-5 | `review-screen` "shows an explanation", "with both forms of explanation". A1 | Pass |
| RV-6 | The example; `text` "is right for a question's source"; `review-screen` "shows an explanation". A1 | Pass |
| RV-7 | `marking` "lists no question"; `review-screen` "with every answer right" | Pass |
| RV-8 | `app-state` "by finishing"; `review-screen` "a new test needs no import". A5 | Pass |
| NF-1 | `foundation` "the file opens from disk". A5 | Pass |
| NF-2 | `foundation` "opening the page requests nothing", "the page's policy refuses a connection"; every other app test fails on a request. A5, on a PC without a connection | Pass |
| NF-3 | `whole-app` "nothing is left behind" | Pass |
| NF-4 | `check-content`, `check-content-history`, and `npm run check:content`, which passes with the real file in `questions/`. A2 | Pass |
| NF-5 | `whole-app` "every text of a file"; `text` "a text from the file" | Pass |
| NF-6 | `layout` "every screen shows long texts" | Pass |
| NF-7 | Every app test runs in the installed Edge, whose version the record gives. A5 | Pass |
| NF-8 | `layout` "every screen shows long texts" | Pass |
| NF-9 | `speed`. A3 | Pass |
| NF-10 | `whole-app` "a whole test" | Pass |
| NF-11 | `layout` "every screen passes axe"; `text` "the marks of an option in review" | Pass |
| NF-12 | A4 | Pass |
| NF-13 | `foundation` "the build makes only the one file", "the file opens from disk". A5 | Pass |

## 5. Checks

All of them with the file of §2. A1 to A4 were done by Claude, and A5 by the user.

### A1. The real file against its counts (2026-12-08)

A script outside the repository used the app in Edge with the real question file, "AWS Cloud Practitioner Essentials". It read what the screens show, and printed only numbers. Each one is the count of specification A.6:

| Screen | What it showed |
|---|---|
| Main | 248 questions, generated 2026-12-04, a notice, and the length 65 |
| Test of 248 questions | "Choose 1" 227 times, all with radio buttons. "Choose 2" 14 times and "Choose 3" 7 times, all with checkboxes. 228 questions with 4 options, 13 with 5 and 7 with 6 |
| Review, with every answer wrong | 0 of 248, 0%. 248 failed questions with 248 different IDs: 218 with explanations next to their options, and 30 with one for the whole question. 13 modules; 133 questions from `Assessment`, and 115 from 66 other lessons |
| Longest texts shown | A stem of 656 characters, an option of 225 and an explanation of 732 |

The page wrote nothing to the console. **Pass.**

### A2. No real content anywhere (2026-12-08)

After `git fetch --all --tags`, `npm run check:content -- --history` found nothing in the 72 files of the repository, the 300 versions and messages of its history, the released file, and the descriptions and comments of pull requests 1 to 3. It compared them with the 2,169 texts of 1 question file. The repository has no issues and no earlier releases.

To see that it would find something, the same command was given a file outside the repository with one real stem. It failed, and named the file and the question's ID, not the text. That file is deleted. **Pass.**

### A3. Speed (2026-12-08)

In a maximised Edge window of 2552 × 1308 CSS pixels, with no other test running. Each import was on a newly opened page, 10 times, and the next question was shown 100 times. The longest times:

| | Limit | 250 generated questions with the longest texts | The real file, 248 questions |
|---|---|---|---|
| Import | 1,000 ms | 29 ms | 14 ms |
| Next question | 100 ms | 7 ms | 6 ms |

Without a window, the longest times were 300 ms and 7 ms. The 300 ms is a wait for Edge's first frame, right after it starts. **Pass.**

### A4. English (2026-12-08)

Every text of `src/ui/text.ts` and `index.html` is in English, and the page says `lang="en"`. No other file of `src/` has a text for the user. **Pass.**

### A5. The scenario of the brief, by the user (2026-12-08)

The user did the 8 steps of SPEC.md §6.2 on their PC, with the real question file. The app was a copy of the file of §2, named `exam-practice-simulator-1.0.0.html` and marked by Windows as downloaded from the internet. The steps are to open it with a double-click and without a network connection, import the file, do a test of 20 questions with some wrong answers, going back and changing one, try to close the window during the test, finish, read the review, ask for a new test, and reload the page.

The user reported that all 8 steps worked as expected. Nothing had to change. **Pass.**
