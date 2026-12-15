# P3 — Screens: Handover

| | |
|---|---|
| **Status** | Done. Merged in pull request [#3](https://github.com/davamix/exam-practice-simulator/pull/3) on 2026-12-07. |
| **Spec** | [SPEC.md](SPEC.md), version v0.3 |
| **Branch** | `phase/p3-screens` |
| **Last session** | 2026-12-07 |

This document tracks the phase as it's built. Update it at the end of every session, so the next one can continue from here.

## Prompt to start or continue

Phase done: no prompt needed.

## Current state

Merged into `main`. The whole app works, from the import to the review and the next test, with the mouse or with the keyboard alone. The example gives its numbers on the screen: 3 of 4, 75%, and m02-q02 failed.

`npm run check` passes on the user's PC, on commit `866b5e9`: the type check, 274 core, text and tool tests, 70 app tests in Edge 158, and the content check, which compared the files with the real question file. All 185 deliberate bugs are caught. CI passes too.

Manual check 1 passes: the screens look right at 800 and 2560 pixels, with the example and with long texts. Manual check 2 is an automated test. Manual check 3 passes: the user did its 7 steps with the real question file, everything works as expected, and the text reads clearly. Nothing had to change.

## Next steps

None for P3. P4 (Acceptance and release 1.0) can start, once the user confirms it. Its documents aren't written yet: `phase-docs` writes them.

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
| T8 | Done | CLAUDE.md and the README are up to date. The user's manual check passes. |

## Decisions and deviations

Anything decided during implementation that SPEC.md doesn't say, or that changes it. A change to a requirement goes into SPEC.md, the plan or the specification first. Review: `—` when the decision settles a point SPEC.md left open; `To review` when it was taken with a review gate off, or the user should see it; `Agreed` once they have.

| ID | Date | Decision | Reason | Review |
|---|---|---|---|---|
| P3-D13 | 2026-12-07 | The unit tests of `text.ts` write the few words they are about: which version comes first, singular and plural, and how a question or an option is named. | P3-D12 lets the wording change freely, but a test can't notice swapped versions, or "1 questions", without any words. | — |
| P3-D14 | 2026-12-07 | `Send` and `Screen` are in `src/ui/screen.ts`, and the core exports its type `StateOf`. | SPEC.md §4.2.2 allows the first. The screens need the type of their own state. | — |
| P3-D15 | 2026-12-07 | The test of choosing the same file again checks that the file control is empty after each choice. | Playwright reports every choice as a change, so it can't show that the browser wouldn't. | — |
| P3-D16 | 2026-12-07 | The options' form keeps the handler that stops a submission, for another reason than SPEC.md §4.3.4 gives. | Measured: in Edge 158, Enter on a radio button or a checkbox submits a form only if it has a submit button, and this one has none. The HTML standard says that a browser submits it, so the line stays. Its test submits the form directly. SPEC.md v0.3 says so (Q5). | Agreed |
| P3-D17 | 2026-12-07 | The hidden file control is also in a form with `autocomplete="off"`. `privateForm` in `elements.ts` makes the three forms. | Found by the test of the profile folder: for a control outside a form, Edge writes its state too. It was only "a file control with 0 files", but now the test can require no form state at all. SPEC.md v0.3 says so (P3-D5). | Agreed |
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

## For later phases

What this phase leaves for a later one: a decision, a limit, something left out of scope, a pitfall. `handover` adds items as they come up, `phase-close` completes the section, and `phase-docs` reads it when it writes a later phase's documents. For: a phase ID, several (`P4, P5`), or `Any`. What: the knowledge itself, in a sentence or two. Where: the exact place that says more, a file and section, or an ID.

| For | What | Where |
|---|---|---|
| Any | Left out of 1.0: dragging a file onto the page, and a dark theme. There is one light theme (D-12), and a second one would double the contrast checks. | SPEC.md §3, Out of scope; specification §10 |
| Any | During a test, the page has nothing that tells the answer or where the question comes from: no key, ID, module or lesson, not even in an attribute (P3-D11, TQ-10, TQ-11). The tests compare the test screen's whole text, and look in every attribute. | SPEC.md §4.3.4, §6.1, P3-D11 |
| Any | After a change that removes or disables the button used, the focus goes to the stem or to the screen's heading, and the window to its top (P3-D1); a new action needs its row in the table of the focus. Controls have a `scroll-margin`, because Edge otherwise cuts off the outline of a control that Tab scrolls into view (P3-D18). | SPEC.md §4.3.7, P3-D1, P3-D18 |
| Any | Texts are at most 36em wide, not a width in `ch`: at 36em the real file's longest line has 88 characters, within NF-8's 90, and at 38em it has 93 (P3-D7). Long words break with `overflow-wrap: anywhere`, grid and flex items that hold text need `min-width: 0`, and nothing has a fixed height or hides a text. | SPEC.md §4.3.8, P3-D7; this handover, "Measurements of T1" |
| Any | The contrast of 4.5:1 holds for disabled controls, and for buttons under the mouse too (P3-D8, P3-D19). axe skips disabled controls, so the test "every screen passes axe, and every text has a contrast of 4.5:1" measures the computed colours itself. | SPEC.md §4.3.8; `tests/app/layout.spec.ts` |
| Any | Edge keeps the page's title and address in its history, on disk, so neither ever changes (P3-D4). It writes the state of a control that isn't in a form with `autocomplete="off"` about a second after it changes, so the tests "on disk" close Edge on each screen: a new screen needs its own case there. | P3-D4, P3-D17; this handover, "Measurements of T1"; `tests/app/whole-app.spec.ts` |
| Any | App tests can replace `Math.random` and `File.prototype.text` before the app starts (P3-D9). axe uses `Math.random` in the page, so `fixDraw` gives the page its own function back once the app has started. | P3-D9; this handover's session log, 2026-12-07 (implementation) |
| Any | Playwright reports every choice of a file as a change, so the test of choosing the same file again checks that the file control is emptied (P3-D15). `App` always listens for the file dialog: otherwise a key pressed at once can open the browser's own. | P3-D15; this handover's session log, 2026-12-07 (implementation) |
| Any | In Edge 158, Enter on an option submits its form only if the form has a submit button, and the options' form has none. Its handler that stops a submission stays, because the HTML standard lets a browser submit it (P3-D16). | SPEC.md §4.3.4, §9.1 Q5, P3-D16 |
| Any | A confirmation opens with the focus on the choice that changes nothing, so a second Enter can't end a test (P3-D10). Confirming removes the dialog before it sends the action, so the dialog can't move the focus after the new screen has set it. | SPEC.md §4.3.5, P3-D10 |

## How to verify

1. `npm run check`. Afterwards, `test-results/app/layout-*/` has the screenshots of every screen with long texts.
2. Double-click `dist\exam-practice-simulator.html`, and follow manual check 3 of SPEC.md §6.2. `tests/fixtures/lighthouse.json` is a small file to try first.

## Session log

Newest first.

### 2026-12-07 (close)

- Done: pull request #3 is merged, and the phase is closed. Q4 moved to SPEC.md §9.1. P3-D16 and P3-D17 are agreed: they were in the pull request that the user merged.
- Skills review: no project skill. CLAUDE.md now says how to run deliberate bugs against the app tests, and that a text built from data needs a unit test. The kit's side of the first is KF-22.

### 2026-12-07 (implementation)

- Done: T1 to T8, the user's check and the pull request. SPEC.md v0.3 corrects two details (P3-D16, P3-D17). No requirement changed.
- The real question file was also tried with a throwaway script that printed only numbers: 248 questions, default length 65, and a test of all of them with 198 failed on purpose, which is what the review lists. No text is cut off or outside an 800-pixel window, and the longest line has 82 characters.
- Three mistakes in the app were found by its own tests: unreadable text on a blue button under the mouse (P3-D19), an outline cut off at the window's edge (P3-D18), and the file control's state written to disk (P3-D17).
- Documents: SPEC.md and this handover were enough to build the phase. P2's handover was opened only to record the deliberate bugs in the same form, and the end of P1's SPEC.md to see what happens with a question that a measurement answers (KF-7 in `docs/PHASE_KIT_FEEDBACK.md`).
- For later phases, `App` in `tests/app/app-test.ts` does what a user does. Things learnt about it:
  - axe uses `Math.random` in the page. `fixDraw` gives the page its own function back once the app has started.
  - Playwright handles the file dialog only while something listens to it, so `App` always does. Otherwise, a key pressed at once can open the browser's own dialog.
  - With 6 browsers at a time, a click can take more than 2.5 seconds on this PC. With waits shorter than that, tests fail without a bug (KF-22). The bug runs used 4 workers, 4 seconds for an expectation and 10 for an action.
- Left behind: nothing. The throwaway pages, scripts and Edge profiles were outside the repository, and the profiles are deleted. The user's own Edge profile wasn't used.
- Deliberate bugs, by task. All 185 are caught by a named test:
  - T2, messages (24), in `app-state.test.ts` and `text.test.ts`:
    - An unreadable file taken for one that isn't JSON, that says nothing, removes the course or resets the length: "that the browser can't read says so". One that ends a test or a review: "an action of another state changes nothing".
    - Swapped versions, the position instead of the ID, no position without one, an option without its name or with the question's, no place, no field, the same text for two problems, ID and key swapped: the group "the text of a refused file".
    - Wrong plurals, every key instead of the correct ones, no date: "a text with a number".
  - T3, main screen (35), in `main-screen.spec.ts` and `foundation.spec.ts`:
    - The file control not emptied, or no choice taken for an unreadable file: "again, after changing the length" and "without choosing one changes nothing". The BOM kept: "that starts with an invisible mark".
    - A refused file that hides the course or the length, isn't announced, is announced too often, or never goes away: the group "a refused file".
    - The second course, the notice or the button's new label not shown; the focus moved or lost: "importing a file".
    - A start before an import; one that ignores the length, or is never disabled; Enter that does nothing; a number field; the range or the invalid mark missing; a cursor that jumps; a submission that isn't stopped: "before an import" and "the test length".
    - A course kept in storage, or a warning on the main screen: "reloading the main screen". A message in the console: every test. Each check of `watchPage` removed: "the checks of every app test notice".
  - T4, test screen (37), in `test-screen.spec.ts`:
    - The options in the file's order, the key in a value or an ID, the question's ID, explanation or lesson in the page, "Choose N" missing, wrong or with another wording: "shows its position, its stem, how many to choose and its options, and nothing else".
    - Only checkboxes or only radio buttons, a selection that goes on, others not disabled at N or never enabled again, clearing not sent, a text that doesn't select: the group "a question".
    - Each of the five buttons that ignores `available`, Final like Next, a navigation that isn't updated, Next left on the final question, Finish always there: "offers only what is available, in each state".
    - First and Final that lead elsewhere, a question not drawn again, a selection not shown: "leads to the question that each button names" and "brings back each question".
    - A submission not stopped, or that goes on: "does nothing when the browser submits its form".
    - The focus not moved, on the title, or always moved; the window not scrolled; the question drawn again at each selection: the group "the focus".
  - T5, dialogs and leaving (21), in `test-screen.spec.ts`:
    - Finishing or abandoning without asking, the wrong words, Esc, closing or cancelling that confirms, confirming that does nothing, the focus on the dangerous button or lost, a dialog left in the page, not modal, or without its name or description: "comes before finishing" and "comes before abandoning".
    - The warning never added, without effect, never removed, left in review or after abandoning: the group "leaving the page". Abandoning that removes the course or resets the length: "to abandon leads to the main screen".
  - T6, review (28), in `review-screen.spec.ts`, `whole-app.spec.ts` and `test-screen.spec.ts`:
    - Each mark missing, on every option, with the wrong words or symbol; the correct set as the answer: the group "a failed question", and the example. Only the example has an option that is both correct and selected.
    - Explanations missing, empty, only for correct options, or only one of the two forms; no source: the group "a failed question". The keys in the order shown: the example.
    - Every question in the list, only the first, in reverse, or without numbers: "is in the list, in the order of the test". An empty list: "with every answer right".
    - A wrong score, no percentage: each test of a score. The first answer that counts: the example, and "changes its selection". The focus not on the score: "comes before finishing".
    - A new test that does nothing, removes the course or resets the length: "a new test needs no import".
  - T7, across the screens (40), in `layout.spec.ts`, `whole-app.spec.ts`, `main-screen.spec.ts` and `text.test.ts`:
    - No outline, or only on controls; no `scroll-margin`; headings that are Tab stops; the focus set on opening, lost after Next or on the main screen: "works with the keyboard alone".
    - A column of 45em, a notice as wide as the column, long words that don't break, texts cut with an ellipsis or a height, marks over the text, a part wider than the window: "every screen shows long texts in full".
    - Edge's own disabled button, a disabled option with opacity, three colours that are too light, the unreadable button under the mouse: "every text has a contrast of 4.5:1". A field without its label: every test of the screens.
    - A stem, course, explanation or message as HTML, Markdown removed, characters changed: "every text of a file is shown as it is". `$&` interpreted: "goes into the others as it is".
    - A score in the title, a position in the address, a value in `sessionStorage` or in a database, a storage function that is only named: "nothing is left behind". Each of the three forms without its attribute: "on disk". The file control visible: "before an import".
  - Three more bugs had no effect that a requirement or a user could notice, so they don't count: a start button that isn't a submit button, another value of `overflow-wrap`, and a disabled button that looks enabled under the mouse, with enough contrast.

### 2026-12-07 (review)

- Done: the user agreed with Q1 to Q3 as drafted. Specification v0.6, SPEC.md v0.2, and the phase is `Ready`.

### 2026-12-07 (documents)

- Done: SPEC.md v0.1 and this handover.
- Notes: calculated on the user's PC while writing the SPEC, with throwaway commands that printed only numbers: the longest lines for several widths of text, with the example's texts and the real file's, and the contrast of the suggested colours (both in SPEC.md §4.3.8). P1's column of 45rem is too wide for NF-8. Nothing was measured in Edge: that is T1.
