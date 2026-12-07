# P1 — Project foundation: Handover

| | |
|---|---|
| **Status** | In progress |
| **Spec** | [SPEC.md](SPEC.md), version v0.1 |
| **Branch** | `phase/p1-foundation` |
| **Last session** | 2026-12-07 (documents only) |

This document tracks the phase as it's built. Update it at the end of every session, so the next one can continue from here.

## Prompt to start or continue

Paste this prompt into a new Claude Code session to start or continue the phase. When the phase is done, replace it with "Phase done: no prompt needed."

```text
Start or continue phase P1 (Project foundation) of exam-practice-simulator.

1. Use the phase-kit:phase-start skill for P1. Read only docs/phases/P1-foundation/HANDOVER.md and SPEC.md; they contain everything needed.
2. Carry on from "Next steps" in the handover. Work through the tasks in SPEC.md §7 in order, on branch phase/p1-foundation. Commit after each task, once the checks pass.
3. Follow SPEC.md. If something in it is wrong or unclear, follow the review gates in CLAUDE.md: with the deviation gate on, stop and ask me before changing course. Record every decision or deviation in the handover.
4. CLAUDE.md's Commands and Checks are empty until T7: until then, run the commands of SPEC.md §4.2.1 that exist. T5's manual check needs the real question file in questions/, which must never be committed. The double-click check in SPEC.md §6.2 is mine: ask me for it before opening the pull request.
5. Before the session ends, or once all tasks are done, use the phase-kit:handover skill. When the done criteria pass, it opens the pull request; with the pr gate on, wait for me to merge it. Don't start P2 or its documents without my confirmation.
```

## Current state

Nothing is built yet. SPEC.md is agreed and ready to implement.

## Next steps

1. Start T1: `package.json` with the versions of SPEC.md §4.4, `.gitattributes`, the three TypeScript projects, Vitest, and `shuffle` with its tests.

## Tasks

The task IDs come from SPEC.md §7.

| Task | Status | Notes |
|---|---|---|
| T1 | Done | 6 tests; 4 of 4 deliberate bugs caught, and 2 of 2 in the type check. |
| T2 | Done | 14 tests; 8 of 8 deliberate bugs caught. |
| T3 | Done | 6 tests in Edge 158; 8 of 8 deliberate bugs caught. |
| T4 | Done | Edge asks once the page has been used: see "Measurement for TQ-14". |
| T5 | Done | 16 tests; 10 of 10 deliberate bugs caught, one after adding a test. The manual check passes. |
| T6 | In progress | `npm run check` passes on the PC and in a fresh clone. CI runs once the pull request is open. |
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

None.

## Pending wiring

Connections to other phases left for later. ID `—` until `phase-close` registers the item in plan §5.4. For: the phase that completes it, or `—` if not chosen yet.

| ID | What | For |
|---|---|---|

## How to verify

Nothing to verify yet.

## Session log

Newest first.

### 2026-12-07

- Done: SPEC.md v0.1 and this handover.
- Notes: the word-sequence numbers of SPEC.md §4.3.3, and Node.js running a TypeScript script directly, were measured on the user's PC while writing the SPEC.
