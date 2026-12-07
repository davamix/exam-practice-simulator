# P3 — Screens: Handover

| | |
|---|---|
| **Status** | In progress |
| **Spec** | [SPEC.md](SPEC.md), version v0.2 |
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

T1 to T7 are done. The measurements confirm every assumption of SPEC.md, Q4 included. The main screen works, with the import, its messages and the test length. A test can be answered from its first question to its final one. Finishing and abandoning ask first, and so does leaving the page during a test. The review shows the score and the failed questions, and the example gives its numbers on the screen: 3 of 4, 75%, and m02-q02 failed.

## Next steps

1. T8: the user's manual check with the real question file (SPEC.md §6.2, check 3), and what comes out of it. CLAUDE.md and the README are up to date.
2. Then the pull request, with the `handover` skill.

## Tasks

The task IDs come from SPEC.md §7.

| Task | Status | Notes |
|---|---|---|
| T1 | Done | Every assumption of SPEC.md §4.3.10 holds. The results are below. |
| T2 | Done | 24 deliberate bugs, all caught |
| T3 | Done | 35 deliberate bugs, all caught |
| T4 | Done | 37 deliberate bugs, all caught |
| T5 | Done | 21 deliberate bugs, all caught |
| T6 | Done | 28 deliberate bugs, all caught |
| T7 | Done | 40 deliberate bugs, all caught. Manual check 1 passes, and manual check 2 is an automated test. |
| T8 | To do | |

## Decisions and deviations

Anything decided during implementation that SPEC.md doesn't say, or that changes it. A change to a requirement goes into SPEC.md, the plan or the specification first. Review: `—` when the decision settles a point SPEC.md left open; `To review` when it was taken with a review gate off, or the user should see it; `Agreed` once they have.

| ID | Date | Decision | Reason | Review |
|---|---|---|---|---|
| P3-D13 | 2026-12-07 | The unit tests of `text.ts` write the few words they are about: which version comes first, singular and plural, and how a question or an option is named. | P3-D12 lets the wording change freely, but a test can't notice swapped versions, or "1 questions", without any words. | — |
| P3-D14 | 2026-12-07 | `Send` and `Screen` are in `src/ui/screen.ts`, and the core exports its type `StateOf`. | SPEC.md §4.2.2 allows the first. The screens need the type of their own state. | — |
| P3-D15 | 2026-12-07 | The test of choosing the same file again checks that the file control is empty after each choice. | Playwright reports every choice as a change, so it can't show that the browser wouldn't. | — |
| P3-D16 | 2026-12-07 | The options' form keeps the handler that stops a submission, for another reason than SPEC.md §4.3.4 gives. | Measured: in Edge 158, Enter on a radio button or a checkbox submits a form only if it has a submit button, and this one has none. The HTML standard says that a browser submits it, so the line stays. Its test submits the form directly. | To review |
| P3-D17 | 2026-12-07 | The hidden file control is also in a form with `autocomplete="off"`. `privateForm` in `elements.ts` makes the three forms. | Found by the test of the profile folder: for a control outside a form, Edge writes its state too. It was only "a file control with 0 files", but now the test can require no form state at all. | — |
| P3-D18 | 2026-12-07 | Controls have a `scroll-margin`. | Found by the keyboard test: when Tab leads to a control outside the window, Edge scrolls just enough for the control, and cuts off its outline (NF-10). | — |
| P3-D19 | 2026-12-07 | The contrast is also measured with the mouse over each button. | The first style sheet had blue text on a blue button in that case: 1.3:1 (NF-11). | — |

## Measurements of T1

In Edge 158.0.4370.61, from `file://`, on 2026-12-07, with throwaway pages outside the repository.

**What Edge writes to its profile folder (Q4).** A page with a text field, three radio buttons and three checkboxes, all made by a script. Every file of the folder was then searched for their names, the typed text and the page's own texts, as UTF-8 and as UTF-16.

| | `autocomplete="off"` on the form | A form without it, or no form |
|---|---|---|
| Typed text, and the state of each radio button and checkbox | Not in any file | In `Default\Sessions\Session_*`, and in `Tabs_*` after closing |
| The page's address and title | Written | Written |
| The texts of the page | Not in any file | Not in any file |

- It is the same in the five cases tried: without a window, closing Edge or killing it; and with a window, closing Edge, killing it, or closing only the tab. With a window, Edge was also started without Playwright's options.
- So Q4 is as assumed, and NF-3 can be met with the attribute. A control outside a form isn't protected, so every control is in one (P3-D17).
- It shows without a window too, so it is an automated test, instead of manual check 2. Edge writes the state about a second after it changes. A state that is replaced soon may never be written, so the test closes Edge on each screen.

**Storage on a `file://` page.** `localStorage`, `sessionStorage`, `indexedDB.databases()` and `caches.keys()` can be asked, and are empty. `document.cookie` can be asked, and stays empty even after setting one. `navigator.serviceWorker.getRegistrations()` throws a `SecurityError`.

**The longest line,** in characters, the space at its end included, with 16px text. 36em also holds at 14px, and at 20px in semibold: 88 at most.

| Width | Example's texts, joined | Real file | Real file, lines over 90 |
|---|---|---|---|
| 45em | 108 | 109 | 1,732 of 3,787 |
| 38em | 92 | 93 | 15 of 4,281 |
| 36em | 86 | 88 | 0 of 4,462 |

**`Math.random`,** replaced with `addInitScript`, reaches the page's script under its policy.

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

### 2026-12-07 (review)

- Done: the user agreed with Q1 to Q3 as drafted. Specification v0.6, SPEC.md v0.2, and the phase is `Ready`.

### 2026-12-07 (documents)

- Done: SPEC.md v0.1 and this handover.
- Notes: calculated on the user's PC while writing the SPEC, with throwaway commands that printed only numbers: the longest lines for several widths of text, with the example's texts and the real file's, and the contrast of the suggested colours (both in SPEC.md §4.3.8). P1's column of 45rem is too wide for NF-8. Nothing was measured in Edge: that is T1.
