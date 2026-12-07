# P2 — Core rules: Handover

| | |
|---|---|
| **Status** | In progress: all tasks done; pull request [#2](https://github.com/davamix/exam-practice-simulator/pull/2) is open |
| **Spec** | [SPEC.md](SPEC.md), version v0.2 |
| **Branch** | `phase/p2-core-rules` |
| **Last session** | 2026-12-07 |

This document tracks the phase as it's built. Update it at the end of every session, so the next one can continue from here.

## Prompt to start or continue

Paste this prompt into a new Claude Code session to start or continue the phase. When the phase is done, replace it with "Phase done: no prompt needed."

```text
Start or continue phase P2 (Core rules) of exam-practice-simulator.

1. Use the phase-kit:phase-start skill for P2. Read only docs/phases/P2-core-rules/HANDOVER.md and SPEC.md; they contain everything needed.
2. Carry on from "Next steps" in the handover. Work through the tasks in SPEC.md §7 in order, on branch phase/p2-core-rules. Commit after each task, once the checks pass.
3. Follow SPEC.md. If something in it is wrong or unclear, follow the review gates in CLAUDE.md: with the deviation gate on, stop and ask me before changing course. Record every decision or deviation in the handover.
4. All tasks are done, and pull request #2 is open. It may have been merged, or have review comments: check first with `gh pr view 2 --comments`. Once it is merged, use the phase-kit:phase-close skill. A change to the code needs its deliberate bugs too, run with the patched copy of the kit's script that CLAUDE.md's Environment describes.
5. Before the session ends, use the phase-kit:handover skill. With the pr gate on, wait for me to merge the pull request. Don't start P3 or its documents without my confirmation.
```

## Current state

Every rule of the app is in `src/core`, with the interfaces of SPEC.md §4.2 as written there. P3 can draw the screens on `updateApp`, `viewTest` and the types of `app-state.ts`. Nothing changed on the screen.

`npm run check` passes on the user's PC: the type check, 232 core and tool tests, 6 app tests and the content check. The example gives 3 of 4, 75%, and m02-q02 failed. All 137 deliberate bugs are caught, and the real question file is accepted with the counts of SPEC.md §6.2.

Pull request [#2](https://github.com/davamix/exam-practice-simulator/pull/2) is open and waits for the user's merge. CI passed on `16103ac`, the last commit with code, in 46 seconds; the pull request shows the result for later ones.

## Next steps

1. Deal with any review comments on the pull request.
2. After the merge, close the phase with `phase-close`. The kit feedback is already in `docs/PHASE_KIT_FEEDBACK.md`.
3. Ask for the user's confirmation before any work on P3, its documents included.

## Tasks

The task IDs come from SPEC.md §7.

| Task | Status | Notes |
|---|---|---|
| T1 | Done | 31 deliberate bugs, all caught |
| T2 | Done | 19 deliberate bugs, all caught |
| T3 | Done | 42 deliberate bugs, all caught |
| T4 | Done | 17 deliberate bugs, all caught |
| T5 | Done | 28 deliberate bugs, all caught |
| T6 | In review | Manual check passed: every count as in SPEC.md §6.2 |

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

## How to verify

- `npm run check` runs everything. `npm test -- tests/core` runs only the rules, in less than a second.
- The whole example is the last test of `tests/core/app-state.test.ts`.
- On the screen there is nothing new to see.

## Session log

Newest first.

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
