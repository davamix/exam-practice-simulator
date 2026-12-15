# P1 — Project foundation: Handover

| | |
|---|---|
| **Status** | Done. Merged in pull request [#1](https://github.com/davamix/exam-practice-simulator/pull/1) on 2026-12-07. |
| **Spec** | [SPEC.md](SPEC.md), version v0.1 |
| **Branch** | `phase/p1-foundation` |
| **Last session** | 2026-12-07 |

This document tracks the phase as it's built. Update it at the end of every session, so the next one can continue from here.

## Prompt to start or continue

Phase done: no prompt needed.

## Current state

Merged into `main`. The app builds into one HTML file, `dist/exam-practice-simulator.html`, which opens from disk in Edge and shows the app's name. Its security policy refuses every connection and every script but its own. `npm run check` runs the type check, 36 core and tool tests, 6 app tests and the content check, on the PC and in CI. Both manual checks passed.

## Next steps

None for P1. P2 (Core rules) can start, once the user confirms it. Its documents aren't written yet: `phase-docs` writes them.

## Tasks

The task IDs come from SPEC.md §7.

| Task | Status | Notes |
|---|---|---|
| T1 | Done | 6 tests; 4 of 4 deliberate bugs caught, and 2 of 2 in the type check. |
| T2 | Done | 14 tests; 8 of 8 deliberate bugs caught. |
| T3 | Done | 6 tests in Edge 158; 8 of 8 deliberate bugs caught. |
| T4 | Done | Edge asks once the page has been used: see "Measurement for TQ-14". |
| T5 | Done | 16 tests; 10 of 10 deliberate bugs caught, one after adding a test. The manual check passes. |
| T6 | Done | `npm run check` passes on the PC, in a fresh clone and in CI. |
| T7 | Done | CLAUDE.md is within its budget. |

## Decisions and deviations

Anything decided during implementation that SPEC.md doesn't say, or that changes it. A change to a requirement goes into SPEC.md, the plan or the specification first. Review: `—` when the decision settles a point SPEC.md left open; `To review` when it was taken with a review gate off, or the user should see it; `Agreed` once they have.

| ID | Date | Decision | Reason | Review |
|---|---|---|---|---|
| P1-D6 | 2026-12-07 | `npm test` starts Vitest through `scripts/vitest.ts`, from the folder's real path. | VS Code can start a terminal in `f:\…` instead of `F:\…`. Vitest is then loaded twice and every test file fails. The options `root` and `preserveSymlinks`, and changing the folder in the configuration, were tried and don't help. | — |
| P1-D7 | 2026-12-07 | The compiler options that the three TypeScript projects share are in a fourth file, `tsconfig.base.json`. | The same strict rules everywhere, written once. | — |

### Measurement for TQ-14

SPEC.md §4.3.4, measured on 2026-12-07 with Playwright 1.65.2 in Edge 158.0.4370.61, on a page opened from `file://` whose `beforeunload` handler calls `preventDefault()`. The results were the same with and without a window. This answers SPEC.md's Q1 as assumed: TQ-14 works once the user has used the page.

| | Page not touched | After a click or a key |
|---|---|---|
| Close the tab | Doesn't ask | Asks |
| Reload | Doesn't ask | Asks |
| Back, to an earlier page | Doesn't ask | Asks |

For P3's tests:

- The confirmation arrives as `page.on('dialog')` with the type `beforeunload`. `dismiss()` stays on the page, and `accept()` leaves it.
- To close a tab with the question, use `page.close({ runBeforeUnload: true })`. A plain `page.close()` doesn't ask.
- After `dismiss()`, `page.reload()` and `page.goBack()` never finish: give them a short timeout and catch its error.
- The measurement made no call to `page.evaluate` before leaving, in case it counts as using the page. A test of the "not touched" case should do the same.

## Known issues

- On Windows, the kit's `deliberate_bugs.py` 0.1.0 can start WSL instead of Git Bash, and then no test runs. CLAUDE.md's Environment has the workaround, and `docs/PHASE_KIT_FEEDBACK.md` the details (KF-1).

## Pending wiring

Connections to other phases left for later. ID `—` until `phase-close` registers the item in plan §5.4. For: the phase that completes it, or `—` if not chosen yet.

| ID | What | For |
|---|---|---|

## For later phases

What this phase leaves for a later one: a decision, a limit, something left out of scope, a pitfall. `handover` adds items as they come up, `phase-close` completes the section, and `phase-docs` reads it when it writes a later phase's documents. For: a phase ID, several (`P4, P5`), or `Any`. What: the knowledge itself, in a sentence or two. Where: the exact place that says more, a file and section, or an ID.

| For | What | Where |
|---|---|---|
| Any | Edge asks before closing, reloading or leaving a `file://` page with Back only once the user has clicked or pressed a key in it, with a window and without one. During a test, the user always has. | This handover, "Measurement for TQ-14"; SPEC.md §9.1, Q1 |
| Any | In Playwright, that question is a dialog of the type `beforeunload`: `dismiss()` stays and `accept()` leaves. Only `page.close({ runBeforeUnload: true })` asks on closing, and after `dismiss()`, `page.reload()` and `page.goBack()` never finish, so they need a short timeout. | This handover, "Measurement for TQ-14" |
| Any | The build fails, instead of escaping, when the script has `</script` or `<!--`, the styles have `</style`, or either has a carriage return, which would change its hash (P1-D1). Code and styles must avoid them. | SPEC.md §4.3.2, P1-D1 |
| Any | The content check looks for 6 words in a row from a question file. With the real file, that covers every stem and explanation, but only 513 of its 1,019 options: the shorter ones, such as a service's name, can't be told from ordinary text. It reads no images, so it can't check a screenshot. | SPEC.md §4.3.3, P1-D5 |
| Any | The compiler options of the three TypeScript projects are in `tsconfig.base.json`, which each of them extends. A new project extends it too, so the strict rules stay the same everywhere. | P1-D7 |
| Any | Tests of randomness go through evenly spread random values and count the results, so they are exact and never fail by chance. The test of `shuffle` does it, and the draw's test follows it. | SPEC.md §6.1; `tests/core/shuffle.test.ts` |

## How to verify

1. `npm ci`, then `npm run check`: it ends with "No real question content", compared with the texts of 1 question file.
2. Double-click `dist\exam-practice-simulator.html`: Edge opens it and shows "Exam practice simulator".

## Session log

Newest first.

### 2026-12-07 (close)

- Done: pull request #1 is merged, and the phase is closed. SPEC.md's Q1 moved to §9.1. There was no pending wiring.
- Skills review: no project skill, because nothing in P1 is a procedure that later phases repeat. CLAUDE.md has a new phase rule on who does each manual check, and a warning about backslashes in Claude's Bash tool. The patch in `docs/PHASE_KIT_FEEDBACK.md` had lost a backslash that way: it was corrected and tried again, and the document now says how to use it.

### 2026-12-07 (implementation)

- Done: T1 to T7, and the pull request. At the user's request, also `docs/PHASE_KIT_FEEDBACK.md`, with the problems found in the kit so far.
- Manual check 1 of SPEC.md §6.2 passes: the user double-clicked the built file, and it opened.
- Manual check 2 passes: with a real stem in a new file, the content check failed, naming the file and the question's ID; so it did with a file forced into git from `questions/`. Both temporary files were deleted, and neither was committed.
- Deliberate bugs, all caught in the end:
  - `shuffle` (4): a biased range, an item that never stays in place and rounding up, by the test of equal chances; changing the input, by its own test. Using `document` or `process` in the core fails the type check.
  - Build step (8): accepting a second script or an image, leaving other files, dropping the styles, leaving the style sheet's link, requiring styles, a policy that allows connections, and a check that depends on capitals.
  - App tests (8): a policy that allows connections, any script or an image, or refuses the app's own script or styles; a second file in `dist`; low contrast; a message in the console.
  - Content check (10): among them 5 or 7 words instead of 6, skipping explanations, and printing the text. Missing the last sequence of a text wasn't caught at first: the test "finds an option of exactly 6 words, alone in a file" was added for it.
- Notes: a shell that starts in `f:\…` broke Vitest (P1-D6) and one app test. Both work from either folder name now.

### 2026-12-07 (documents)

- Done: SPEC.md v0.1 and this handover.
- Notes: the word-sequence numbers of SPEC.md §4.3.3, and Node.js running a TypeScript script directly, were measured on the user's PC while writing the SPEC.
