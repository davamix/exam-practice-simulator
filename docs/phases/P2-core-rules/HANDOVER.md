# P2 — Core rules: Handover

| | |
|---|---|
| **Status** | Not started. SPEC.md is agreed. |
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
4. This phase is only src/core and its tests: nothing changes on the screen. Each task includes its deliberate bugs (SPEC.md §6.1), run with the patched copy of the kit's script that CLAUDE.md's Environment describes. If you need a document other than these two, note it in the handover as a gap.
5. Before the session ends, or once all tasks are done, use the phase-kit:handover skill. When the done criteria pass, it opens the pull request; with the pr gate on, wait for me to merge it.
```

## Current state

Only the documents exist. SPEC.md is agreed, with no open question. No code is written, and the branch doesn't exist yet.

## Next steps

1. T1: the test helpers of SPEC.md §4.2.6, the types of a question bank, and the import check with its tests and deliberate bugs.

## Tasks

The task IDs come from SPEC.md §7.

| Task | Status | Notes |
|---|---|---|
| T1 | To do | |
| T2 | To do | |
| T3 | To do | |
| T4 | To do | |
| T5 | To do | |
| T6 | To do | |

## Decisions and deviations

Anything decided during implementation that SPEC.md doesn't say, or that changes it. A change to a requirement goes into SPEC.md, the plan or the specification first. Review: `—` when the decision settles a point SPEC.md left open; `To review` when it was taken with a review gate off, or the user should see it; `Agreed` once they have.

| ID | Date | Decision | Reason | Review |
|---|---|---|---|---|

## Known issues

None.

## Pending wiring

Connections to other phases left for later. ID `—` until `phase-close` registers the item in plan §5.4. For: the phase that completes it, or `—` if not chosen yet.

None is known: connecting the core to the screens is P3's own scope.

| ID | What | For |
|---|---|---|

## How to verify

Nothing to verify yet. Once there is code: `npm run check`.

## Session log

Newest first.

### 2026-12-07 (review)

- Done: the user agreed with Q1 to Q3 as drafted. Specification v0.5, SPEC.md v0.2, and the phase is `Ready`.

### 2026-12-07 (documents)

- Done: SPEC.md v0.1 and this handover.
- Notes: measured on the user's PC while writing the SPEC, with throwaway commands: the two ways of computing the percentage (SPEC.md §4.3.5), the random numbers that give the example's draw (§4.3.3), and that the real file has every field of Appendix A, with no blank text (Q1, Q2).
