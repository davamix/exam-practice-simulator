# P2 — Core rules: Handover

| | |
|---|---|
| **Status** | Done. Merged in pull request [#2](https://github.com/davamix/exam-practice-simulator/pull/2) on 2026-12-07. |
| **Spec** | [SPEC.md](SPEC.md), version v0.2 |
| **Branch** | `phase/p2-core-rules` |
| **Last session** | 2026-12-07 |

This document tracks the phase as it's built. Update it at the end of every session, so the next one can continue from here.

## Prompt to start or continue

Phase done: no prompt needed.

## Current state

Merged into `main`. Every rule of the app is in `src/core`, with the interfaces of SPEC.md §4.2 as written there. P3 can draw the screens on `updateApp`, `viewTest` and the types of `app-state.ts`. Nothing changed on the screen.

`npm run check` passes on the user's PC and in CI: the type check, 232 core and tool tests, 6 app tests and the content check. The example gives 3 of 4, 75%, and m02-q02 failed. All 137 deliberate bugs are caught, and the real question file is accepted with the counts of SPEC.md §6.2.

## Next steps

None for P2. P3 (Screens) can start, once the user confirms it. Its documents aren't written yet: `phase-docs` writes them.

## Tasks

The task IDs come from SPEC.md §7.

| Task | Status | Notes |
|---|---|---|
| T1 | Done | 31 deliberate bugs, all caught |
| T2 | Done | 19 deliberate bugs, all caught |
| T3 | Done | 42 deliberate bugs, all caught |
| T4 | Done | 17 deliberate bugs, all caught |
| T5 | Done | 28 deliberate bugs, all caught |
| T6 | Done | Manual check passed: every count as in SPEC.md §6.2 |

## Decisions and deviations

Anything decided during implementation that SPEC.md doesn't say, or that changes it. A change to a requirement goes into SPEC.md, the plan or the specification first. Review: `—` when the decision settles a point SPEC.md left open; `To review` when it was taken with a review gate off, or the user should see it; `Agreed` once they have.

| ID | Date | Decision | Reason | Review |
|---|---|---|---|---|
| P2-D9 | 2026-12-07 | `tests/core/helpers.ts` also has `bankOf`, which gives the bank of a file that must be accepted. | Six of the test files need a bank, and this way it always goes through the import check. | — |
| P2-D10 | 2026-12-07 | Inside `question-file.ts`, the check stops at the first problem by throwing an error that `readQuestionFile` turns into its result. | The order of the checks is then the order of the lines. Returning a result from each step would hide it among early returns. | — |

## Known issues

None.

## Pending wiring

Connections to other phases left for later. ID `—` until `phase-close` registers the item in plan §5.4. For: the phase that completes it, or `—` if not chosen yet.

None is known: connecting the core to the screens is P3's own scope.

| ID | What | For |
|---|---|---|

## For later phases

What this phase leaves for a later one: a decision, a limit, something left out of scope, a pitfall. `handover` adds items as they come up, `phase-close` completes the section, and `phase-docs` reads it when it writes a later phase's documents. For: a phase ID, several (`P4, P5`), or `Any`. What: the knowledge itself, in a sentence or two. Where: the exact place that says more, a file and section, or an ID.

| For | What | Where |
|---|---|---|
| Any | The import check gives the first problem in the order of Appendix A's fields, not of the file's text (P2-D2), as one broken rule with its field and its place (P2-D1). A question without a usable ID is named by its position (P2-D3). | SPEC.md §4.3.1, §4.5 |
| Any | Inside `question-file.ts`, the first problem is thrown, and `readQuestionFile` turns it into its result, so the order of the checks is the order of the lines (P2-D10). A new check goes where its field is in Appendix A. | P2-D10 |
| Any | Texts from a file are kept exactly as they are, never trimmed or normalised. The one exception is an explanation that is empty or has only spaces, which becomes null, so the review never shows an empty one (P2-D4). | SPEC.md §4.3.1, P2-D4 |
| Any | The state keeps the test length as the user typed it, so a value that isn't allowed can stay on the screen, and `parseTestLength` decides (P2-D5). That is why the field is a text field, not `type="number"` (P3-D6). | P2-D5; P3's SPEC.md §4.5, P3-D6 |
| Any | Selections are sets of source keys, not positions in the order shown (P2-D8). Keys are unique in a question, because the import checks it. | P2-D8 |
| Any | `drawTest` shuffles the whole bank and takes the first questions, then shuffles each one's options, all with one random source in that order. The example's draw in the tests depends on it: a change to the draw, such as a filter by module, changes the numbers that give it. | SPEC.md §4.3.3 |
| Any | The percentage is `Math.round(correctCount * 100 / testLength)`, multiplying first: dividing first rounds 40 scores wrongly, 23 of 40 among them. Rule 6 can give 100% with a failed question, such as 247 of 248. | SPEC.md §4.3.5 |
| Any | `scripts/check-content.ts` keeps its own simple reading of a question file, without the import check: it must work even on a file that the import would refuse. | SPEC.md §3, Out of scope |

## How to verify

- `npm run check` runs everything. `npm test -- tests/core` runs only the rules, in less than a second.
- The whole example is the last test of `tests/core/app-state.test.ts`.
- On the screen there is nothing new to see.

## Session log

Newest first.

### 2026-12-07 (close)

- Done: pull request #2 is merged, and the phase is closed. There was no pending wiring.
- Skills review: no project skill. CLAUDE.md now says to build a test's state inside the test, to leave the type check out of the deliberate bugs' command, and how to recognise a bug that only stopped a file from loading. The kit's side of it is KF-20.

### 2026-12-07 (implementation)

- Done: T1 to T6, and the pull request. SPEC.md needed no change.
- Manual check 1 of SPEC.md §6.2 passes: the import check accepts the real file, and every count is the expected one. The script printed only counts, and stayed outside the repository.
- Documents: SPEC.md and this handover were enough to build the phase, in a session that hadn't written them. P1's handover was opened only to record the deliberate bugs in the same form.
- For P3: Playwright can load `tests/fixtures/question-files.ts`. This was tried with a temporary app test.
- Deliberate bugs, by module. All 137 are caught by a named test:
  - Import check (31), in `question-file.test.ts`. "Refused", "accepted" and "first problem" are its groups of tests:
    - Accepting version 2, 1 option, no question, no correct option, a repeated ID or a repeated key: the "refused" test with that name.
    - Accepting module 0, a version that isn't whole, blank texts, a missing explanation, `"1"` or `"true"`, or counting only spaces as blank: the "refused" test of each field.
    - Accepting a list as an object: the three tests "isn't an object".
    - An error thrown for an empty text: "isn't JSON".
    - Checking `version` after `course`, an explanation before the options or before "no correct option", the stem before the lesson, or every ID first: the "first problem" tests.
    - A repeated ID or key without its name, or positions from 0: the tests of the exact problem.
    - Refusing a question with every option correct, refusing the same key in two questions, trimming or normalising a text, keeping a blank explanation or an unlisted field: the "accepted" tests.
    - N from the stem's wording: "uses the options marked correct, whatever the stem says".
  - Test length (10), in `test-length.test.ts`: 64 instead of 65, or 65 for a smaller bank, by the tests of the default; accepting 0 or 251, refusing 1 or 250, and not trimming, by the tests of those entries; three looser ways to read a number, by "refuses an entry that isn't only digits".
  - Draw (9), in `draw.test.ts`: taking the questions before shuffling, not shuffling them, repeating one, or leaving one out, by the test of equal chances and the example's draw; options not shuffled, in the same order for every question, shuffled before the questions, or with another random source, by the example's draw; options shuffled inside the bank, also by the test with the frozen bank.
  - Test session (42), in `test-session.test.ts`:
    - Each condition of SPEC.md §4.3.4 removed, one at a time, and also first and previous that need an answer, final that looks only at the current question or needs the final one too, and finish from any question: the group of tests of that action.
    - More than N selected, a selected option disabled, single-choice that adds or can be cleared, multi-select that replaces, an unknown key accepted, a new object when nothing changes: the two groups on selecting.
    - The selection lost on leaving, on arriving or only when incomplete: "going away from a question and back".
    - `finalReached` lost on going back, never set, or set one question early: "going straight to the final question". False in a test of length 1: "a test of length 1".
    - The options in the file's order, a wrong position, or the view telling which option is correct: "the view of a test".
    - The session or a selection changed in place: almost every test, because the sessions are frozen.
    - The random walks caught 21 of the 42 as well, none of them alone.
  - Marking (17), in `marking.test.ts`:
    - Accepting a part of the correct set, one option more, any answer of the right size or with one correct option: "fails a question with …". Needing the order of the file: "accepts exactly the correct set, in any order of selection".
    - Dividing first, rounding down, up, halves down or halves to even: the percentages of the examples, and the test of every score up to 250 questions.
    - Counting or listing the wrong questions, another order of the list or of the options, the correct set as the answer, or more data than the interface has: the tests of the example and of the order.
  - App state (28), in `app-state.test.ts`:
    - A refused file that resets the length, removes the bank, isn't reported, or keeps the first problem; an accepted one that keeps the old length, in general or only for the same course, adds to the bank, for the same course or another one, or keeps the problem: "importing a file".
    - An entry that isn't kept as typed, or removes the problem; a test started with an entry that isn't allowed, or with the default length: "the length entry".
    - Finishing without asking what is available; abandoning or a new test that removes the bank, resets the length, gives a score or brings back a problem; always the same draw: "the end of a test".
    - An import, a length or a new test accepted during a test, an import or abandoning accepted in review, a new test accepted in setup, and a new object when nothing changes: "an action of another state changes nothing".
  - Six of the session's bugs first stopped the test file from loading, so no test had caught them (KF-20). The setup was moved into the tests, and all 42 were run again.

### 2026-12-07 (review)

- Done: the user agreed with Q1 to Q3 as drafted. Specification v0.5, SPEC.md v0.2, and the phase is `Ready`.

### 2026-12-07 (documents)

- Done: SPEC.md v0.1 and this handover.
- Notes: measured on the user's PC while writing the SPEC, with throwaway commands: the two ways of computing the percentage (SPEC.md §4.3.5), the random numbers that give the example's draw (§4.3.3), and that the real file has every field of Appendix A, with no blank text (Q1, Q2).
