# P3 — Screens: Handover

| | |
|---|---|
| **Status** | Not started. SPEC.md is waiting for the user's review. |
| **Spec** | [SPEC.md](SPEC.md), version v0.1 |
| **Branch** | `phase/p3-screens` |
| **Last session** | 2026-12-07 |

This document tracks the phase as it's built. Update it at the end of every session, so the next one can continue from here.

## Prompt to start or continue

Paste this prompt into a new Claude Code session to start or continue the phase. When the phase is done, replace it with "Phase done: no prompt needed."

```text
Start or continue phase P3 (Screens) of exam-practice-simulator.

1. Use the phase-kit:phase-start skill for P3. Read only docs/phases/P3-screens/HANDOVER.md and SPEC.md; they contain everything needed.
2. Carry on from "Next steps" in the handover. Work through the tasks in SPEC.md §7 in order, on branch phase/p3-screens. Commit after each task, once the checks pass.
3. Follow SPEC.md. If something in it is wrong or unclear, follow the review gates in CLAUDE.md. Record every decision or deviation in the handover.
4. T1 only measures, with throwaway pages outside the repository. If Edge saves the selected options to disk even with autocomplete="off", stop and ask me. Deliberate bugs need a build before each run: SPEC.md §2.2 has the command. In T8, ask me for the manual check with the real question file, and wait for it before opening the pull request. If you need a document other than these two, note it in the handover as a gap.
5. Before the session ends, or once all tasks are done, use the phase-kit:handover skill. When the done criteria pass, it opens the pull request; then wait for me to merge it.
```

## Current state

Only the documents exist. SPEC.md is a draft with four open questions (its §9); the fourth is for T1 to measure. No code is written.

## Next steps

1. The user reviews SPEC.md and answers Q1 to Q3. Then `phase-docs` applies the review, the specification first if Q1 is agreed, and the phase becomes `Ready`.
2. T1: the measurements of SPEC.md §4.3.10, starting with what Edge writes to its profile folder.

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
| T7 | To do | |
| T8 | To do | |

## Decisions and deviations

Anything decided during implementation that SPEC.md doesn't say, or that changes it. A change to a requirement goes into SPEC.md, the plan or the specification first. Review: `—` when the decision settles a point SPEC.md left open; `To review` when it was taken with a review gate off, or the user should see it; `Agreed` once they have.

| ID | Date | Decision | Reason | Review |
|---|---|---|---|---|

## Known issues

None.

## Pending wiring

Connections to other phases left for later. ID `—` until `phase-close` registers the item in plan §5.4. For: the phase that completes it, or `—` if not chosen yet.

None is known. The speed of NF-9 and the version in the page are P4's own scope.

| ID | What | For |
|---|---|---|

## How to verify

Nothing to verify yet. Once there is code: `npm run check`, then double-click `dist\exam-practice-simulator.html`.

## Session log

Newest first.

### 2026-12-07 (documents)

- Done: SPEC.md v0.1 and this handover.
- Notes: calculated on the user's PC while writing the SPEC, with throwaway commands that printed only numbers: the longest lines for several widths of text, with the example's texts and the real file's, and the contrast of the suggested colours (both in SPEC.md §4.3.8). P1's column of 45rem is too wide for NF-8. Nothing was measured in Edge: that is T1.
