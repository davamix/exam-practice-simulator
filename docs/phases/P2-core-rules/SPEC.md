# P2 — Core rules: Specification

| | |
|---|---|
| **Status** | Ready v0.2 |
| **Phase** | P2, see [implementation plan §5](../../IMPLEMENTATION_PLAN.md#5-phases) |
| **Depends on** | P1 |
| **Branch** | `phase/p2-core-rules` |
| **Handover** | [HANDOVER.md](HANDOVER.md) |

This document holds everything needed to implement the phase. Working on it shouldn't require reading the full specification or plan.

## 1. Goal

Every rule of the app as pure, tested code in `src/core`: checking a question file, drawing a test, selecting and navigating, marking, and moving between the app's three states. The app looks the same as after P1: P3 draws the screens on the interfaces of §4.2.

## 2. Requirements covered

The text of each requirement is quoted from [SPECIFICATION.md](../../SPECIFICATION.md) (version v0.5), so this document stands on its own. This phase covers the rule behind each one, without a screen; P3 adds the messages and the controls.

| ID | Requirement (quoted) | What this phase does for it |
|---|---|---|
| QB-2 | The app accepts every file that follows [Appendix A](../../SPECIFICATION.md#appendix-a-question-file-format), whatever its course. | The import check turns such a file into a question bank. |
| QB-3 | The app refuses a file whose `version` it doesn't support, and the message says which version the file has and which the app supports. Version 1 is the only supported one. | The check refuses it, and gives both versions as data. |
| QB-4 | The app refuses a file that isn't valid JSON, or that breaks a rule marked "checked" in Appendix A. The message says what is wrong with the first problem found, and names the question's ID when the problem is in a question. | The check finds the first problem, and gives the broken rule, the field and the question as data. |
| QB-5 | A refused file changes nothing: the question bank and the test length stay as they were. | The app state keeps both. |
| QB-6 | Importing a course's file again replaces that course's questions. No question is ever in the bank twice. | An import replaces the whole bank, and a file with a repeated ID is refused. |
| QB-7 | The question bank holds one course at a time: importing another course's file replaces the current one. | The same replacement. |
| TS-2 | The app accepts only a test length allowed by rule 4. For any other value it shows the allowed range, and the test can't be started. | Says whether what the user typed is allowed, and refuses to start otherwise. |
| TS-3 | After an import, the test length is set to its default (rule 4). | Every successful import sets it. |
| TS-4 | The user starts the test from the main screen. The app draws its questions from the question bank (rules 2 and 3). | The draw, and the order of the options. |
| TQ-5 | In a multi-select question, once N options are selected, the others can't be selected until one is cleared. | Says which options can be changed, and refuses the others. |
| TQ-6 | The user can change the selection of any question they have reached until they finish the test. | Selections change at any question of a test in progress. |
| TQ-7 | The user can go to the next question, or finish the test, only when the current question is answered: exactly N options are selected. | The table of §4.3.4. |
| TQ-12 | On the final question, the actions to go to the next and to the final question are replaced by one that finishes the test and leads to the review screen. | Says when the current question is the final one. Finishing leads to the review state. |
| TQ-13 | The user can abandon a test. The app asks for confirmation, then returns to the main screen without a score. The question bank and the test length stay. | Abandoning leads to the setup state, with both kept. P3 asks for the confirmation before it. |
| TQ-15 | During a test, the user can go back to the previous question, one at a time, up to the first. | The table of §4.3.4. |
| TQ-16 | When the user returns to a question, earlier or later, it shows the options in the same order and with the selection they left. | The session keeps the order and every selection. |
| TQ-17 | Going back, to the previous or to the first question, is possible even when the current question isn't answered. | The table of §4.3.4. |
| TQ-19 | During a test, the user can go straight back to the first question. | The table of §4.3.4. |
| TQ-20 | During a test, the user can go straight to the final question, only if they have already reached it in this test. | The session remembers it. |
| TQ-21 | Going straight to the final question also needs every question before it to be answered, so that a test is never finished with an incomplete answer. | The table of §4.3.4. |
| RV-1 | When the user finishes the test, the review screen shows the score as a count and a percentage (rules 5 and 6). | Marks the test, and gives both numbers. |
| RV-2 | The review screen lists every failed question, and only those, in the order of the test. | Gives that list, each question with its options in the order shown and the user's answer. |
| RV-8 | From the review screen, the user returns to the main screen for a new test. The question bank and the last test length are still there, so no import is needed. | The new test leads to the setup state, with both kept. |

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
| **Answer** | The options selected for a question when the user finishes the test. |
| **Failed question** | A question whose answer is not exactly its correct set. |
| **Score** | How many of a test's questions were answered correctly, as a count and a percentage. |

#### Rules (specification §4.3)

1. **N comes from the data.** N is the number of options marked correct. The stem's wording, such as "(Select TWO.)", is never used for it.
2. **Draw.** A test of length L has L different questions, drawn at random from the whole question bank. Every question has the same chance, whatever its module or lesson. Each test is a new draw.
3. **Order.** The questions of a test are shown in random order. The options of each question are put in random order once, when the test starts, and keep that order until its review ends.
4. **Test length.** A whole number from 1 to the number of questions in the bank. After an import it is set to 65, or to the size of the bank if that is smaller.
5. **Marking.** A question is correct only if its answer is exactly its correct set. There is no partial credit: a missing or a wrong option fails the question.
6. **Score.** The count is the number of correct questions. The percentage is count ÷ test length × 100, rounded to the nearest whole number, with halves rounded up.
7. **States.** The app is in one of three states, each with its own screen: setup, test in progress, review. Setup → test when the user starts a test. Test → review when the user finishes the test, which they can do only from its final question. A finished test can't be reopened. Test → setup when the user abandons the test. Review → setup when the user asks for a new test.

#### The question file (specification, Appendix A)

A single JSON object, in UTF-8. The import verifies the column "Checked". "Not empty" means that the text has more than spaces. Fields that aren't listed are ignored.

| Field | Type | Checked |
|---|---|---|
| `version` | integer | Supported by the app (QB-3) |
| `course` | string | Present, not empty |
| `generated` | string, `YYYY-MM-DD` | Present, not empty |
| `notice` | string | Present, not empty |
| `questions` | array | At least 1 question |

Each question:

| Field | Type | Checked |
|---|---|---|
| `id` | string, such as `m01-q06` | Present, not empty, unique in the file |
| `module` | integer | Integer, 1 or more |
| `moduleTitle` | string | Present, not empty |
| `number` | integer | Integer, 1 or more |
| `lesson` | string | Present, not empty |
| `question` | string: the stem | Present, not empty |
| `options` | array, in their original order | At least 2 options, at least 1 of them correct |
| `explanation` | string or null | Present, string or null |

Each option:

| Field | Type | Checked |
|---|---|---|
| `key` | string: the source key | Present, not empty, unique in the question |
| `text` | string | Present, not empty |
| `correct` | boolean | Boolean |
| `explanation` | string or null | Present, string or null |

What isn't checked, such as the date's format, the letters of the keys, gaps in the numbers, or a question that has both forms of explanation, never refuses a file.

#### The example (specification §4.4)

`tests/fixtures/lighthouse.json` is its file, with 5 questions:

| ID | N | Options | Correct set |
|---|---|---|---|
| m01-q01 | 1 | A to D | B |
| m01-q02 | 2 | A to E | A, C |
| m02-q01 | 1 | A to D | A |
| m02-q02 | 3 | A to F | A, B, D |
| m02-q03 | 1 | A to D | A |

> After the import, the test length is 5: the bank is smaller than 65 (rule 4). The user changes it to 4 and starts. The draw is m02-q02, m01-q01, m02-q03, m01-q02, in that order. The user first selects A in question 2. From question 4, where they have already selected C and A, they go to the first question, then to the next one, question 2, and select B instead. They have reached the final question before, so they go straight to it: question 4 still has C and A selected. Then they finish the test. Only the selections at that moment count:

| Question | N | Answer | Correct set | Result |
|---|---|---|---|---|
| 1. m02-q02 | 3 | A, B, C | A, B, D | Failed: two of three is no partial credit |
| 2. m01-q01 | 1 | B | B | Correct: the first selection, A, doesn't count |
| 3. m02-q03 | 1 | A | A | Correct |
| 4. m01-q02 | 2 | C, A | A, C | Correct: the order of selection doesn't matter |

> The score is 3 of 4, which is 75%. The review lists one failed question, m02-q02. With a test length of 3 and 2 correct, the percentage would be 67% (66.67 rounded). With 8 and 1 correct, it would be 13% (12.5 rounded up), using a larger bank.

#### Plan decisions

- **D-4:** No UI framework, and no dependency at run time.
- **D-5:** The rules are in a pure core that knows nothing about the browser. It is compiled without the DOM's types, so using the DOM there is a compile error.
- **D-6:** The app's state is one immutable value, changed only by the core's functions: the old state and an action give the new state. The screens draw it and send actions. They hold no rules.
- **D-7:** Randomness is a parameter of the core's functions: `Math.random` in the app, a fixed sequence in tests. Shuffles use the Fisher–Yates algorithm.
- **D-8:** The import check is written by hand from Appendix A. It returns the question bank or the first problem, as data that the UI turns into a message.
- **Plan §2.2:** the import check looks at the JSON first, then `version`, then the rest in the order of the file. The app state refuses an action that isn't available.
- **Plan §4:** test data is the example, or content generated from it. No automated test uses the real question file.

### 2.2 From earlier phases

- **Pending wiring:** none. Plan §5.4 has no item.
- **`shuffle` exists** (P1-D2), in `src/core/shuffle.ts`, with its tests. The draw uses it as it is.
- **Imports and syntax** (P1-D3): an import names the file with its `.ts` extension, and only syntax that can be erased is used. So a fixed set of values is a union of strings, never an `enum`.
- **Running tests** (P1-D6): use `npm test -- <file>`, not `npx vitest`, which can fail because of the folder's name.
- **Deliberate bugs** (P1's known issue, KF-1): the kit's script can't run the tests on this PC. CLAUDE.md's Environment says how to make the patched copy, and which options give the tests' names.
- **A test of equal chances** (P1): `shuffle.test.ts` goes through evenly spread random values and counts the results, so the test is exact and never fails by chance. The draw's test follows it.
- **Deliberate bugs found a real gap in P1's tests,** one of 30. They are part of each task here, not a last step.

## 3. Scope

### In scope

- The types of a question bank, and the import check with every "checked" rule of Appendix A.
- The test length: its range, its default, and reading what the user typed.
- The draw, and the order of options.
- The test session: selections, navigation, and what is available.
- Marking, the score and the failed questions.
- The app state with its three states and its actions.
- Helpers that make question files for tests, for this phase and the next ones.

### Out of scope

- Every screen, message, control and confirmation: P3. `src/main.ts`, `src/ui/` and the page don't change.
- Choosing and reading the file, and a file that the browser can't read: P3. The core receives the file's text.
- How the review shows explanations, sources and marks (RV-3 to RV-7): P3. This phase gives it the data.
- The speed of NF-9: P4.
- `scripts/check-content.ts` keeps its own simple reading of a question file. It must work even on a file that the import would refuse.

## 4. Design

### 4.1 Packages and files owned

P2 creates:

```
src/core/question-file.ts       the types of a question bank, and the import check
src/core/test-length.ts         rule 4
src/core/draw.ts                rules 2 and 3
src/core/test-session.ts        selections, navigation, what is available
src/core/marking.ts             rules 5 and 6
src/core/app-state.ts           rule 7, and every action
tests/core/<name>.test.ts       one for each file above
tests/core/helpers.ts           fixed and seeded random sources, and deep freezing
tests/fixtures/question-files.ts  the example as a copy to change, and generated files
```

Shared files it changes:

- `tests/core/shuffle.test.ts`: its `sequence` function moves to `tests/core/helpers.ts`, and is imported from there. Its tests don't change.
- `CLAUDE.md`: Code structure.
- `README.md`: the status line.

Inside the core, each file imports only from the ones above it in the list, and `draw.ts` from `shuffle.ts`.

### 4.2 Interfaces and data

Every type is deeply read-only. The names are final for P3 unless the implementation finds a problem with one.

#### 4.2.1 Question bank and import check

```ts
// src/core/question-file.ts

export interface Option {
  /** The source key. During a test the screen uses it to name the option in an action, and never shows it (TQ-11). */
  readonly key: string;
  readonly text: string;
  readonly correct: boolean;
  readonly explanation: string | null;
}

export interface Question {
  readonly id: string;
  readonly module: number;
  readonly moduleTitle: string;
  readonly number: number;
  readonly lesson: string;
  /** The file's `question`. */
  readonly stem: string;
  /** In the order of the file. */
  readonly options: readonly Option[];
  readonly explanation: string | null;
}

export interface QuestionBank {
  readonly course: string;
  readonly generated: string;
  readonly notice: string;
  readonly questions: readonly Question[];
}

/** The source keys of the correct set, in the order of the file. N is how many there are (rule 1). */
export function correctKeys(question: Question): readonly string[];

export const SUPPORTED_VERSION = 1;

/** Where a problem is: the position in its list, from 1, and its ID or source key, or null when it has no usable one. */
export interface Place {
  readonly position: number;
  readonly name: string | null;
}

export type ImportProblem =
  | { readonly kind: 'not-json' }
  | { readonly kind: 'unsupported-version'; readonly version: number }
  | {
      readonly kind: 'broken-rule';
      readonly rule: FileRule;
      /** The field's name in the file, or null when the file, the question or the option itself isn't an object. */
      readonly field: FieldName | null;
      /** Null when the problem isn't in a question. */
      readonly question: Place | null;
      /** Null when the problem isn't in an option. */
      readonly option: Place | null;
    };

export type ImportResult =
  | { readonly ok: true; readonly bank: QuestionBank }
  | { readonly ok: false; readonly problem: ImportProblem };

/** Checks the text of a question file, and returns its question bank or the first problem found. Never throws. */
export function readQuestionFile(text: string): ImportResult;
```

`FieldName` is the union of the field names in §2.1. `FileRule` is the union of the rules in §4.3.1.

#### 4.2.2 Test length and draw

```ts
// src/core/test-length.ts

/** 65, or the size of the bank if that is smaller (rule 4). */
export function defaultTestLength(bank: QuestionBank): number;

/** The test length the user typed, or null when rule 4 doesn't allow it. The allowed range is 1 to the bank's size. */
export function parseTestLength(entry: string, bank: QuestionBank): number | null;
```

```ts
// src/core/draw.ts

export interface TestQuestion {
  readonly question: Question;
  /** The question's options, in the order shown until the review ends (rule 3). */
  readonly options: readonly Option[];
}

/** A new test: `length` different questions of the bank in random order, each with its options in random order. */
export function drawTest(bank: QuestionBank, length: number, random: RandomSource): readonly TestQuestion[];
```

#### 4.2.3 Test session

```ts
// src/core/test-session.ts

export interface TestSession {
  readonly questions: readonly TestQuestion[];
  /** For each question of the test, the source keys selected now. */
  readonly selections: readonly ReadonlySet<string>[];
  /** The current question's index, from 0. */
  readonly current: number;
  /** Whether the final question has been reached in this test (TQ-20). */
  readonly finalReached: boolean;
}

export type SessionAction =
  | { readonly type: 'select' | 'clear'; readonly key: string }
  | { readonly type: 'first' | 'previous' | 'next' | 'final' };

/** What the test screen shows. It has nothing that tells the answer (TQ-10) or where the question comes from (TQ-11). */
export interface TestView {
  /** From 1. */
  readonly position: number;
  readonly testLength: number;
  readonly onFinalQuestion: boolean;
  readonly stem: string;
  /** N, for "Choose N". 1 means single-choice. */
  readonly choose: number;
  /** In the order shown. `enabled`: the user can select it, or clear it if it is selected. */
  readonly options: readonly {
    readonly key: string;
    readonly text: string;
    readonly selected: boolean;
    readonly enabled: boolean;
  }[];
  readonly available: {
    readonly first: boolean;
    readonly previous: boolean;
    readonly next: boolean;
    readonly final: boolean;
    readonly finish: boolean;
  };
}

/** A test at its first question, with nothing selected. */
export function startSession(questions: readonly TestQuestion[]): TestSession;

/** The session after the action, or the same object when the action isn't available or changes nothing. */
export function updateSession(session: TestSession, action: SessionAction): TestSession;

export function viewTest(session: TestSession): TestView;
```

#### 4.2.4 Marking

```ts
// src/core/marking.ts

export interface FailedQuestion extends TestQuestion {
  /** The source keys the user selected. */
  readonly answer: ReadonlySet<string>;
}

export interface TestResult {
  readonly correctCount: number;
  readonly testLength: number;
  readonly percentage: number;
  /** In the order of the test (RV-2). */
  readonly failed: readonly FailedQuestion[];
}

/** Rule 6, with halves rounded up. */
export function percentage(correctCount: number, testLength: number): number;

/** Marks a test with the selections it has now. */
export function markTest(session: TestSession): TestResult;
```

#### 4.2.5 App state

```ts
// src/core/app-state.ts

/** What stays from one test to the next (TQ-13, RV-8). */
export interface Loaded {
  readonly bank: QuestionBank;
  /** The test length as the user typed it, so it can be a value that isn't allowed. */
  readonly lengthEntry: string;
}

export type AppState =
  | {
      readonly screen: 'setup';
      /** Null until a file is imported. */
      readonly loaded: Loaded | null;
      /** Why the last file was refused, or null. */
      readonly problem: ImportProblem | null;
    }
  | { readonly screen: 'test'; readonly loaded: Loaded; readonly session: TestSession }
  | { readonly screen: 'review'; readonly loaded: Loaded; readonly result: TestResult };

export type AppAction =
  | { readonly type: 'import'; readonly text: string }
  | { readonly type: 'set-length'; readonly entry: string }
  | { readonly type: 'start' | 'finish' | 'abandon' | 'new-test' }
  | SessionAction;

/** Setup, with no question bank. */
export const initialState: AppState;

/** The state after the action, or the same object when the action isn't available. */
export function updateApp(state: AppState, action: AppAction, random: RandomSource): AppState;
```

#### 4.2.6 Test helpers

```ts
// tests/fixtures/question-files.ts: for the core tests, and for the app tests of P3 and P4

/** A new copy of the example's file, as data that a test can change. */
export function lighthouse(): /* the type of the JSON file */;

/** A file with this many questions: the example's, repeated with new IDs, in modules of 10. */
export function generatedFile(count: number): /* the same type */;
```

```ts
// tests/core/helpers.ts

/** A random source that returns these numbers, in order, and fails when it runs out. Moved from shuffle.test.ts. */
export function sequence(...numbers: number[]): RandomSource;

/** A random source that always gives the same numbers for the same seed. */
export function seeded(seed: number): RandomSource;

/** Freezes a value and everything in it, so that code that changes it throws. */
export function deepFreeze<T>(value: T): T;
```

### 4.3 Behaviour

#### 4.3.1 The import check

The check stops at the first problem, in this order:

1. **JSON.** A text that `JSON.parse` refuses, an empty one included, is `not-json`.
2. **The file** is an object (`object`).
3. **`version`** is an integer (`integer`), then the supported one. Another integer is `unsupported-version`, with the version found. Nothing else in such a file is checked, because another version can have other rules.
4. **`course`, `generated`, `notice`**, then `questions`: a list (`array`) with at least 1 question (`enough-questions`).
5. **Each question,** completely before the next one: it is an object, then its fields in the order of §2.1. An ID is compared with those of the questions before it.
6. **The options,** at their place among the question's fields: a list (`array`) with at least 2 options (`enough-options`); each option, completely before the next one, with its fields in the order of §2.1; then at least 1 correct (`has-correct`).

The rules, as `FileRule`:

| Rule | What must be true | Applies to |
|---|---|---|
| `object` | It is a JSON object, not a list, a text, a number or null | The file, each question, each option |
| `array` | It is a list | `questions`, `options` |
| `text` | It is a string, and not empty: `trim()` leaves something, so tabs and line breaks count as spaces | `course`, `generated`, `notice`, `id`, `moduleTitle`, `lesson`, `question`, `key`, `text` |
| `text-or-null` | It is present, and a string or null | Both `explanation` fields |
| `integer` | It is a whole number | `version` |
| `positive-integer` | It is a whole number, 1 or more | `module`, `number` |
| `boolean` | It is `true` or `false` | `correct` |
| `unique` | No earlier one has the same value | `id` in the file, `key` in its question |
| `enough-questions` | It has at least 1 question | `questions` |
| `enough-options` | It has at least 2 options | `options` |
| `has-correct` | At least 1 option is correct | `options` |

Details:

- **A missing field breaks the same rule as a wrong one:** a question without `module` breaks `positive-integer`.
- **No value is converted:** `"1"` isn't an integer, and `"true"` isn't a boolean. `1.0` is the integer 1, because JSON has only one kind of number.
- **The question's `Place`** has its ID as soon as the ID is a string that isn't empty, a repeated one included. Before that its `name` is null, and P3's message uses the position: "Question 7". The option's `Place` does the same with its key.
- **Texts are kept exactly as they are:** not trimmed, not normalised. The one exception is an explanation that is empty or has only spaces, which becomes null (P2-D4).
- **The bank holds only the listed fields.** Others are left out.
- **The problem holds no text from the file** except the question's ID and the option's key.

For P3: some editors put an invisible mark (BOM) at the start of a UTF-8 file, and `JSON.parse` refuses it. Reading the file with `file.text()` removes it. This was tried in Node.js, not in Edge, so P3 tests it there.

#### 4.3.2 The test length

`parseTestLength` accepts an entry of digits only, with or without spaces around them, whose value is from 1 to the number of questions. Everything else gives null: an empty entry, `0`, `-3`, `4.0`, `1e1`, `four`, and a number above the bank's size.

#### 4.3.3 The draw

`drawTest` shuffles all the bank's questions and takes the first `length`. Then it shuffles the options of each question taken, in the test's order. Every choice uses the one random source, in that order, so a test can fix the whole draw. `updateApp` passes it only a length that rule 4 allows.

With the example's bank and a length of 4, the first four random numbers 0.5, 0.375, 0.8334 and 0.25 give the example's draw: m02-q02, m01-q01, m02-q03, m01-q02. This was tried with the merged `shuffle`. The next 15 decide the order of the options: a list of n items uses n − 1 numbers, and these questions have 6, 4, 4 and 5 options.

#### 4.3.4 What is available during a test

From plan §2.4. "Answered" means that exactly N options are selected.

| Action | Available when | From |
|---|---|---|
| First, previous | The current question isn't the first one | TQ-15, TQ-17, TQ-19, TQ-22 |
| Next | The current question is answered and isn't the final one | TQ-7, TQ-12 |
| Final | The final question has been reached in this test, it isn't the current one, and every question before it is answered | TQ-20, TQ-21 |
| Finish | The current question is the final one and is answered | TQ-7, TQ-12 |
| Selecting an option | Single-choice: always. Multi-select: fewer than N are selected | TQ-5, TQ-6 |
| Clearing an option | Multi-select only: always | TQ-5, TQ-6 |

TQ-22, which P3 covers, says: "A navigation action that isn't available stays visible but disabled, except where TQ-12 replaces it. On the first question, going to the previous and to the first question aren't available."

- `viewTest` decides this table, and `updateSession` and `updateApp` ask it. So what the screen offers and what the core accepts can't differ.
- **Selecting** in a single-choice question replaces the selection, so once answered it stays answered. Selecting an option that is already selected changes nothing, and neither does a key that the question doesn't have.
- **An option is enabled** in a single-choice question always, and in a multi-select one when it is selected or fewer than N are.
- **`finalReached`** becomes true on arriving at the final question, and stays true. A test of length 1 starts with it true, and offers only Finish.
- **The final question itself** can be incomplete when the user goes straight to it: TQ-21 is about the questions before it. Finish then waits until it is answered.

Two things follow from the table, and a test checks them: every question before the current one is always answered, and a test can be finished only when all its questions are.

#### 4.3.5 Marking

A question is correct when its answer and its correct set have the same size and the same keys. The order of selection doesn't matter.

**The percentage is `Math.round(correctCount * 100 / testLength)`, multiplying first.** In the order that rule 6 is written, `correctCount / testLength * 100`, the computer's rounding error can take a half just below it: 23 of 40 is exactly 57.5%, so 58%, but that formula gives 57%. Measured on 2026-12-07 for every score of every test length up to 1,000: dividing first is wrong for 40 scores, 9 of them possible with the real file's 248 questions, and multiplying first for none.

With a long test, rule 6 can give 100% with a failed question, such as 247 of 248. That is the rule as agreed, and the count next to it tells the difference.

#### 4.3.6 The app's states

```mermaid
stateDiagram-v2
    [*] --> Setup
    Setup --> Setup: import, set-length
    Setup --> Test: start
    Test --> Test: select, clear, first, previous, next, final
    Test --> Review: finish
    Test --> Setup: abandon
    Review --> Setup: new-test
```

| Action | Available | What it does |
|---|---|---|
| `import`, file accepted | In setup | Replaces the bank, sets the length entry to the default, and removes the problem |
| `import`, file refused | In setup | Keeps the bank and the length entry, even one that isn't allowed, and sets the problem |
| `set-length` | In setup, with a bank | Keeps the entry as typed |
| `start` | In setup, with a bank and an allowed length entry | Draws the test and starts its session |
| `select`, `clear`, `first`, `previous`, `next`, `final` | In a test, by §4.3.4 | Changes the session |
| `finish` | In a test, by §4.3.4 | Marks the test. The session is gone, so it can't be reopened |
| `abandon` | In a test | Back to setup, with the bank and the length entry, and no problem |
| `new-test` | In review | The same |

- **An action that isn't available returns the same state object.** For example, a file that finishes loading after the user started a test doesn't touch it.
- **`finish` and `abandon` mean that the user has confirmed.** P3 asks first (TQ-13, TQ-18).
- **Importing the same course again** is an import like any other: the default length comes back (TS-3).

### 4.4 Dependencies

No new package. From P1: `shuffle` and `RandomSource` (`src/core/shuffle.ts`), and the fixture `tests/fixtures/lighthouse.json`:

```ts
/** Returns a number from 0 (included) to 1 (excluded), like Math.random. */
export type RandomSource = () => number;

/** A new array with the same items in random order. Every order is equally likely. The input isn't changed. */
export function shuffle<T>(items: readonly T[], random: RandomSource): T[];
```

### 4.5 Decisions made in this phase

| ID | Decision | Reason |
|---|---|---|
| P2-D1 | A problem is one broken rule with its field and its place, instead of one kind of problem for each case. | P3 writes a message from three parts, and a new field needs no new kind. |
| P2-D2 | "First problem" follows the order of the fields in Appendix A, not their order in the file's text. | A missing field has no place in the text. With one fixed order, the same problems always give the same message. |
| P2-D3 | A question without a usable ID is named by its position. | QB-4 asks for the ID, and this one has none. The position still leads to it. |
| P2-D4 | An explanation that is empty or has only spaces becomes null. | Appendix A accepts it, and RV-5 wants no empty space or label for an option without an explanation. The screen then has one case less. |
| P2-D5 | The state keeps the test length as the user typed it, and the core reads it. | The screen must show a value that isn't allowed and refuse to start (TS-2). If the state held only numbers, the screen would need a rule of its own. |
| P2-D6 | An action that isn't available returns the same object, instead of throwing. | A late click, or a file that finishes loading late, isn't an error. The screen can also see that nothing changed. |
| P2-D7 | The test screen gets a `TestView`, without correct options, explanations, module, lesson or ID. | TQ-10 and TQ-11 then hold unless P3 goes around it. Source keys are in it, only to name an option in an action. |
| P2-D8 | Selections are sets of source keys, not positions. | Keys are unique in a question (checked), and don't depend on the order shown. |

## 5. Security and privacy

From plan §3:

- **A question file is untrusted input.** It is checked before use, its values are never converted or run, and only the listed fields are copied.
- **Nothing is stored or logged.** The core has no access to the browser or to Node.js (D-5), and doesn't use `console`. A problem carries no text from the file except an ID and a key.
- **No real question content in the repository.** Tests use the example or files generated from it. The manual check of §6.2 prints only counts, and its script stays outside the repository.
- **No new dependency.**

## 6. Testing

### 6.1 Automated tests

All in `tests/core/`, with Vitest. "Frozen" means that the input went through `deepFreeze`.

| Test | Type | Covers |
|---|---|---|
| The example's file gives a bank with its course, date, notice and 5 questions, every text exactly as in the file, and N of 1, 2, 1, 3 and 1. | unit | QB-2, rule 1 |
| Files that follow Appendix A in unusual ways are accepted: 1 question, 2 options, every option correct, both forms of explanation in one question, fields that aren't listed, and a generated file of 250 questions. | unit | QB-2 |
| N comes from the options marked correct, whatever the stem says. | unit | rule 1 |
| Text that isn't JSON, and an empty text, are `not-json`. | unit | QB-4 |
| Versions 0 and 2 are `unsupported-version` with the version found, even when the rest is wrong too. A missing version, `"1"` and 1.5 break `integer`. | unit | QB-3 |
| For each field of §2.1: missing, null where it isn't allowed, and of a wrong type. For each text: empty, and only spaces. For each number: 0, −1 and 1.5. Each gives the exact problem: rule, field, question and option. | unit | QB-4 |
| A repeated ID, a repeated key, no questions, 1 option and no correct option, each with its exact problem. The same key in two questions is accepted. | unit | QB-4, QB-6 |
| With two problems, the first in the order of §4.3.1 is given: for neighbouring fields, between two questions, and between an option and its question's explanation. | unit | QB-4, P2-D2 |
| An explanation that is empty, or has only spaces, becomes null. | unit | P2-D4 |
| The default length is 65 for banks of 65 and 250, 64 for 64, and 5 for the example. | unit | TS-3, rule 4 |
| The allowed entries are 1 and the bank's size, with or without spaces around. The entries of §4.3.2 and the bank's size plus 1 aren't. The bank has 250 questions, so that `1e1` and `4.0` are refused for their form, not for their value. | unit | TS-2, rule 4 |
| For a bank of 3 and a length of 2, evenly spread random values give each of the 6 ordered pairs the same number of times. | unit | TS-4, rules 2 and 3 |
| The options of each question are shuffled on their own, all of them are there, and the bank, frozen, keeps its order. A test as long as the bank has every question once. | unit | TS-4, rules 2 and 3 |
| For each row of §4.3.4: a case where it is available, and one for each condition that isn't met. The view says it, and the update does it or returns the same object. | unit | TQ-5 to TQ-7, TQ-12, TQ-15, TQ-17, TQ-19 to TQ-21 |
| Going away from a question and back, in both directions, keeps its selection, complete or not, and the order of its options. | unit | TQ-6, TQ-16 |
| A test of length 1 offers only Finish, once it is answered. | unit | TQ-12, TQ-20 |
| Random walks: 200 seeded tests of 1 to 6 questions, 200 actions each, available or not, on frozen sessions. After each action, the two consequences of §4.3.4 hold, no question has more than N selected, and no order has changed. The walks must include going straight to the final question, being refused it for an incomplete question, and finishing, so that the test can't pass by doing nothing. | unit | TQ-5, TQ-7, TQ-16, TQ-20, TQ-21 |
| A question is correct with exactly its correct set, in any order of selection. It fails with a missing, a wrong, or a replaced option. | unit | RV-1, rule 5 |
| The percentages of the example: 75, 67 and 13. Also 58 for 23 of 40, 0 and 100. For every score of every length up to 250, it equals the same rule computed with whole numbers only. | unit | RV-1, rule 6 |
| The failed questions are in the order of the test, each with the options in the order shown and the user's answer. With none failed, the list is empty. | unit | RV-2, rule 3 |
| The app starts in setup without a bank, and can't start a test. | unit | rule 7 |
| A refused file keeps the bank and the length entry, an entry that isn't allowed too. A good one then removes the problem. | unit | QB-5 |
| Importing the same course again, or another one, leaves only the new file's questions, and the default length. | unit | QB-6, QB-7, TS-3 |
| A length entry that isn't allowed can't start a test, and stays as typed. | unit | TS-2 |
| Abandoning a test and asking for a new one lead to setup with the same bank and length entry, and the next start is a new draw. | unit | TQ-13, RV-8, rule 2 |
| In each state, every action that belongs to another state returns the same object. | unit | rule 7, P2-D6 |
| The whole example through `updateApp`, from the import to the review: the draw of §4.3.3, the steps of §2.1, question 4 still with C and A, then 3 of 4, 75%, and m02-q02 failed with A, B, C. | unit | Every requirement of §2, with its numbers |

**Deliberate bugs.** Each module gets its own, with the `deliberate-bugs` skill, and every one must be caught. At least these:

| Module | Bugs |
|---|---|
| Import check | Accepting version 2, 1 option, no correct option, module 0, a repeated ID or a repeated key; checking a question's explanation before its options; converting `"1"` |
| Test length | 64 instead of 65; accepting 0, or one more than the bank's size |
| Draw | Taking the questions before shuffling; not shuffling the options; the same order of options for every question |
| Test session | Each condition of §4.3.4 removed, one at a time; losing the selection on going back; `finalReached` lost on going back, or false in a test of length 1 |
| Marking | Accepting a part of the correct set, or the correct set plus one more; dividing first in the percentage; rounding down |
| App state | A refused file that resets the length or removes the bank; an import that keeps the old length; abandoning that removes the bank; an import accepted during a test |

### 6.2 Manual checks

On the user's PC:

1. **By Claude:** run the import check on the real question file, with a throwaway script outside the repository that prints only counts. The file is accepted, and the bank has the counts of specification A.6:

   | What | Count |
   |---|---|
   | Questions | 248, in 13 modules: 133 assessment questions and 115 knowledge checks from 66 lessons |
   | N | 227 with 1, 14 with 2, 7 with 3 |
   | Options per question | 228 with 4, 13 with 5, 7 with 6 |
   | Explanations | 218 per option, 30 for the whole question |
   | Longest texts | Stem 656 characters, option 225, explanation 732 |

There is no check for the user in this phase, because nothing changes on the screen.

## 7. Tasks

In order. Each task takes one working session or less. Each one includes its tests and its deliberate bugs, and ends with the checks and a commit.

| ID | Task |
|---|---|
| T1 | The test helpers of §4.2.6, the types of a question bank, and the import check. |
| T2 | The test length and the draw. |
| T3 | The test session: the table of §4.3.4 and the random walks. |
| T4 | Marking and the score. |
| T5 | The app state, and the whole example through it. |
| T6 | The manual check with the real file, CLAUDE.md's Code structure and the README's status line. |

## 8. Done criteria

The checks that must all pass before the phase is merged.

- [x] All tasks done
- [x] `npm run check` passes locally, and CI passes on the pull request
- [x] The example gives its numbers through `updateApp`: 3 of 4, 75%, and m02-q02 failed
- [x] Every deliberate bug is caught, and the handover lists them by module with the tests that caught them
- [x] The manual check of §6.2 passes on the user's PC
- [x] CLAUDE.md's Code structure has the new files, and it is within its budget
- [x] HANDOVER.md is up to date, with every decision and the pending wiring left for later

## 9. Open questions

| # | Question | Draft assumption |
|---|---|---|

### 9.1 Answered questions

| # | Question | Decision |
|---|---|---|
| Q1 | A text with only spaces | It counts as empty, and the file is refused: a blank stem or option can't be answered. Appendix A says so since specification v0.5. |
| Q2 | A missing `explanation` field | The file is refused. Otherwise a misspelt field name would silently lose the explanations. Appendix A says so since specification v0.5. |
| Q3 | Who checks the import with the real file | In this phase Claude, because there is no screen yet: a throwaway script outside the repository that prints only counts. The user checks it on the screen in P3. |

## 10. Change log

| Version | Date | Changes |
|---|---|---|
| 0.1 | 2026-12-07 | First draft |
| 0.2 | 2026-12-07 | First review: Q1 to Q3 answered as drafted. It quotes specification v0.5, whose Appendix A now has Q1 and Q2. Ready to implement. |
