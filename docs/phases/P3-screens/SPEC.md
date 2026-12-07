# P3 — Screens: Specification

| | |
|---|---|
| **Status** | Ready v0.3 |
| **Phase** | P3, see [implementation plan §5](../../IMPLEMENTATION_PLAN.md#5-phases) |
| **Depends on** | P2 |
| **Branch** | `phase/p3-screens` |
| **Handover** | [HANDOVER.md](HANDOVER.md) |

This document holds everything needed to implement the phase. Working on it shouldn't require reading the full specification or plan.

## 1. Goal

The whole app, usable from the import to the review. The user opens the built file, imports a question file, answers a test and sees the score with the failed questions, with the mouse or with the keyboard alone. The rules already exist in `src/core`: this phase draws them.

## 2. Requirements covered

The text of each requirement is quoted from [SPECIFICATION.md](../../SPECIFICATION.md) (version v0.6), so this document stands on its own.

| ID | Requirement (quoted) | What this phase does for it |
|---|---|---|
| QB-1 | On the main screen, the user imports a question file by choosing a JSON file from their computer. | A button opens the browser's file dialog. |
| QB-3 | The app refuses a file whose `version` it doesn't support, and the message says which version the file has and which the app supports. Version 1 is the only supported one. | The message. The core gives the version found. |
| QB-4 | The app refuses a file that the browser can't read, that isn't valid JSON, or that breaks a rule marked "checked" in Appendix A. The message says what is wrong with the first problem found, and names the question's ID when the problem is in a question. | The messages of §4.3.3. The core finds the problem. |
| QB-5 | A refused file changes nothing: the question bank and the test length stay as they were. | The screen keeps showing them, next to the message. |
| QB-6 | Importing a course's file again replaces that course's questions. No question is ever in the bank twice. | Choosing the same file again imports it again. |
| QB-7 | The question bank holds one course at a time: importing another course's file replaces the current one. | The same button, once a course is loaded. |
| QB-8 | After an import, the main screen shows the course's name, its number of questions and the date the file was generated. | Shown on the main screen. |
| QB-9 | The main screen shows the file's copyright notice while its course is loaded. | Shown on the main screen. |
| QB-10 | The question bank lasts until the page is closed or reloaded. The user imports the file again each time they open the app. | The state is only in memory. A test reloads the page. |
| TS-1 | On the main screen, the user sets the test length. | A text field. |
| TS-2 | The app accepts only a test length allowed by rule 4. For any other value it shows the allowed range, and the test can't be started. | The message with the range, and the disabled button. The core decides what is allowed. |
| TS-3 | After an import, the test length is set to its default (rule 4). | The field shows it. |
| TS-4 | The user starts the test from the main screen. The app draws its questions from the question bank (rules 2 and 3). | The button, and Enter in the field. The draw uses `Math.random`. |
| TS-5 | Until a file is imported, the test can't be started, and the main screen says that a question file is needed. | The main screen before an import (§4.3.2). |
| TQ-1 | The app shows the test's questions one at a time: the stem and all its options. | The test screen. |
| TQ-2 | The app moves to the next question only when the user asks it to. Selecting an option never does. | Only a navigation button changes the question. |
| TQ-3 | A single-choice question uses radio buttons, and a multi-select question uses checkboxes. | The browser's own controls. |
| TQ-4 | Every question shows how many options to select, as "Choose N" with N from rule 1. | Shown under the stem. |
| TQ-5 | In a multi-select question, once N options are selected, the others can't be selected until one is cleared. | The other checkboxes are disabled. |
| TQ-6 | The user can change the selection of any question they have reached until they finish the test. | The options stay usable when the user comes back. |
| TQ-7 | The user can go to the next question, or finish the test, only when the current question is answered: exactly N options are selected. | Next and Finish are disabled until then. |
| TQ-9 | The app shows the question's position in the test and the test length, such as 3 of 20. | The test screen's heading. |
| TQ-10 | During the test, nothing shows whether an answer is right: no correct options, no explanations and no running score. | The screen draws only a `TestView`, which has none of it. A test compares the whole text of the screen. |
| TQ-11 | During the test, the app doesn't show a question's module, lesson, ID or source keys, because they can hint at the answer. | The same. The source keys aren't in the page at all. |
| TQ-12 | On the final question, the actions to go to the next and to the final question are replaced by one that finishes the test and leads to the review screen. | Finish test takes the place of Next and Final. |
| TQ-13 | The user can abandon a test. The app asks for confirmation, then returns to the main screen without a score. The question bank and the test length stay. | The button and its dialog. |
| TQ-14 | Closing, reloading or leaving the page during a test, with the browser's Back button too, makes the browser ask for confirmation first, because the test would be lost. | `beforeunload`, only during a test. P1 measured how Edge behaves (§2.2). |
| TQ-15 | During a test, the user can go back to the previous question, one at a time, up to the first. | The Previous button. |
| TQ-16 | When the user returns to a question, earlier or later, it shows the options in the same order and with the selection they left. | Each question is drawn from the state, which keeps both. |
| TQ-17 | Going back, to the previous or to the first question, is possible even when the current question isn't answered. | First and Previous follow the core's view. |
| TQ-18 | Finishing the test asks for confirmation first, because the answers can't be changed afterwards. | The dialog. |
| TQ-19 | During a test, the user can go straight back to the first question. | The First button. |
| TQ-20 | During a test, the user can go straight to the final question, only if they have already reached it in this test. | The Final button. |
| TQ-21 | Going straight to the final question also needs every question before it to be answered, so that a test is never finished with an incomplete answer. | The Final button follows the core's view. |
| TQ-22 | A navigation action that isn't available stays visible but disabled, except where TQ-12 replaces it. On the first question, going to the previous and to the first question aren't available. | The buttons are always there, and disabled when the core says so. |
| RV-1 | When the user finishes the test, the review screen shows the score as a count and a percentage (rules 5 and 6). | The review screen's heading. |
| RV-2 | The review screen lists every failed question, and only those, in the order of the test. | The list, from the core's result. |
| RV-3 | Each failed question shows its stem and all its options, with every correct option marked. | A symbol and a word on each correct option. |
| RV-4 | Each failed question also marks the options the user selected. | A word, and a symbol when the option is wrong. |
| RV-5 | Each failed question shows its explanations: next to each option that has one, or once under the question when the explanation is for the whole question. An option without an explanation shows no empty space or label for it. | Each explanation that exists is drawn at its place, and nothing else. |
| RV-6 | Each failed question shows where it comes from: its module title, its lesson, its ID and the source keys of its correct options, such as "m02-q02, options A, B, D". | Two lines under the question. |
| RV-7 | When no question failed, the review screen says so instead of showing an empty list. | A sentence instead of the list and its heading. |
| RV-8 | From the review screen, the user returns to the main screen for a new test. The question bank and the last test length are still there, so no import is needed. | The New test button. |
| NF-3 | The app stores nothing: no question, answer or score is left in the browser's storage or on disk. | No storage is used, and the browser is told not to keep what is in the forms (§4.3.9). |
| NF-5 | Text from a question file is shown as plain text that wraps: never interpreted as HTML or Markdown, and with its typographic characters and symbols intact. | Every text goes in as a text node (D-9). |
| NF-6 | A stem of 700 characters, an option of 250 and an explanation of 800 are shown in full, without being cut off. | No fixed heights and nothing hidden (§4.3.8). |
| NF-8 | In a window from 800 to 2560 CSS pixels wide, no screen scrolls horizontally, and lines of text are at most 90 characters long. | One column, with texts at most 36em wide. |
| NF-10 | Every action can be done with the keyboard alone, and the focused control is always visible. | Standard controls, a visible outline, and a place for the focus after each change (§4.3.7). |
| NF-11 | Text has a contrast of at least 4.5:1 with its background. Correct and selected options are marked with text or a symbol, not with colour alone. | The colours of §4.3.8, for disabled controls too. Marks are symbols and words. |
| NF-12 | The app's own text is in English. | Every text is in `src/ui/text.ts`. |

The phase also keeps what P1 put in place, and its tests still pass: one file that opens from disk (NF-1, NF-13), no request (NF-2), no real content in the repository (NF-4), and Edge (NF-7).

### 2.1 Quoted from the specification and the plan

#### Terms (specification §4.1)

| Term | Meaning |
|---|---|
| **Question bank** | The questions the app has loaded now, from the last successful import. |
| **Correct set** | All the correct options of a question. |
| **N** | The number of options in a question's correct set, and so how many the user must select. |
| **Single-choice, multi-select** | A question whose N is 1, or 2 or more. |
| **Source key** | The letter an option has in the source course (`A`, `B`, …). |
| **Final question** | The last question in the test's order. |
| **Answered** | A question is answered while exactly N of its options are selected. |
| **Failed question** | A question whose answer is not exactly its correct set. |

#### Rules (specification §4.3)

The core applies them all. The screens need to know these:

- **Rule 3, order:** The options of each question are put in random order once, when the test starts, and keep that order until its review ends.
- **Rule 4, test length:** A whole number from 1 to the number of questions in the bank. After an import it is set to 65, or to the size of the bank if that is smaller.
- **Rule 7, states:** The app is in one of three states, each with its own screen: setup, test in progress, review. Setup → test when the user starts a test. Test → review when the user finishes the test, which they can do only from its final question. A finished test can't be reopened. Test → setup when the user abandons the test. Review → setup when the user asks for a new test.

#### The screens (specification §6)

"Choose N" is fixed wording; all other text here is a suggestion.

Main screen, after an import:

```
┌──────────────────────────────────────────────────────┐
│ Exam practice simulator                              │
│                                                      │
│ Lighthouse Keeping Basics                            │
│ 5 questions · generated 2026-12-01                   │
│ [ Import another file ]                              │
│                                                      │
│ Number of questions  [ 4 ]  (1 to 5)                 │
│ [ Start test ]                                       │
│                                                      │
│ Invented content for tests and documentation.        │
└──────────────────────────────────────────────────────┘
```

Test screen, on a question before the final one, which the user has already reached:

```
┌──────────────────────────────────────────────────────┐
│ Question 2 of 4                     [ Abandon test ] │
│                                                      │
│ When does the keeper light the lamp?                 │
│ Choose 1                                             │
│                                                      │
│ ( ) At midnight                                      │
│ (•) At sunset                                        │
│ ( ) Only when a ship calls                           │
│ ( ) At noon                                          │
│                                                      │
│ [ First ] [ Previous ]            [ Next ] [ Final ] │
└──────────────────────────────────────────────────────┘
```

Test screen, on the final question, which is multi-select:

```
┌──────────────────────────────────────────────────────┐
│ Question 4 of 4                     [ Abandon test ] │
│                                                      │
│ Which tasks keep the lamp bright? (Select TWO.)      │
│ Choose 2                                             │
│                                                      │
│ [ ] Painting the door                                │
│ [x] Trimming the wick                                │
│ [ ] Sweeping the stairs                              │
│ [x] Cleaning the lens                                │
│ [ ] Winding the clock                                │
│                                                      │
│ [ First ] [ Previous ]               [ Finish test ] │
└──────────────────────────────────────────────────────┘
```

Review screen:

```
┌──────────────────────────────────────────────────────┐
│ 3 of 4 correct (75%)                    [ New test ] │
│                                                      │
│ Failed questions (1)                                 │
│                                                      │
│ 1. Which entries belong in the fog log?              │
│    ✓ How often the horn sounded     Correct          │
│    ✗ What the keeper had for lunch  Your answer      │
│    ✓ When the fog came in           Correct, yours   │
│      The number of stairs                            │
│    ✓ When the fog lifted            Correct, yours   │
│      The colour of the door                          │
│    Explanation: …                                    │
│    Module 2: The Fog Horn · Assessment               │
│    m02-q02, options A, B, D                          │
└──────────────────────────────────────────────────────┘
```

#### The example (specification §4.4)

`tests/fixtures/lighthouse.json` is its file, with 5 questions. Tests, documents and screenshots use only this data, never a real question file.

> After the import, the test length is 5: the bank is smaller than 65 (rule 4). The user changes it to 4 and starts. The draw is m02-q02, m01-q01, m02-q03, m01-q02, in that order. The user first selects A in question 2. From question 4, where they have already selected C and A, they go to the first question, then to the next one, question 2, and select B instead. They have reached the final question before, so they go straight to it: question 4 still has C and A selected. Then they finish the test. Only the selections at that moment count:

| Question | N | Answer | Correct set | Result |
|---|---|---|---|---|
| 1. m02-q02 | 3 | A, B, C | A, B, D | Failed: two of three is no partial credit |
| 2. m01-q01 | 1 | B | B | Correct: the first selection, A, doesn't count |
| 3. m02-q03 | 1 | A | A | Correct |
| 4. m01-q02 | 2 | C, A | A, C | Correct: the order of selection doesn't matter |

> The score is 3 of 4, which is 75%. The review lists one failed question, m02-q02.

#### What the question file can hold (specification, Appendix A)

- **Explanations** come in one of two forms. *Per option:* the question's `explanation` is null and its options have their own, though some may be null. *Whole question:* the question's `explanation` is a string and every option's is null. The import doesn't check this, so a question can have both forms, or neither.
- **Text** is plain, with no Markdown, HTML or line breaks. It can have typographic characters (’ — –) and symbols such as `$`.
- **`generated`** is a date, `YYYY-MM-DD`, but the import only checks that it isn't empty.
- No text has a maximum length.

#### Plan decisions

- **D-3:** The page carries a Content Security Policy that allows only its own script and styles, by hash, and nothing else: no connection, image, font, frame or form.
- **D-4:** No UI framework, and no dependency at run time.
- **D-6:** The app's state is one immutable value, changed only by the core's functions. The screens draw it and send actions. They hold no rules.
- **D-7:** Randomness is a parameter of the core's functions: `Math.random` in the app, a fixed sequence in tests.
- **D-9:** Text from a question file reaches the page only as text nodes. Nothing uses `innerHTML` or similar.
- **D-10:** Confirmations (TQ-13, TQ-18) use the browser's `<dialog>` element. Leaving the page (TQ-14) uses the `beforeunload` event, whose text the browser sets.
- **D-11:** Every text the app shows is in one file, `src/ui/text.ts`.
- **D-12:** There is one light theme.
- **Plan §2.3:** When only the current question's selection changed, the screen updates its controls in place, so the keyboard focus stays where it was.
- **Plan §4:** App tests run on the built file, opened from `file://` in the installed Edge, never on Vite's server. The app has no test hooks: tests recognise a question by its stem, and look up its answer in the fixture.

### 2.2 From earlier phases

- **Pending wiring:** none. Plan §5.4 has no item. Connecting the core to the screens is this phase's own scope.

**Leaving the page** (P1's measurement for TQ-14, in Edge 158, the same with and without a window):

| | Page not touched | After a click or a key |
|---|---|---|
| Close the tab | Doesn't ask | Asks |
| Reload | Doesn't ask | Asks |
| Back, to an earlier page | Doesn't ask | Asks |

Starting a test takes a click or a key, so during a test Edge always asks. For the tests:

- The confirmation arrives as `page.on('dialog')` with the type `beforeunload`. `dismiss()` stays on the page, and `accept()` leaves it.
- To close a tab with the question, use `page.close({ runBeforeUnload: true })`. A plain `page.close()` doesn't ask.
- After `dismiss()`, `page.reload()` and `page.goBack()` never finish: give them a short timeout and catch its error.

**From the core** (P2):

- **An action that isn't available returns the same state object** (P2-D6). A file that finishes loading after the user started a test doesn't touch it.
- **`finish` and `abandon` mean that the user has confirmed.** The screen asks first.
- **The state keeps the test length as typed** (P2-D5), so it can be a value that isn't allowed. `parseTestLength` says whether it is.
- **A refused file's problem** is data: a rule, a field and a place (P2-D1). A question without a usable ID has only its position (P2-D3).
- **An explanation that is empty or has only spaces is already null** (P2-D4).
- **`TestView` is all that the test screen may show** (P2-D7). It has the source keys, only to name an option in an action.
- **A file the browser can't read** was left to this phase: the core has no problem for it yet (§4.2.1).
- **An invisible mark (BOM)** at the start of a UTF-8 file makes `JSON.parse` fail. `file.text()` removes it. P2 tried this in Node.js only, so an app test tries it in Edge.
- **The example's draw:** with a length of 4, the first four random numbers 0.5, 0.375, 0.8334 and 0.25 give m02-q02, m01-q01, m02-q03, m01-q02. The next 15 decide the order of the options, and can be any.
- **Playwright can load `tests/fixtures/question-files.ts`.** P2 tried it with a temporary app test.

**Pitfalls:**

- **The policy refuses `style` attributes in HTML,** images and fonts (P1). Styles go in `styles.css`, and symbols are characters.
- **The build fails** if the script contains `</script` or `<!--`, or the styles contain `</style` (P1-D1).
- **`npx playwright test` doesn't build.** With it, a deliberate bug in `src` is never in the tested file. The command for deliberate bugs is `npm run build && npx playwright test --reporter=junit`, with the environment variable `PLAYWRIGHT_JUNIT_OUTPUT_FILE=test-results/junit.xml`. CLAUDE.md's Environment says how to run the kit's script.
- **State that the code under test makes is built inside the test** (P2, KF-20). Otherwise a bug stops the whole file, and no test catches it.

## 3. Scope

### In scope

- The main, test and review screens, with their styles and texts.
- Choosing and reading the file, and the message for each problem.
- The confirmations, and the warning when leaving the page during a test.
- Keyboard use, focus, contrast, long texts, and windows from 800 to 2560 pixels wide.
- One small addition to the core: a file that the browser can't read.
- The app tests, with helpers that P4 can use too.

### Out of scope

- Any other change to the rules. If a screen needs one, the core's tests come first.
- The speed of NF-9: P4 measures it.
- The version in the page, the instructions for the user, the acceptance record and the release: P4.
- Dragging a file onto the page, a dark theme, and everything in the specification's "Future ideas", such as a time limit or a list of questions to jump to.

## 4. Design

### 4.1 Packages and files owned

P3 creates:

```
src/ui/app.ts               the current state, the screen it needs, the focus, and the warning when leaving
src/ui/elements.ts          creates elements and buttons, with text nodes only
src/ui/main-screen.ts       the setup state: import, test length, start
src/ui/test-screen.ts       one question, and the navigation
src/ui/review-screen.ts     the score and the failed questions
src/ui/confirm.ts           the confirmation dialog
tests/ui/text.test.ts       Vitest: the texts that are built from data
tests/app/app-test.ts       Playwright's `test` with the app open, its helpers, and the checks every test makes
tests/app/main-screen.spec.ts
tests/app/test-screen.spec.ts
tests/app/review-screen.spec.ts
tests/app/whole-app.spec.ts   the example, the keyboard, and what is left behind
tests/app/layout.spec.ts      widths, long texts, contrast
```

Shared files it changes:

- `src/main.ts`: only finds the page's element and calls `startApp` with `Math.random`.
- `src/ui/text.ts`, `src/ui/styles.css`: every text and style of the screens. `nothingYet` goes away.
- `src/core/question-file.ts`, `src/core/app-state.ts` and `tests/core/app-state.test.ts`: the addition of §4.2.1.
- `tests/fixtures/question-files.ts`: the files of §4.2.4.
- `tests/app/foundation.spec.ts`: only if the new page needs it. Its checks stay.
- `vitest.config.ts`: also runs `tests/ui`.
- `CLAUDE.md` (Code structure, and Conventions if one changes) and `README.md` (the status).

`src/ui` imports from `src/core`, never the other way. Each screen imports only from `elements.ts`, `text.ts`, `confirm.ts` and the core.

### 4.2 Interfaces and data

#### 4.2.1 The core: what is used, and the addition

The screens use these, as P2 left them:

```ts
// src/core/app-state.ts
export type AppState =
  | { readonly screen: 'setup'; readonly loaded: Loaded | null; readonly problem: ImportProblem | null }
  | { readonly screen: 'test'; readonly loaded: Loaded; readonly session: TestSession }
  | { readonly screen: 'review'; readonly loaded: Loaded; readonly result: TestResult };
export interface Loaded { readonly bank: QuestionBank; readonly lengthEntry: string }
export const initialState: AppState;
export function updateApp(state: AppState, action: AppAction, random: RandomSource): AppState;

// src/core/test-session.ts
export function viewTest(session: TestSession): TestView;

// src/core/test-length.ts
export function parseTestLength(entry: string, bank: QuestionBank): number | null;

// src/core/question-file.ts
export function correctKeys(question: Question): readonly string[];
export const SUPPORTED_VERSION = 1;
```

| Action | Sent by |
|---|---|
| `{ type: 'import', text }` | Choosing a file |
| `{ type: 'set-length', entry }` | Typing in the length field |
| `{ type: 'start' }` | Start test, or Enter in the length field |
| `{ type: 'select', key }`, `{ type: 'clear', key }` | An option |
| `{ type: 'first' }`, `'previous'`, `'next'`, `'final'` | The navigation buttons |
| `{ type: 'finish' }`, `{ type: 'abandon' }` | The confirmed dialogs |
| `{ type: 'new-test' }` | New test |

The types of the views, the result and the problems are in those files, with comments.

**The addition** (P3-D2, for QB-4):

- `ImportProblem` gets `{ readonly kind: 'unreadable' }`: the browser couldn't read the file.
- The `import` action's `text` becomes `string | null`, with null for such a file. In setup, `updateApp` then sets that problem, and keeps the bank and the length entry. In the other states it changes nothing, like any import.

#### 4.2.2 The screens

```ts
// src/ui/app.ts

export type Send = (action: AppAction) => void;

/** One of the three screens. */
export interface Screen<State extends AppState> {
  readonly element: HTMLElement;
  /**
   * Shows the state, changing only what is different. Returns the element that takes the focus when what the user
   * reads is new, or null when the focus stays where it is.
   */
  update(state: State): HTMLElement | null;
}

/** Starts the app inside `root`. */
export function startApp(root: HTMLElement, random: RandomSource): void;
```

```ts
// src/ui/main-screen.ts, test-screen.ts, review-screen.ts

export function createMainScreen(send: Send): Screen</* the setup state */>;
export function createTestScreen(send: Send): Screen</* the test state */>;
export function createReviewScreen(send: Send): Screen</* the review state */>;
```

`Send` and `Screen` can move to a file of their own if that avoids a circular import.

#### 4.2.3 Shared pieces

```ts
// src/ui/elements.ts

/** A new element with this class and these children. A string becomes a text node, never HTML (D-9). */
export function element<Tag extends keyof HTMLElementTagNameMap>(
  tag: Tag, className: string, ...children: (Node | string)[]
): HTMLElementTagNameMap[Tag];

/** A button that only does this: it never submits a form. */
export function button(label: string, onClick: () => void): HTMLButtonElement;
```

```ts
// src/ui/confirm.ts

/** Asks in a dialog, and calls `onConfirm` only if the user confirms. */
export function askToConfirm(
  words: { title: string; detail: string; confirm: string; cancel: string }, onConfirm: () => void,
): void;
```

```ts
// src/ui/text.ts, next to the fixed texts

/** Why a file was refused, as one or two sentences. */
export function problemText(problem: ImportProblem): string;
```

#### 4.2.4 Test data and helpers

```ts
// tests/fixtures/question-files.ts

/**
 * The example, with every stem of 700 characters, every option of 250 and every explanation of 800 (NF-6).
 * 'words' repeats the example's own sentences. 'unbroken' has no spaces, in any text of the file.
 */
export function longTextsFile(kind: 'words' | 'unbroken'): QuestionFile;

/** The example, with HTML, Markdown, entities, typographic characters and symbols in every text of the file. */
export function markupFile(): QuestionFile;
```

Each long text starts with a number that makes it different from the others in its question, and ends with a mark that shows that it is complete.

`tests/app/app-test.ts` exports a `test` that opens the app from disk, and that fails at the end if the page wrote to the console, threw an error, broke its policy, or requested anything but the file. It has helpers to import a file through the browser's file dialog, start a test of some length, find the current question in the fixture by its stem, select options by their text, and answer a question rightly or wrongly. The tests of `foundation.spec.ts` that break the policy on purpose keep using Playwright's own `test`.

### 4.3 Behaviour

Texts in quotation marks are suggestions, except "Choose N". The final wording is in `src/ui/text.ts`, and changing it needs no new version of this document.

#### 4.3.1 From the state to the screen

- `startApp` keeps the current state, which is `initialState` at first, and shows it.
- `send` gives the action to `updateApp` and shows the result, even when it is the same object. So a control can never stay different from the state.
- When `state.screen` changes, the old screen is removed and a new one is made. Otherwise the same screen is updated in place.
- When `update` returns an element, the window scrolls to the top and that element gets the focus. Not when the page opens: there the focus stays where the browser puts it.

#### 4.3.2 Main screen

**Before an import:** the app's name, "To start, import a question file.", and the button "Import a question file". The length field and Start test aren't there yet (P3-D3).

**With a course loaded,** from top to bottom, as in §2.1:

1. The app's name, as the screen's main heading.
2. The course's name, then "5 questions · generated 2026-12-01", with "1 question" for one. The date is shown as it is in the file.
3. "Import another file", and the message if the last file was refused.
4. "Number of questions", the field, and "(1 to 5)".
5. "Start test".
6. The notice.

**Importing:**

- The button opens the browser's file dialog, for `.json` files, through a hidden `<input type="file">`.
- The file is read with `file.text()`, as UTF-8. If that fails, the action's text is null.
- The input is emptied after each choice, so that choosing the same file again counts as a new choice. Closing the dialog without a file changes nothing.
- The focus stays on the button. The message has `role="alert"`, and is a new element for each refused file, so that it is announced again even if it says the same.
- The message stays until a file is accepted or a test starts: that is how the core keeps it.

**The test length:**

- The field is a text field with a numeric keyboard hint, not `type="number"` (P3-D6). Each change is sent as typed, and the field is written only when it differs from the state, so the cursor doesn't jump.
- When `parseTestLength` gives null, "(1 to 5)" becomes "Enter a whole number from 1 to 5.", the field is marked as invalid for assistive technology, and Start test is disabled.
- The field and the button are in a `<form>`, so Enter in the field starts the test. The browser doesn't do it while the button is disabled.

#### 4.3.3 Why a file was refused

The message starts with "This file can't be used." Then comes the problem. If a course is loaded, it ends with "Lighthouse Keeping Basics is still loaded."

| Problem | Text |
|---|---|
| `unreadable` | "The browser couldn't read it." |
| `not-json` | "It isn't valid JSON." |
| `unsupported-version` | "It has version 2, and this app supports only version 1." |
| `broken-rule` | The place, then what is wrong, from the two tables below |

| Place | Text |
|---|---|
| The file | None, or "The file" where the sentence needs a subject |
| A question | "Question m01-q02", or "Question 7" by its position when it has no usable ID |
| An option | "Question m01-q02, option B", or "option 2" by its position when it has no usable key |

| Rule | Text, with an example of a field |
|---|---|
| `object` | "isn't a JSON object." |
| `array` | "“options” must be a list." |
| `text` | "“lesson” must be a text that isn't empty." |
| `text-or-null` | "“explanation” must be there, as a text or null." |
| `integer` | "“version” must be a whole number." |
| `positive-integer` | "“module” must be a whole number, 1 or more." |
| `boolean` | "“correct” must be true or false." |
| `unique` | "an earlier question has the same ID." or "an earlier option has the same key." |
| `enough-questions` | "The file has no questions." |
| `enough-options` | "it needs at least 2 options." |
| `has-correct` | "none of its options is correct." |

For example: "This file can't be used. Question m01-q02: “lesson” must be a text that isn't empty."

The texts are a record with one entry for each rule, so the type check fails if one is missing.

#### 4.3.4 Test screen

It draws `viewTest(state.session)`, and nothing else from the state.

- **Heading:** "Question 2 of 4", with "Abandon test" at the other side.
- **The question** is a `<fieldset>`, with the stem as a heading in its `<legend>`, then "Choose N", then the options. Each option is a `<label>` around its control and its text, so a click anywhere on it counts.
- **The controls** are radio buttons when `choose` is 1, and checkboxes otherwise. A control is disabled when the view says that the option isn't enabled. The source key stays in the script: no attribute has it (P3-D11).
- **Navigation:** First and Previous on the left. On the right, Next and Final, or only Finish test on the final question. Each is disabled when `available` says so.
- **When the position changes,** the question and the navigation are drawn again. Otherwise only `checked` and `disabled` change, so the focus stays on the option.
- **The options are in a `<form>`** (P3-D5) that never submits. Its handler stops a submission, and does nothing else (Q3). The HTML standard says that Enter on an option submits such a form. Edge 158 does it only if the form has a submit button, and this one has none (Q5).

#### 4.3.5 Confirmations and leaving the page

| Dialog | Text | Buttons |
|---|---|---|
| Finish | "Finish the test?" "You can't change your answers afterwards." | "Keep answering", "Finish test" |
| Abandon | "Abandon the test?" "Your answers will be lost, and there will be no score." | "Keep answering", "Abandon test" |

- The dialog opens with `showModal()`, with the focus on "Keep answering", so pressing Enter twice never ends a test (P3-D10).
- "Keep answering" and Esc close it. The browser then gives the focus back to the button that opened it.
- Confirming closes the dialog and removes it, and only then sends the action. So closing it can't move the focus after the new screen has set it.
- The `beforeunload` handler is added when a test starts, and removed when it ends. So closing the main or the review screen never asks.

#### 4.3.6 Review screen

- **Heading:** "3 of 4 correct (75%)", with "New test" at the other side. New test doesn't ask for confirmation.
- **No failed question:** "No failed questions: every answer is correct." There is no list and no other heading.
- **Otherwise:** "Failed questions (1)", and a numbered list. The number is the question's place in this list (Q2).

Each failed question has its stem, then its options in the order of the test:

| Option | Symbol | Words |
|---|---|---|
| Correct, and selected | ✓ | "Correct, your answer" |
| Correct, not selected | ✓ | "Correct" |
| Wrong, and selected | ✗ | "Your answer" |
| Wrong, not selected | | |

- The symbols are hidden from assistive technology, because the words say the same.
- An option's explanation goes under its text. The question's goes once, after the options, starting with "Explanation:". Each is drawn if it exists, so a question with both forms shows both, and one with neither shows nothing.
- The source is two lines: "Module 2: The Fog Horn · Assessment", and "m02-q02, options A, B, D". With one correct option it says "option B". The keys come from `correctKeys`, in the order of the file.

#### 4.3.7 Keyboard and focus

Every control is a standard one, so the browser's own keys work: Tab, Shift+Tab, Enter, Space, the arrows in a radio group, and Esc in a dialog. There are no other shortcuts (Q3).

| After | The focus goes to |
|---|---|
| Opening the page | Where the browser puts it. The first Tab reaches the import button. |
| Starting a test, or going to another question | The stem. The next Tab reaches the options. |
| Finishing a test | The score |
| Abandoning a test, or asking for a new one | The app's name |
| Importing a file | It stays on the import button |
| Selecting or clearing an option | It stays on the option |
| Cancelling a dialog | The button that opened it |

- **Why it moves:** a button that disappears or becomes disabled loses the focus, and the next Tab would then start from the top of the page. On a question that isn't answered yet, Next is disabled.
- The stem and the headings take the focus with `tabindex="-1"`, so Tab never stops at them.
- The focused element has an outline of at least 2 pixels, through `:focus-visible`. Headings have it too, so someone using the keyboard always sees where they are.

#### 4.3.8 Layout and colours

- **One centred column,** the same at every width. There is no other layout for wide windows.
- **Every text is at most 36em wide,** in its own font size (P3-D7). Calculated on 2026-12-07 with the widths of Segoe UI's characters, breaking lines between words:

  | Width | Longest line, real file | Lines over 90 characters |
  |---|---|---|
  | 45em, P1's column | 108 characters | 1,680 of 3,788 |
  | 38em | 93 | 7 of 4,281 |
  | 36em | 88 | 0 of 4,469 |

  The calculation ignores kerning, so T1 measures it in Edge.
- **Long words break** (`overflow-wrap: anywhere`), so a text without spaces doesn't make the page scroll sideways. Grid and flex items that hold text need `min-width: 0`.
- **Nothing cuts a text:** no fixed height, no `overflow: hidden` and no ellipsis around texts. A long question scrolls vertically.

Suggested colours, with their contrast:

| Use | Colours | Contrast |
|---|---|---|
| Text | `#1b1f24` on `#ffffff` | 16.6 |
| Secondary text, such as the notice and the source | `#57606a` on `#ffffff` | 6.4 |
| Text of a disabled option | `#646c75` on `#ffffff` | 5.3 |
| Text of a disabled button | `#5f6771` on `#eff1f3` | 5.1 |
| Main button, and the focus outline | `#ffffff` on `#0b5cad`, `#0b5cad` on `#ffffff` | 6.7 |
| Refused file, length not allowed, wrong answer | `#b3261e` on `#ffffff` | 6.5 |
| Correct option | `#176f2c` on `#ffffff` | 6.3 |

Disabled controls keep 4.5:1 too, because NF-11 makes no exception for them (P3-D8). Edge's own style for a disabled button has less, so the style sheet sets it. Opacity isn't used for this.

#### 4.3.9 What is left behind

- **The app uses no storage** and writes no file (plan §3).
- **The page's title and address never change** (P3-D4). Edge's history keeps both on disk, so they can't hold a question or a score.
- **Every control is in a form with `autocomplete="off"`** (P3-D5): the length field, the options, and the hidden file control. Edge saves the state of open tabs to disk, to restore them after a restart, and that state can include what is selected in a page's controls. T1 measures whether this happens here, and whether the attribute prevents it (Q4).

#### 4.3.10 What T1 measures

With throwaway pages and scripts outside the repository, in the installed Edge, from `file://`. The results go into the handover.

| What | Assumed until then |
|---|---|
| In a profile folder of its own: whether Edge writes the selected radio buttons and checkboxes, and the text of a field, to its files. The controls are made by a script. With and without `autocomplete="off"` on the form, and with and without a window. | Without the attribute they can be written. With it, they aren't. |
| Which of `localStorage`, `sessionStorage`, `document.cookie`, `indexedDB.databases()`, `caches.keys()` and `navigator.serviceWorker.getRegistrations()` can be asked on a `file://` page, for the test of NF-3. | All, or they throw because they can't be used there |
| The longest line at 36em in Edge, with the example's texts and with the real file's. For the real file, only numbers are printed. | At most 90 characters |
| Whether replacing `Math.random` with Playwright's `addInitScript` reaches the app's script, under its policy. | Yes |

If Edge writes the selections even with the attribute, NF-3 can't be met this way: stop and ask the user.

### 4.4 Dependencies

No new package. The app tests use `@playwright/test` and `@axe-core/playwright`, already installed. From P2, the interfaces of §4.2.1. From P1, the build, `tests/app/open-app.ts` and the policy. No fakes: everything this phase needs is merged.

### 4.5 Decisions made in this phase

| ID | Decision | Reason |
|---|---|---|
| P3-D1 | After a new question or a new screen, the focus goes to the stem or to the screen's main heading, and the window to its top. | The button that was used is gone or disabled. Reading starts at the top, and one Tab then reaches the first option, without passing by Abandon test. |
| P3-D2 | A file that the browser can't read is a problem in the core's state, like a refused one. | D-6: there is one state. A message kept by the screen would need its own rules for when it goes away. |
| P3-D3 | Before the first import, the length field and Start test aren't on the screen. | There is no range to show yet, and only one thing to do. |
| P3-D4 | The page's title and address never change. | The browser's history keeps them on disk (NF-3). |
| P3-D5 | Every control is in a form with `autocomplete="off"`: the length field, the options and the hidden file control. | So that the browser doesn't keep what was typed or selected (NF-3). It keeps the state of a control outside a form too. |
| P3-D6 | The length is a text field, not `type="number"`. | For an entry that isn't a number, such a field gives an empty text, and the state must keep it as typed (P2-D5). |
| P3-D7 | Texts are at most 36em wide, instead of a width in `ch`. | `ch` is the width of "0", which is wider than most letters: 90ch would hold more than 90 characters. The numbers are in §4.3.8. |
| P3-D8 | Disabled controls meet 4.5:1 too, and a test of our own measures it. | NF-11 has no exception, and axe skips disabled controls. |
| P3-D9 | App tests can replace the browser's `Math.random` and `File.prototype.text` before the app starts. | The example's draw is then exact, and a file can fail to be read. The app itself has no test hook. |
| P3-D10 | A confirmation opens with the focus on the choice that changes nothing. | A second Enter by mistake can't end a test. |
| P3-D11 | During a test, the source keys aren't in the page, not even in an attribute. | TQ-11. The script remembers which control belongs to which key. |
| P3-D12 | Tests take the app's texts from `src/ui/text.ts`. Only "Choose N" is written in the tests. | The wording can change without breaking a test, except the one that the specification fixes. |

## 5. Security and privacy

From plan §3:

- **A question file is untrusted.** Its text goes in only as text nodes: never `innerHTML`, `outerHTML`, `insertAdjacentHTML` or `document.write`, and never into an attribute, a class or an ID. This includes the ID and the key in a message. The policy is the second barrier.
- **Nothing is stored or logged:** §4.3.9. No `console` call in `src`.
- **No network.** Every app test fails on a request or a policy violation.
- **Files.** The app reads only the file the user chooses, and asks for no permission.
- **No real question content in the repository.** Tests and screenshots use the example or files made from it. Playwright's traces stay in `test-results/`, which is git-ignored. The measurement with the real file in T1 prints only numbers, and its script stays outside the repository.
- **No new dependency.**

## 6. Testing

### 6.1 Automated tests

App tests ("UI") run on the built file, from `file://`, in the installed Edge. "Every screen" means: the main screen before an import, with a course, with a refused file and with a length that isn't allowed; a single-choice question, and a multi-select one with N selected; both dialogs; and the review with and without failed questions.

| Test | Type | Covers |
|---|---|---|
| An import whose text is null sets `unreadable` and keeps the bank and the length entry. It changes nothing in a test or in review. | unit | QB-4, QB-5, P3-D2 |
| Each kind of problem and each rule has its own text. It has both versions, the field's name, the question's ID or position, and the option's key or position, when the problem has them. | unit | QB-3, QB-4 |
| The texts with a number are right for 1 and for more: questions, and the options of the source. | unit | QB-8, RV-6 |
| Before an import, the main screen says that a file is needed, and has no way to start. | UI | TS-5 |
| Importing the example shows its name, 5 questions, its date, its notice and the length 5. A generated file of 250 questions shows 65. A file that starts with a BOM is accepted. | UI | QB-1, QB-8, QB-9, TS-1, TS-3 |
| A file that isn't JSON, one of version 2, one with a problem in a question, and one that can't be read: each shows its message, and the course and a changed length stay. A good file then removes the message. | UI | QB-3, QB-4, QB-5 |
| Choosing the same file again, after changing the length, brings back the default. Another course's file replaces the name, the number and the notice. | UI | QB-6, QB-7, TS-3 |
| Reloading the main screen leaves no course, and doesn't ask. | UI | QB-10, TQ-14 |
| The entries 0, 6, "four" and an empty one show the range, and the test can't be started with the button or with Enter. 1 and 5 can. | UI | TS-2, TS-4 |
| On the test screen, the whole visible text is exactly the position, the stem, "Choose N", the options and the buttons. No attribute in the page has the question's ID, module, lesson, explanations or keys. | UI | TQ-1, TQ-4, TQ-9 to TQ-11 |
| A question with N of 1 has radio buttons, and the others have checkboxes. Selecting doesn't change the question. | UI | TQ-2, TQ-3 |
| In a multi-select question, with N selected the others are disabled, and clearing one enables them. | UI | TQ-5 |
| For each state of the navigation in a test of 4: which of the buttons are there, and which are disabled. On the first question; unanswered and answered; after going back with an incomplete question; on the final one. In a test of length 1, Finish is the only one that can become available. | UI | TQ-7, TQ-12, TQ-15, TQ-17, TQ-19 to TQ-22 |
| Going away from a question and back, with each of the four buttons, shows the same order and the same selection, and it can be changed. | UI | TQ-6, TQ-16 |
| Finish and Abandon ask first. Cancelling, with the button and with Esc, leaves the question as it was. Abandoning leads to the main screen, with the course and the length. | UI | TQ-13, TQ-18 |
| During a test, closing, reloading and going back make the browser ask, and staying keeps the test. In review, none of them asks. | UI | TQ-14 |
| The example, from the import to the review, with its draw: every step of §2.1, question 4 still with C and A, "3 of 4 correct (75%)", and only m02-q02 in the list. The text of that question is exact, with its marks, its explanation and its source. | UI | RV-1 to RV-6, TS-4 |
| The review of m01-q01 and m02-q01, failed on purpose: an explanation under each option that has one, nothing for m02-q01's D, and "option B" in the source of m01-q01. A question with both forms of explanation shows both, and one with neither shows no label. | UI | RV-3 to RV-6 |
| With every answer right, the review says so, and has no list. | UI | RV-7 |
| New test leads to the main screen with the course and the length, and another test starts without an import. | UI | RV-8 |
| A whole test with the keyboard alone, from the import to the next test, with both dialogs. After each step of §4.3.7 the focus is where the table says. Each focused element has an outline and is inside the window. | UI | NF-10 |
| The file of `markupFile` shows every text exactly as it is in the file: on the main screen, in a question, in the review, and as the ID in a message. The page has no element that came from a text. | UI | NF-5 |
| In windows 800 and 2560 pixels wide, with each long file, every screen: the page isn't wider than the window, every text is complete and inside the window, and nothing hides a part of it. With `words`, no line has more than 90 characters. | UI | NF-6, NF-8 |
| On every screen, axe finds no problem, and every visible text has 4.5:1 with its background, by its computed colours, disabled controls included. | UI | NF-11 |
| After a whole test, every storage that T1 found usable is empty, and the title, the address and the length of the history haven't changed. The built script doesn't contain the names of the browser's storage functions. | UI | NF-3 |
| If T1 shows that it can be measured without a window: after a test in a profile folder of its own, no file in it has a text of the example or a selection. Otherwise this is manual check 2. | UI | NF-3 |

NF-12 follows from the tests of exact text: what a screen shows is only the file's text and `text.ts`, which is in English.

**Deliberate bugs.** Each task that adds tests gets its own, with the `deliberate-bugs` skill, and every one must be caught. At least these:

| Part | Bugs |
|---|---|
| Messages | The position instead of the ID; the app's version and the file's swapped |
| Main screen | Not emptying the file input; a refused file that hides the course; a start that ignores the length; Start test before an import |
| Test screen | The options in the file's order; the key in an attribute; a checkbox not disabled at N; each button that ignores `available`; Next and Final left on the final question |
| Dialogs and leaving | Finishing without asking; Esc that confirms; `beforeunload` never added, or never removed |
| Review | A mark missing for each row of §4.3.6's table; an empty explanation label; the keys in the order shown; the list with every question |
| Focus and layout | The focus not moved after Next; no outline; a column of 45em; no breaking of long words; the browser's own colour for a disabled button |
| Privacy | `innerHTML` for a stem; a score in the title; a value in `sessionStorage` |

### 6.2 Manual checks

On the user's PC, with Windows 11 and Edge 158:

1. **By Claude,** before asking the user: look at screenshots of every screen at 800 and 2560 pixels, with the example and with long texts. They stay in `test-results/`.
2. **By Claude,** if it can't be an automated test: the check of the profile folder, with a window (NF-3).
3. **By the user, before the pull request:** double-click `dist\exam-practice-simulator.html`, and do a short test with the real question file:
   1. Import it. The screen shows "AWS Cloud Practitioner Essentials", 248 questions, 2026-12-04 and its notice, and the length is 65.
   2. Start a test of 10. Answer, with one or two wrong on purpose. Go back and change an answer, then go straight to the final question.
   3. Try to close the tab: Edge asks. Stay.
   4. Answer one question with the keyboard alone.
   5. Finish. The score is right, and the failed questions have their marks, explanations and source.
   6. Ask for a new test: the course and the length 10 are still there.
   7. Say whether the screens are comfortable to read and use. Changes to wording, sizes and colours are still cheap here.

## 7. Tasks

In order. Each task takes one working session or less. T2 to T7 include their tests and their deliberate bugs. Every task ends with the checks and a commit.

| ID | Task |
|---|---|
| T1 | The measurements of §4.3.10, recorded in the handover. No code in the repository. |
| T2 | The core's addition, `text.ts` with the messages of §4.3.3, and their unit tests. |
| T3 | `app.ts`, `elements.ts` and the main screen. `app-test.ts` with the checks that every app test makes. Starting a test shows only its heading until T4. |
| T4 | The test screen: the question, the options, the navigation and the focus. |
| T5 | The dialogs, and the warning when leaving the page. |
| T6 | The review screen, and the whole example. |
| T7 | Across the screens: the keyboard, `markupFile`, the long files at both widths, contrast, and what is left behind. Manual checks 1 and 2. |
| T8 | CLAUDE.md's Code structure, the README's status, and the user's manual check with what comes out of it. |

## 8. Done criteria

The checks that must all pass before the phase is merged.

- [ ] All tasks done
- [ ] `npm run check` passes locally, and CI passes on the pull request
- [ ] The example gives its numbers on the screen, from the import to the review: 3 of 4, 75%, and m02-q02 failed
- [ ] The measurements of §4.3.10 are in the handover
- [ ] Every deliberate bug is caught, and the handover lists them with the tests that caught them
- [ ] The manual checks of §6.2 pass on the user's PC, the user's one included
- [ ] CLAUDE.md's Code structure has the new files, and it is within its budget
- [ ] HANDOVER.md is up to date, with every decision and the pending wiring left for later

## 9. Open questions

| # | Question | Draft assumption |
|---|---|---|
| Q4 | Does Edge save the selected options to disk, with the state of its open tabs? T1 measures it, so this needs no answer now. | It can, and `autocomplete="off"` on the forms prevents it. If it doesn't, Claude stops and asks. |

### 9.1 Answered questions

| # | Question | Decision |
|---|---|---|
| Q1 | A file that the browser can't read | The app says so, and nothing else changes, as with a refused file (QB-5). QB-4 says so since specification v0.6. |
| Q2 | The number before each failed question in the review | Its place in the list of failed questions: 1, 2, 3, …. The test can't be reopened, so its positions lead nowhere. |
| Q3 | A quicker way to answer with the keyboard | None: only the browser's own keys, which is what NF-10 asks for. Enter on an option does nothing. |
| Q5 | Enter on an option, found in T4: Edge doesn't submit the form, as §4.3.4 said | Nothing changes for the user. The handler stays, because the HTML standard allows the submission, and its test submits the form directly. |

## 10. Change log

| Version | Date | Changes |
|---|---|---|
| 0.1 | 2026-12-07 | First draft |
| 0.2 | 2026-12-07 | First review: Q1 to Q3 answered as drafted. It quotes specification v0.6, whose QB-4 now has Q1. Q4 stays open for T1 to measure. Ready to implement. |
| 0.3 | 2026-12-07 | Found while building: Edge doesn't submit a form with Enter on an option (§4.3.4, Q5), and the file control needs a form with `autocomplete="off"` too (§4.3.9, P3-D5). No requirement changes. |
