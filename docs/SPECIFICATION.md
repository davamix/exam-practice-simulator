# exam-practice-simulator — Specification

| | |
|---|---|
| **Status** | v0.6, agreed |
| **Last updated** | 2026-12-07 |
| **Releases** | [1.0.0](https://github.com/davamix/exam-practice-simulator/releases/tag/v1.0.0), 2026-12-08 |

This document describes *what* exam-practice-simulator does. Once it is agreed, it is the base for the [implementation plan](IMPLEMENTATION_PLAN.md).

It is a living document: one specification for every release, not a copy per release. [§2](#2-scope) says what each release holds, and [§10](#10-future-ideas) holds the ideas no release has taken yet. Its version numbers are its own, not the project's; a release's tag keeps it as it was then.

How to read it:

- Every requirement has an ID (`QB-1`, `NF-3`, …) so that the plan and later discussions can refer to it. IDs are never reused. Discarded proposals keep their ID and are listed in [§9.2](#92-discarded-proposals).
- The **Source** column says where a requirement comes from:
  - **Requested**: asked for in the brief or in a review.
  - **Agreed**: a proposal accepted in review.
  - **Proposed**: a suggestion waiting for review.
  - **Assumed**: a proposal accepted without review, while the `spec` review gate was off.
- Unresolved points are listed in [§8](#8-open-questions), each with the assumption this version makes for now.
- The project's own terms are defined in [§4.1](#41-glossary).

---

## Contents

1. [Purpose](#1-purpose)
2. [Scope](#2-scope)
3. [Target platform](#3-target-platform)
4. [Concepts](#4-concepts)
5. [Functional requirements](#5-functional-requirements)
6. [User interface](#6-user-interface)
7. [Non-functional requirements](#7-non-functional-requirements)
8. [Open questions](#8-open-questions)
9. [Decisions](#9-decisions)
10. [Future ideas](#10-future-ideas)
11. [Change log](#11-change-log)

[Appendix A. Question file format](#appendix-a-question-file-format)

---

## 1. Purpose

exam-practice-simulator is a small web application for practising a certification exam. It is for one person, on their own computer.

The user imports a JSON file with a course's questions, chooses how many questions the test has, and starts. The app shows the questions one at a time, and the user moves to the next one when ready. Until they finish the test, they can go back to check or change earlier answers. As in a real exam, nothing says whether an answer was right until the end. Then the app shows the score, and the correct answers to the questions the user failed.

For example: before an exam, the user imports a file with 248 questions, asks for a test of 30 and answers them. The app shows "24 of 30 correct (80%)" and the 6 failed questions, each with the user's answer, the correct one and the explanation.

It is not a learning platform: it keeps no history, no profiles and no progress, and it doesn't create or edit questions.

## 2. Scope

What each release holds. A later release lists the requirements it adds or changes, by ID.

### In 1.0

- Importing a question file, with checks that it can be used (§5.1).
- Choosing the number of questions and starting a test (§5.2).
- Answering single-choice and multi-select questions one by one, and going back to earlier ones before finishing (§5.3).
- The final score, and a review of the failed questions with their correct answers and explanations (§5.4).

### Out of scope

Until a release plans it here:

- Hosting the app anywhere: it runs locally only.
- User accounts and profiles.
- A history of scores or tests.
- Keeping questions, tests or results after the page is closed or reloaded.
- Creating or editing questions in the app.
- Shipping any question file with the app.

## 3. Target platform

A desktop web browser on the user's own Windows PC. These facts were read from the PC on 2026-12-07, from the registry, the display settings and the browser's executable:

| Fact | Value |
|---|---|
| OS | Windows 11 Pro |
| Default browser | Microsoft Edge 158 (Chromium), the only major browser found |
| Screen | 3840 × 2160 at 150% scaling, so 2560 × 1440 CSS pixels |

Phones and tablets are not a target. The user opens the app by double-clicking an HTML file (NF-13).

## 4. Concepts

### 4.1 Glossary

| Term | Meaning |
|---|---|
| **Question file** | A JSON file with the questions of one course, in the format of [Appendix A](#appendix-a-question-file-format). A separate tool makes it. |
| **Course** | What a question file is about. Its name identifies it. |
| **Question bank** | The questions the app has loaded now, from the last successful import. |
| **Question** | A stem (the question's text), its options and its explanations. |
| **Option** | One possible answer to a question. It is correct or not. |
| **Correct set** | All the correct options of a question. |
| **N** | The number of options in a question's correct set, and so how many the user must select. |
| **Single-choice, multi-select** | A question whose N is 1, or 2 or more. |
| **Source key** | The letter an option has in the source course (`A`, `B`, …). |
| **Test** | A set of questions drawn from the question bank, which the user answers once, in order. |
| **Test length** | The number of questions in a test. |
| **Final question** | The last question in the test's order. |
| **Answered** | A question is answered while exactly N of its options are selected. |
| **Answer** | The options selected for a question when the user finishes the test. |
| **Failed question** | A question whose answer is not exactly its correct set. |
| **Score** | How many of a test's questions were answered correctly, as a count and a percentage. |

### 4.2 Structure

```
Question bank (none until a file is imported)
├── course, generated date, notice
└── questions (at least 1)
    ├── id, module, module title, number, lesson
    ├── stem
    ├── options (at least 2, at least 1 correct)
    │   └── source key, text, correct, explanation (optional)
    └── explanation (optional)

Test (none, in progress or finished)
├── test length
├── current question, and whether the final question has been reached
└── test questions, in the order drawn
    ├── the question, with its options in the order shown
    └── answer (the options selected)
```

### 4.3 Rules

1. **N comes from the data.** N is the number of options marked correct. The stem's wording, such as "(Select TWO.)", is never used for it.
2. **Draw.** A test of length L has L different questions, drawn at random from the whole question bank. Every question has the same chance, whatever its module or lesson. Each test is a new draw.
3. **Order.** The questions of a test are shown in random order. The options of each question are put in random order once, when the test starts, and keep that order until its review ends.
4. **Test length.** A whole number from 1 to the number of questions in the bank. After an import it is set to 65, or to the size of the bank if that is smaller.
5. **Marking.** A question is correct only if its answer is exactly its correct set. There is no partial credit: a missing or a wrong option fails the question.
6. **Score.** The count is the number of correct questions. The percentage is count ÷ test length × 100, rounded to the nearest whole number, with halves rounded up.
7. **States.** The app is in one of three states, each with its own screen: setup, test in progress, review. Setup → test when the user starts a test. Test → review when the user finishes the test, which they can do only from its final question. A finished test can't be reopened. Test → setup when the user abandons the test. Review → setup when the user asks for a new test.

### 4.4 Example

Invented content. Tests, documents and screenshots use only this data, never a real question file.

The course is "Lighthouse Keeping Basics", generated on 2026-12-01, with the notice "Invented content for tests and documentation." It has 5 questions in 2 modules, "Module 1: The Lamp" and "Module 2: The Fog Horn". Correct options are in bold.

| ID | Lesson | Stem | Options | Explanations |
|---|---|---|---|---|
| m01-q01 | Lighting the Lamp | When does the keeper light the lamp? | A: At noon. **B: At sunset.** C: At midnight. D: Only when a ship calls. | One per option |
| m01-q02 | Assessment | Which tasks keep the lamp bright? (Select TWO.) | **A: Cleaning the lens.** B: Painting the door. **C: Trimming the wick.** D: Winding the clock. E: Sweeping the stairs. | Whole question |
| m02-q01 | Sounding the Horn | Fog hides the harbour. What does the keeper do first? | **A: Sound the horn.** B: Go to bed. C: Put out the lamp. D: Paint the railing. | One per option, except D, which has none |
| m02-q02 | Assessment | Which entries belong in the fog log? | **A: When the fog came in.** **B: When the fog lifted.** C: What the keeper had for lunch. **D: How often the horn sounded.** E: The colour of the door. F: The number of stairs. | Whole question |
| m02-q03 | Assessment | The horn fails during fog. What is the best backup? | **A: Ringing the bell.** B: Waving a flag. C: Writing a letter. D: Waiting for the sun. | Whole question |

After the import, the test length is 5: the bank is smaller than 65 (rule 4). The user changes it to 4 and starts. The draw is m02-q02, m01-q01, m02-q03, m01-q02, in that order. The user first selects A in question 2. From question 4, where they have already selected C and A, they go to the first question, then to the next one, question 2, and select B instead. They have reached the final question before, so they go straight to it: question 4 still has C and A selected. Then they finish the test. Only the selections at that moment count:

| Question | N | Answer | Correct set | Result |
|---|---|---|---|---|
| 1. m02-q02 | 3 | A, B, C | A, B, D | Failed: two of three is no partial credit |
| 2. m01-q01 | 1 | B | B | Correct: the first selection, A, doesn't count |
| 3. m02-q03 | 1 | A | A | Correct |
| 4. m01-q02 | 2 | C, A | A, C | Correct: the order of selection doesn't matter |

The score is 3 of 4, which is 75%. The review lists one failed question, m02-q02. With a test length of 3 and 2 correct, the percentage would be 67% (66.67 rounded). With 8 and 1 correct, it would be 13% (12.5 rounded up), using a larger bank.

## 5. Functional requirements

Requirements are grouped by area. Each area has its own ID prefix:

| Prefix | Area |
|---|---|
| `QB` | §5.1 Question bank |
| `TS` | §5.2 Test setup |
| `TQ` | §5.3 Test questions |
| `RV` | §5.4 Score and review |

### 5.1 Question bank

| ID | Requirement | Source |
|---|---|---|
| QB-1 | On the main screen, the user imports a question file by choosing a JSON file from their computer. | Requested |
| QB-2 | The app accepts every file that follows [Appendix A](#appendix-a-question-file-format), whatever its course. | Requested |
| QB-3 | The app refuses a file whose `version` it doesn't support, and the message says which version the file has and which the app supports. Version 1 is the only supported one. | Requested |
| QB-4 | The app refuses a file that the browser can't read, that isn't valid JSON, or that breaks a rule marked "checked" in Appendix A. The message says what is wrong with the first problem found, and names the question's ID when the problem is in a question. | Agreed |
| QB-5 | A refused file changes nothing: the question bank and the test length stay as they were. | Agreed |
| QB-6 | Importing a course's file again replaces that course's questions. No question is ever in the bank twice. | Requested |
| QB-7 | The question bank holds one course at a time: importing another course's file replaces the current one. | Agreed |
| QB-8 | After an import, the main screen shows the course's name, its number of questions and the date the file was generated. | Agreed |
| QB-9 | The main screen shows the file's copyright notice while its course is loaded. | Requested |
| QB-10 | The question bank lasts until the page is closed or reloaded. The user imports the file again each time they open the app. | Requested |

### 5.2 Test setup

| ID | Requirement | Source |
|---|---|---|
| TS-1 | On the main screen, the user sets the test length. | Requested |
| TS-2 | The app accepts only a test length allowed by rule 4. For any other value it shows the allowed range, and the test can't be started. | Agreed |
| TS-3 | After an import, the test length is set to its default (rule 4). | Agreed |
| TS-4 | The user starts the test from the main screen. The app draws its questions from the question bank (rules 2 and 3). | Requested |
| TS-5 | Until a file is imported, the test can't be started, and the main screen says that a question file is needed. | Agreed |

### 5.3 Test questions

| ID | Requirement | Source |
|---|---|---|
| TQ-1 | The app shows the test's questions one at a time: the stem and all its options. | Requested |
| TQ-2 | The app moves to the next question only when the user asks it to. Selecting an option never does. | Requested |
| TQ-3 | A single-choice question uses radio buttons, and a multi-select question uses checkboxes. | Requested |
| TQ-4 | Every question shows how many options to select, as "Choose N" with N from rule 1. | Requested |
| TQ-5 | In a multi-select question, once N options are selected, the others can't be selected until one is cleared. | Agreed |
| TQ-6 | The user can change the selection of any question they have reached until they finish the test. | Agreed |
| TQ-7 | The user can go to the next question, or finish the test, only when the current question is answered: exactly N options are selected. | Agreed |
| TQ-9 | The app shows the question's position in the test and the test length, such as 3 of 20. | Agreed |
| TQ-10 | During the test, nothing shows whether an answer is right: no correct options, no explanations and no running score. | Requested |
| TQ-11 | During the test, the app doesn't show a question's module, lesson, ID or source keys, because they can hint at the answer. | Agreed |
| TQ-12 | On the final question, the actions to go to the next and to the final question are replaced by one that finishes the test and leads to the review screen. | Agreed |
| TQ-13 | The user can abandon a test. The app asks for confirmation, then returns to the main screen without a score. The question bank and the test length stay. | Agreed |
| TQ-14 | Closing, reloading or leaving the page during a test, with the browser's Back button too, makes the browser ask for confirmation first, because the test would be lost. | Agreed |
| TQ-15 | During a test, the user can go back to the previous question, one at a time, up to the first. | Requested |
| TQ-16 | When the user returns to a question, earlier or later, it shows the options in the same order and with the selection they left. | Agreed |
| TQ-17 | Going back, to the previous or to the first question, is possible even when the current question isn't answered. | Agreed |
| TQ-18 | Finishing the test asks for confirmation first, because the answers can't be changed afterwards. | Agreed |
| TQ-19 | During a test, the user can go straight back to the first question. | Requested |
| TQ-20 | During a test, the user can go straight to the final question, only if they have already reached it in this test. | Requested |
| TQ-21 | Going straight to the final question also needs every question before it to be answered, so that a test is never finished with an incomplete answer. | Agreed |
| TQ-22 | A navigation action that isn't available stays visible but disabled, except where TQ-12 replaces it. On the first question, going to the previous and to the first question aren't available. | Agreed |

### 5.4 Score and review

| ID | Requirement | Source |
|---|---|---|
| RV-1 | When the user finishes the test, the review screen shows the score as a count and a percentage (rules 5 and 6). | Requested |
| RV-2 | The review screen lists every failed question, and only those, in the order of the test. | Requested |
| RV-3 | Each failed question shows its stem and all its options, with every correct option marked. | Requested |
| RV-4 | Each failed question also marks the options the user selected. | Agreed |
| RV-5 | Each failed question shows its explanations: next to each option that has one, or once under the question when the explanation is for the whole question. An option without an explanation shows no empty space or label for it. | Requested |
| RV-6 | Each failed question shows where it comes from: its module title, its lesson, its ID and the source keys of its correct options, such as "m02-q02, options A, B, D". | Agreed |
| RV-7 | When no question failed, the review screen says so instead of showing an empty list. | Agreed |
| RV-8 | From the review screen, the user returns to the main screen for a new test. The question bank and the last test length are still there, so no import is needed. | Agreed |

## 6. User interface

Three screens, one for each state of rule 7. "Choose N" is fixed wording; all other text here is a suggestion.

| Screen | Purpose | Main actions |
|---|---|---|
| Main | Import a question file and set up the test. | Import a file, set the test length, start the test |
| Test | Answer one question. | Select options, go to the first, previous, next or final question, finish the test, abandon the test |
| Review | See the score and the failed questions. | Read, start again with a new test |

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

## 7. Non-functional requirements

| ID | Requirement | Source |
|---|---|---|
| NF-1 | The app runs locally on the user's PC and needs no hosted service. | Requested |
| NF-2 | The app makes no request to the internet, and works without a connection. Question content never leaves the browser. | Agreed |
| NF-3 | The app stores nothing: no question, answer or score is left in the browser's storage or on disk. | Requested |
| NF-4 | The `questions` folder is git-ignored. No real question content is in the repository, in its history or in a release; tests and documents use only the example of §4.4. | Requested |
| NF-5 | Text from a question file is shown as plain text that wraps: never interpreted as HTML or Markdown, and with its typographic characters and symbols intact. | Requested |
| NF-6 | A stem of 700 characters, an option of 250 and an explanation of 800 are shown in full, without being cut off. | Requested |
| NF-7 | The app works in the current version of Microsoft Edge on Windows 11. | Agreed |
| NF-8 | In a window from 800 to 2560 CSS pixels wide, no screen scrolls horizontally, and lines of text are at most 90 characters long. | Agreed |
| NF-9 | Importing a file of 250 questions takes at most 1 second, and showing the next question at most 100 ms, on the PC of §3. | Agreed |
| NF-10 | Every action can be done with the keyboard alone, and the focused control is always visible. | Agreed |
| NF-11 | Text has a contrast of at least 4.5:1 with its background. Correct and selected options are marked with text or a symbol, not with colour alone. | Agreed |
| NF-12 | The app's own text is in English. | Agreed |
| NF-13 | The user opens the app by double-clicking an HTML file, which opens it in the browser. Using the app needs no installation, server or command. | Agreed |

## 8. Open questions

Each question lists the assumption this version uses until it is answered. Questions are numbered on from the highest number ever used.

| # | Question | Draft assumption |
|---|---|---|

## 9. Decisions

### 9.1 Answered questions

| # | Question | Decision |
|---|---|---|
| Q1 | Going back during a test | Yes: the user can go back to earlier questions and change their answers until they finish the test (TQ-6, TQ-15). TQ-8 is discarded. |
| Q2 | Going on without a complete answer | No: going to the next question needs the current one answered, with exactly N options selected (TQ-7). |
| Q9 | Navigation during a test | Four actions: the first, the previous, the next and the final question. The final question is available only once it has been reached (TQ-7, TQ-15, TQ-19, TQ-20). There is no list to jump to any question. |
| Q3 | When explanations are shown | Only on the review screen, and only for the failed questions (TQ-10, RV-5). |
| Q4 | What a test is drawn from | The whole question bank, with the same chance for every question and no filter in 1.0 (rule 2). |
| Q5 | Order of the options | Random, so that the user doesn't learn the answer's position (rule 3). |
| Q6 | Default test length | 65, the number of questions in the real AWS Certified Cloud Practitioner exam, or the whole bank if it is smaller (rule 4, TS-3). |
| Q7 | How the app is opened | By double-clicking an HTML file, with no installation, server or command (NF-13). |
| Q8 | Time limit and pass mark | Neither in 1.0. The review shows only the count and the percentage (RV-1). |
| Q10 | Going to the final question past an incomplete one | Not possible: it waits until every question before the final one is answered again (TQ-21). |

### 9.2 Discarded proposals

| ID | Proposal | Reason |
|---|---|---|
| TQ-8 | The user can't go back to an earlier question. | The user wants to review earlier questions before finishing the test (Q1). TQ-15 replaces it. |

## 10. Future ideas

The backlog: ideas no release plans yet, listed so they are not lost. An idea picked for a release becomes requirements with new IDs in that release's part of §2, and leaves this list.

- Filter the draw by module, which the brief calls useful, or by kind of question: assessment or knowledge check.
- A time limit and a pass mark, as in the real exam.
- Flagging a question during the test, to revisit it before finishing.
- A list of the test's questions, to jump straight to any of them.
- A new test with only the questions failed in the last one.

## 11. Change log

| Version | Date | Changes |
|---|---|---|
| 0.1 | 2026-12-07 | First draft, from the brief. |
| 0.2 | 2026-12-07 | First review: Q1 answered, the user can go back during a test. TQ-8 discarded, TQ-6 agreed with changes. Added TQ-15 to TQ-18. TQ-7, TQ-12, TQ-14, RV-1, rule 7 and the example reworded to match. New question Q9. |
| 0.3 | 2026-12-07 | Second review: Q2 and Q9 answered, with four navigation actions during a test. TQ-7 agreed. Added TQ-19 to TQ-22. TQ-12, TQ-15, TQ-17, the glossary, the example and the test screen changed to match. New question Q10. |
| 0.4 | 2026-12-07 | Third review: Q3 to Q8 and Q10 answered as drafted, and every remaining proposal agreed as written. Added NF-13, from Q7. The specification is agreed. |
| 0.5 | 2026-12-07 | From the P2 spec review (P2 Q1 and Q2): in Appendix A, a text with only spaces counts as empty, and the `explanation` fields must be present, even when they are null. |
| 0.6 | 2026-12-07 | From the P3 spec review (P3 Q1): QB-4 also covers a file that the browser can't read. |

---

## Appendix A. Question file format

A question file is made by a separate tool, aws-skillbuilder-printable, from a course. There is one file per course, named `<Course name>.json`, and the tool rewrites the whole file on every build. This appendix is the format the app relies on.

A rule marked **checked** is one the import verifies (QB-4). The others describe the data, and the app doesn't refuse a file that breaks them. "Not empty" means that the text has more than spaces. Fields that aren't listed here are ignored.

### A.1 Top level

A single JSON object, in UTF-8.

| Field | Type | Meaning | Checked |
|---|---|---|---|
| `version` | integer | Format version, currently `1`. | Supported by the app (QB-3) |
| `course` | string | The course's name, which is its identity. | Present, not empty |
| `generated` | string | The date the file was built, `YYYY-MM-DD`. | Present, not empty |
| `notice` | string | The content's copyright notice. | Present, not empty |
| `questions` | array | The questions, sorted by `module`, then `number`. | At least 1 question |

### A.2 Question

| Field | Type | Meaning | Checked |
|---|---|---|---|
| `id` | string | `m<module>-q<number>`, both with 2 digits, such as `m01-q06`. Unique within a file but not across courses: the key is (`course`, `id`). It stays the same on every rebuild, unless the course adds or removes questions in that module. | Present, not empty, unique in the file |
| `module` | integer | The module's number, from 1. | Integer, 1 or more |
| `moduleTitle` | string | Such as "Module 1: The Lamp". | Present, not empty |
| `number` | integer | The position within the module: 1, 2, 3, …, with no gaps. | Integer, 1 or more |
| `lesson` | string | Exactly `Assessment` for a question of the end-of-module assessment. Any other value is the title of the lesson whose knowledge check the question belongs to. | Present, not empty |
| `question` | string | The stem. | Present, not empty |
| `options` | array | The options, in their original order. | At least 2 options, at least 1 of them correct |
| `explanation` | string or null | One explanation for the whole question. | Present, string or null |

### A.3 Option

| Field | Type | Meaning | Checked |
|---|---|---|---|
| `key` | string | `A`, `B`, `C`, … in array order: the source key. | Present, not empty, unique in the question |
| `text` | string | The option's text. | Present, not empty |
| `correct` | boolean | `true` for each correct option. | Boolean |
| `explanation` | string or null | Why this option is right or wrong. | Present, string or null |

### A.4 What the data looks like

- **Explanations** come in one of two forms. *Per option:* the question's `explanation` is null and its options have their own, though some may be null. *Whole question:* the question's `explanation` is a string and every option's is null.
- **The stem doesn't always say how many to select.** Only about half of the multi-select stems have a hint such as "(Select TWO.)", which is why N comes from the data (rule 1).
- **Text** is plain, with no Markdown, HTML, line breaks, or leading or trailing spaces. It can have typographic characters (’ — –) and symbols such as `$`.
- **No text refers to an option by its letter,** so options can be shown in any order.

### A.5 Example

Two questions of the example in §4.4, one with each form of explanation:

```json
{
  "version": 1,
  "course": "Lighthouse Keeping Basics",
  "generated": "2026-12-01",
  "notice": "Invented content for tests and documentation.",
  "questions": [
    {
      "id": "m01-q01",
      "module": 1,
      "moduleTitle": "Module 1: The Lamp",
      "number": 1,
      "lesson": "Lighting the Lamp",
      "question": "When does the keeper light the lamp?",
      "options": [
        { "key": "A", "text": "At noon", "correct": false, "explanation": "At noon the sun is brighter than the lamp." },
        { "key": "B", "text": "At sunset", "correct": true, "explanation": "Ships need the light from the moment the sun goes down." },
        { "key": "C", "text": "At midnight", "correct": false, "explanation": "By midnight, ships have sailed for hours without a light." },
        { "key": "D", "text": "Only when a ship calls", "correct": false, "explanation": "The light is for ships that can’t call." }
      ],
      "explanation": null
    },
    {
      "id": "m01-q02",
      "module": 1,
      "moduleTitle": "Module 1: The Lamp",
      "number": 2,
      "lesson": "Assessment",
      "question": "Which tasks keep the lamp bright? (Select TWO.)",
      "options": [
        { "key": "A", "text": "Cleaning the lens", "correct": true, "explanation": null },
        { "key": "B", "text": "Painting the door", "correct": false, "explanation": null },
        { "key": "C", "text": "Trimming the wick", "correct": true, "explanation": null },
        { "key": "D", "text": "Winding the clock", "correct": false, "explanation": null },
        { "key": "E", "text": "Sweeping the stairs", "correct": false, "explanation": null }
      ],
      "explanation": "A clean lens and a trimmed wick both make the light stronger. The other tasks matter — but not to the lamp."
    }
  ]
}
```

### A.6 The first real file

The first file the app is used with is "AWS Cloud Practitioner Essentials", version 1, generated on 2026-12-04. It stays out of the repository (NF-4). These counts were read from the file on 2026-12-07, and match the brief. They are for checking an import by hand:

| What | Count |
|---|---|
| Questions | 248, in 13 modules: 133 assessment questions and 115 knowledge checks from 66 lessons |
| N | 227 with 1, 14 with 2, 7 with 3 |
| Options per question | 228 with 4, 13 with 5, 7 with 6 |
| Explanations | 218 per option, 30 for the whole question |
| Longest texts | Stem 656 characters, option 225, explanation 732 |
