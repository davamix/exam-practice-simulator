# P4 — Acceptance and release 1.0: Handover

| | |
|---|---|
| **Status** | Not started. SPEC.md is waiting for the user's review. |
| **Spec** | [SPEC.md](SPEC.md), version v0.1 |
| **Branch** | `phase/p4-release` |
| **Last session** | 2026-12-08 |

This document tracks the phase as it's built. Update it at the end of every session, so the next one can continue from here.

## Prompt to start or continue

Paste this prompt into a new Claude Code session to start or continue the phase. When the phase is done, replace it with "Phase done: no prompt needed."

```text
Start or continue phase P4 (Acceptance and release 1.0) of exam-practice-simulator.

1. Use the phase-kit:phase-start skill for P4. Read only docs/phases/P4-release/HANDOVER.md and SPEC.md; they contain everything needed.
2. Carry on from "Next steps" in the handover. Work through the tasks in SPEC.md §7 in order: T1 to T6 on branch phase/p4-release, with a commit after each task once the checks pass, and T7 on main after the merge.
3. Follow SPEC.md. If something in it is wrong or unclear, follow the review gates in CLAUDE.md. Record every decision or deviation in the handover.
4. T1 only measures, with throwaway scripts outside the repository. If a file marked as downloaded doesn't work in Edge, or if real question content is found in the git history, stop and ask me. In T6, ask me for check A5 and wait for it before opening the pull request. If the pull request is already merged, stay on main and do T7: show me the release notes, and tag and publish only when I say so. Close the phase only after the release. If you need a document other than these two, note it in the handover as a gap.
5. Before the session ends, or once T1 to T6 are done, use the phase-kit:handover skill. When the done criteria for the pull request pass, it opens the pull request; then wait for me to merge it.
```

## Current state

Only the documents exist. SPEC.md is a draft with four open questions (its §9): Q1 and Q2 are for the user, and T1 measures Q3 and Q4. No code is written.

## Next steps

1. The user reviews SPEC.md and answers Q1 and Q2. Then `phase-docs` applies the review, the specification first if the version must be on the screen, and the phase becomes `Ready`.
2. T1: the measurements of SPEC.md §4.3.2, starting with the speed.

## Tasks

The task IDs come from SPEC.md §7.

| Task | Status | Notes |
|---|---|---|
| T1 | To do | |
| T2 | To do | |
| T3 | To do | |
| T4 | To do | |
| T5 | To do | |
| T6 | To do | Needs the user, for A5 |
| T7 | To do | After the merge. Needs the user's go-ahead, and their check of the download |

## Decisions and deviations

Anything decided during implementation that SPEC.md doesn't say, or that changes it. A change to a requirement goes into SPEC.md, the plan or the specification first. Review: `—` when the decision settles a point SPEC.md left open; `To review` when it was taken with a review gate off, or the user should see it; `Agreed` once they have.

| ID | Date | Decision | Reason | Review |
|---|---|---|---|---|

## Known issues

None.

## Pending wiring

Connections to other phases left for later. ID `—` until `phase-close` registers the item in plan §5.4. For: the phase that completes it, or `—` if not chosen yet.

None. This is the last phase of 1.0, so it can't leave any for this release.

| ID | What | For |
|---|---|---|

## How to verify

Nothing to verify yet. Once there is code: `npm run check`, then the checks of SPEC.md §6.2.

## Session log

Newest first.

### 2026-12-08 (documents)

- Done: SPEC.md v0.1 and this handover.
- Notes: the counts of the real file in SPEC.md §2.1 were read again with a throwaway command that printed only numbers, and they match specification A.6. Nothing was measured in Edge: that is T1.
- Kit: nothing says when a release's last phase is closed, because its release comes after the merge. SPEC.md §4.3.5 sets the order, and `docs/PHASE_KIT_FEEDBACK.md` has it as KF-23.
