# exam-practice-simulator — Implementation Plan

| | |
|---|---|
| **Status** | v0.3, agreed |
| **Last updated** | 2026-12-08 |
| **Based on** | [SPECIFICATION.md](SPECIFICATION.md) v0.6 |
| **Kit** | phase-kit, contract 1 |

[SPECIFICATION.md](SPECIFICATION.md) says *what* the project does. This plan says *how* it is built: the stack, the technical decisions, the architecture and the phases of work. Each phase gets its own specification and handover documents. Like the specification, it is a living document for every release.

How to read it:

- IDs are used as in the specification, so each item can be accepted, changed or discarded on its own:
  - `D-n`: technical decisions
  - `PN`: phases, numbered across every release
  - `W-n`: pending wiring between phases
  - `SK-n`: the project's own skills
  - `PQ-n`: open questions about the plan
- Requirement IDs such as `QB-3` or `NF-1` refer to the specification, and so do "rule 1" to "rule 7" (its §4.3).

---

## Contents

1. [Tech stack](#1-tech-stack)
2. [Architecture](#2-architecture)
3. [Security and privacy](#3-security-and-privacy)
4. [Testing strategy](#4-testing-strategy)
5. [Phases](#5-phases)
6. [Working method](#6-working-method)
7. [Skills and context](#7-skills-and-context)
8. [Open questions](#8-open-questions)
9. [Change log](#9-change-log)

---

## 1. Tech stack

The versions are the current ones on 2026-12-07, read from npm. P1 pins them in `package-lock.json`.

| Area | Choice |
|---|---|
| Language | TypeScript 7.0, in strict mode |
| UI | HTML, CSS and the browser's DOM, with no framework |
| Build | Vite 8, plus a small build step of our own that makes one HTML file |
| Platform versions | Microsoft Edge 158 or later on Windows 11 to use the app; Node.js 24 and npm to develop it |
| Modules | One npm package, with a pure core (`src/core`) and the screens (`src/ui`) |
| Storage | None: everything is in the page's memory |
| Tests | Vitest 5 for the core; Playwright 1.65 with the installed Edge for the app, plus axe for accessibility |
| CI | GitHub Actions on `windows-latest`, which has Edge 158 installed |

### 1.1 Technical decisions

| ID | Decision | Reason |
|---|---|---|
| D-1 | The app is one HTML file with its script and styles inside it, `exam-practice-simulator.html`. | NF-1 and NF-13: the user double-clicks it. Measured in Edge 158 on 2026-12-07: from a `file://` page, a separate module script, which is Vite's usual output, doesn't run; an inline one does. A classic script next to the page also runs, but then the app is several files that must stay together. |
| D-2 | A build step of our own, in `build/`, puts Vite's output into the page and writes the security policy of D-3. | The policy needs the hash of the final script and styles, so a step after the bundling is needed anyway. The plugin `vite-plugin-singlefile` would do only the first half, and add a dependency. |
| D-3 | The page carries a Content Security Policy that allows only its own script and styles, by hash, and nothing else: no connection, image, font, frame or form. | NF-2 and NF-5: the browser itself then refuses any request or injected script, whatever the code does. Measured with D-1: the page's own script runs under this policy, an injected one doesn't, and a script whose hash doesn't match doesn't run. |
| D-4 | No UI framework, and no dependency at run time. | Three screens with standard form controls don't need one, and the released file then holds only this project's code. React, Preact and Angular were considered: each would work, but adds code and updates to follow for little gain at this size (PQ-1). |
| D-5 | The rules are in a pure core that knows nothing about the browser. It is compiled without the DOM's types, so using the DOM there is a compile error. | Rules 1 to 7 and the import checks carry the risk. Tests of the core run in seconds, without a browser. |
| D-6 | The app's state is one immutable value, changed only by the core's functions: the old state and an action give the new state. The screens draw it and send actions. | Which navigation action is available (TQ-7, TQ-17, TQ-20, TQ-21) depends on the whole test. One place decides it, and the screens can't disagree with it. |
| D-7 | Randomness is a parameter of the core's functions: `Math.random` in the app, a fixed sequence in tests. Shuffles use the Fisher–Yates algorithm. | Rules 2 and 3 can be tested exactly, with every question and order equally likely. Practice tests don't need a cryptographic generator. |
| D-8 | The import check is written by hand from Appendix A. It returns the question bank or the first problem, as data that the UI turns into a message. | QB-3 and QB-4 ask for specific messages about the first problem. A schema library such as Zod would add a run-time dependency (D-4) and still need its errors translated. |
| D-9 | Text from a question file reaches the page only as text nodes. Nothing uses `innerHTML` or similar. | NF-5: the text is never interpreted as HTML. D-3 is the second barrier. |
| D-10 | Confirmations (TQ-13, TQ-18) use the browser's `<dialog>` element. Leaving the page (TQ-14) uses the `beforeunload` event, whose text the browser sets. | `<dialog>` keeps the keyboard focus inside and closes with Esc without extra code (NF-10). `beforeunload` is the only way to ask before a page closes. |
| D-11 | Every text the app shows is in one file, `src/ui/text.ts`. | One place to review the wording. The specification fixes only "Choose N". |
| D-12 | There is one light theme. | The specification doesn't ask for themes, and the PC of §3 uses the light mode. A second theme would double the contrast checks of NF-11. |
| D-13 | No linter or formatter. | The compiler's strict mode, D-5 and the tests cover what matters at this size. `typescript-eslint` doesn't support TypeScript 7 yet: it needs a version below 6.1. |
| D-14 | The project has the MIT licence, in `LICENSE`, with `davamix` as the copyright holder. It covers everything in the repository and the released file. Question files aren't part of either. | The user wants anyone to be able to reuse it. MIT is short and well known, and asks only to keep its notice. With no dependency at run time (D-4), the released file has no code under another licence. The holder is the GitHub name, because the repository never gets personal data. |

## 2. Architecture

### 2.1 Modules and packages

```
index.html            the page Vite starts from
build/                the build step that makes the single file (D-2, D-3)
scripts/              checks run by hand and in CI
src/
├── core/             pure rules, no DOM (D-5)
│   ├── question-file   the types of a question bank, and the import check
│   ├── draw            the questions of a test and the order of options
│   ├── test-session    selections, navigation, what is available
│   ├── marking         marking a test, and the score
│   └── app-state       the three states and the actions between them
├── ui/               one file per screen, shared controls, text, styles
└── main.ts           connects the core and the screens
tests/
├── fixtures/         the example of specification §4.4, and generated banks
├── core/             Vitest
└── app/              Playwright, on the built file
```

`ui` depends on `core`, and `core` depends on nothing. The names inside a folder are suggestions that each phase's SPEC settles.

### 2.2 Components

| Component | What it does |
|---|---|
| Import check | Takes the file's text, and returns a question bank or the first problem found: the kind of problem, the field, and the question's ID. It checks the JSON first, then `version`, then the rest in the order of the file. |
| Draw | Takes a question bank, a test length and a random source, and returns the test's questions, each with its options in the order to show. |
| Test session | Holds the current question, every selection and whether the final question has been reached. It answers what the screen may offer: first, previous, next, final, finish, and which options can be selected. |
| Marking | Compares each answer with the correct set, and returns the count, the percentage and the failed questions in test order. |
| App state | Is in setup, test or review (rule 7). It keeps the question bank and the test length across tests (TQ-13, RV-8), and refuses an action that isn't available. |
| Screens | Main, test and review. Each draws its part of the state and turns clicks and keys into actions. They hold no rules. |
| File reading | Reads the file the user chose as UTF-8 text and passes it to the import check. It is in `ui`, because it needs the browser. |

### 2.3 Flow

```mermaid
flowchart LR
    F[Chosen file] -->|text| I[Import check]
    I -->|question bank| S[App state]
    I -->|first problem| M[Message on the main screen]
    S -->|draw| S
    S --> V[Screen]
    V -->|action| S
```

Every action goes the same way: the screen sends it, the core returns the new state, and the screen is updated from it. When only the current question's selection changed, the screen updates its controls in place, so the keyboard focus stays where it was (NF-10).

### 2.4 What is available during a test

P2 implements this table and P3 draws it. "Answered" means that exactly N options are selected.

| Action | Available when | From |
|---|---|---|
| First, previous | The current question isn't the first one | TQ-15, TQ-17, TQ-19, TQ-22 |
| Next | The current question is answered and isn't the final one | TQ-7, TQ-12 |
| Final | The final question has been reached in this test, it isn't the current one, and every question before it is answered | TQ-20, TQ-21 |
| Finish | The current question is the final one and is answered | TQ-7, TQ-12 |
| Selecting an option | Single-choice: always. Multi-select: fewer than N are selected | TQ-5, TQ-6 |
| Clearing an option | Multi-select only: always | TQ-5, TQ-6 |

Because of these conditions, a test can be finished only when all its questions are answered. A test of length 1 starts on its final question, so it offers only Finish.

## 3. Security and privacy

- **Data.** The app handles the content of a question file, which is © AWS for the first real one, and the user's answers. Both stay in the page's memory and disappear when it is closed or reloaded (QB-10, NF-3).
- **Never stored or logged.** The app uses no cookies, `localStorage`, `sessionStorage`, IndexedDB, caches or service worker, writes no files, and logs nothing from a question file to the console.
- **Network.** None (NF-2). The policy of D-3 enforces it, and a test checks that the page makes no request.
- **Files.** The app reads only the file the user chooses. It asks for no browser permission.
- **Untrusted input.** A question file is checked before use (QB-4) and shown only as text (D-9).
- **The repository is public.** The `questions` folder is git-ignored (NF-4). A script, `scripts/check-content`, fails when a file under `questions/` is tracked, and, where that folder exists, when a tracked file contains a text from it. It runs before every commit that ends a session, and in CI, where only the first half applies.
- **Dependencies.** None at run time. For development, only these: `typescript`, `vite`, `vitest`, `@playwright/test`, `@axe-core/playwright` and `@types/node`, installed from the lock file with `npm ci`.
- **CI.** The workflow can only read the repository, and uses no secrets.

Anything outside this list needs a plan change first.

## 4. Testing strategy

| Kind | What it covers | Where it runs |
|---|---|---|
| Type check | The whole code in strict mode, and the core without the DOM (D-5) | PC and CI |
| Core tests (Vitest) | Every rule of specification §4.3, its example with its numbers, every "checked" rule of Appendix A, and the table in §2.4 | PC and CI, in Node.js |
| App tests (Playwright) | The built single file, opened from `file://` in the installed Edge: each screen, the whole flow, the keyboard (NF-10), leaving the page (TQ-14), no request and no storage (NF-2, NF-3), widths of 800 and 2560 pixels (NF-8), long texts (NF-6), and contrast with axe (NF-11) | PC and CI |
| Speed | NF-9, with a generated bank of 250 questions | The PC of specification §3 counts; CI only reports |
| By hand | The real question file, against the counts of specification A.6, and a whole test by double-clicking the file | The PC of specification §3, by the user |

- **The built file is what counts.** App tests never run on Vite's development server, because a page behaves differently there than from `file://` (D-1).
- **Test data** is the example of specification §4.4, or content generated from it. No test uses the real question file.
- **No test hooks in the app.** App tests recognise a question by its stem, and look up its answer in the fixture, so the app needs no seed or debug mode.
- **Tests that can fail.** A new test that passes on its first run is shown able to fail, with the `deliberate-bugs` skill. The handover records each bug and the tests that caught it.
- **CI** runs the type check, the core tests, the build, the app tests and `check-content`, on pull requests and on pushes to `main`.

## 5. Phases

### 5.1 Overview

Every phase of every release, in one table. A release adds its phases at the end, numbered on from the last one.

| Phase | Name | Folder | Release | Depends on | Status |
|---|---|---|---|---|---|
| P1 | Project foundation | `docs/phases/P1-foundation/` | 1.0 | — | Done |
| P2 | Core rules | `docs/phases/P2-core-rules/` | 1.0 | P1 | Done |
| P3 | Screens | `docs/phases/P3-screens/` | 1.0 | P2 | Done |
| P4 | Acceptance and release 1.0 | `docs/phases/P4-release/` | 1.0 | P3 | In progress |

```mermaid
flowchart LR
    P1["P1 Foundation"] --> P2["P2 Core rules"]
    P2 --> P3["P3 Screens"]
    P3 --> P4["P4 Acceptance and release 1.0"]
```

**Running phases in parallel:** none. The project is small, each phase builds on the one before, and the user confirms the start of each phase (§6.1). So the critical path is all four phases. The riskiest is P2, because a mistake in its rules gives a wrong score that looks right.

### 5.2 Phase details

The summaries below are the source for each phase's own SPEC.md, which expands them.

#### P1 — Project foundation

- **Goal:** an empty app that builds into one HTML file, opens from disk in Edge, and is tested in CI.
- **Covers:** NF-1, NF-2, NF-4, NF-7, NF-13.
- **Scope:**
  - The npm package, with pinned versions, the strict type check, and the core compiled without the DOM (D-5).
  - The build step for the single file and its security policy (D-1 to D-3).
  - A page with the app's name, the folders of §2.1, and the text and style files.
  - Vitest and Playwright running on the installed Edge, with a first test of each kind: the built file opens from `file://`, its script runs, it makes no request, and an injected script is refused.
  - A measurement for P3: whether `beforeunload` asks for confirmation on a `file://` page when it is closed, reloaded or left with Back (TQ-14).
  - The fixture of specification §4.4, complete, with its explanations.
  - `scripts/check-content` (§3), and the CI workflow.
  - CLAUDE.md's Commands, Checks, Code structure and Conventions.
- **Done when:** CI passes on the pull request, and the user opens the built file with a double-click and sees the page.

#### P2 — Core rules

- **Goal:** every rule of the specification as pure code, tested, with the interfaces P3 draws.
- **Covers:** QB-2 to QB-7, TS-2 to TS-4, TQ-5 to TQ-7, TQ-12, TQ-13, TQ-15 to TQ-17, TQ-19 to TQ-21, RV-1, RV-2, RV-8: their rules, without a screen.
- **Scope:**
  - The types of a question bank, and the import check with every "checked" rule of Appendix A.
  - The draw and the order of options, with a random source as a parameter (D-7).
  - The test length: its range and its default.
  - The test session: selections, navigation and the table of §2.4.
  - Marking, the score and the failed questions.
  - The app state with its three states and its actions.
- **Done when:** the core tests cover each rule and each row of §2.4, the example of specification §4.4 gives its numbers (3 of 4, 75%), and deliberate bugs in each module are caught.

#### P3 — Screens

- **Goal:** the whole app, usable from the import to the review.
- **Covers:** QB-1, QB-3 to QB-10, every TS, TQ and RV requirement, NF-3, NF-5, NF-6, NF-8, NF-10 to NF-12.
- **Scope:**
  - Main screen: importing a file, the message for a refused one, the course's details and notice, the test length, and starting. Choosing the same file again imports it again.
  - Test screen: the question with "Choose N", radio buttons or checkboxes, the position, the four navigation actions, finishing and abandoning with confirmation, and the warning when leaving the page.
  - Review screen: the score, the failed questions with the correct options, the user's own, the explanations and the source, the message when none failed, and the new test.
  - Keyboard use and focus, contrast, long texts, and window widths from 800 to 2560 pixels.
- **Done when:** the app tests pass on the built file, including the example of specification §4.4 from start to end, and the user has done a short test with the real question file.

#### P4 — Acceptance and release 1.0

- **Goal:** every requirement checked on the real PC, and 1.0 released.
- **Covers:** every requirement, for its acceptance; NF-9 first measured here.
- **Scope:**
  - The speed of NF-9, measured on the PC, and what is needed to meet it.
  - `ACCEPTANCE.md`: how each requirement was checked, and the result. It includes the import of the real file against the counts of specification A.6, and the scenario of the brief: import, choose the number of questions, answer to the end, and see the score with the failed questions.
  - The README's instructions: getting the file, opening it and importing questions.
  - The licence (D-14).
  - CLAUDE.md's Release section, with the version set in `package.json` and written into the page by the build.
  - The release, with the `release` skill and the user's go-ahead (PQ-3).
- **Done when:** every requirement has a passing result in `ACCEPTANCE.md`, §5.4 has no open item, and 1.0.0 is published and opens on the PC from its download.

### 5.3 Requirement coverage

Every requirement in the specification is assigned to at least one phase. P4 also checks all of them, for the acceptance record.

| Requirements | Phases |
|---|---|
| `QB-1`, `QB-8`–`QB-10` | P3 |
| `QB-2` | P2 |
| `QB-3`–`QB-7` | P2 (the check and the bank), P3 (the messages and the import) |
| `TS-1`, `TS-5` | P3 |
| `TS-2`–`TS-4` | P2 (range, default and draw), P3 (the controls) |
| `TQ-1`–`TQ-4`, `TQ-9`–`TQ-11`, `TQ-14`, `TQ-18`, `TQ-22` | P3 (for TQ-14, P1 measures how Edge behaves) |
| `TQ-5`–`TQ-7`, `TQ-12`, `TQ-13`, `TQ-15`–`TQ-17`, `TQ-19`–`TQ-21` | P2 (what is available, and what it does), P3 (the controls) |
| `RV-1`, `RV-2`, `RV-8` | P2 (marking, score, failed questions, what is kept), P3 (the screen) |
| `RV-3`–`RV-7` | P3 |
| `NF-1`, `NF-2`, `NF-4`, `NF-7`, `NF-13` | P1 (the file, its policy and the checks), then kept by every phase |
| `NF-3`, `NF-5`, `NF-6`, `NF-8`, `NF-10`–`NF-12` | P3 |
| `NF-9` | P4 |

### 5.4 Pending wiring

Connections between phases left for later. `phase-close` adds each phase's items and marks those it completes; `phase-docs` gives a phase the items that are for it.

| ID | From | For | What | Status |
|---|---|---|---|---|

## 6. Working method

This project follows [phase-kit](https://github.com/davamix/phase-kit), contract 1: its CONTRACT.md defines the phase documents, the phase lifecycle, the git workflow, the review gates, the pending-wiring register and releases. CLAUDE.md sets which review gates are on.

### 6.1 Project rules

- **Confirmation between phases.** Claude stops and asks before any work on the next phase, its documents included. The user asked for it in the brief.
- **App checks count only on the built file, opened from `file://` in Edge.** Other ways of opening it behave differently (D-1).
- **No real question content in the repository.** `scripts/check-content` runs before each session's last commit (§3). The repository is public, and the content is not ours to publish.

## 7. Skills and context

CLAUDE.md, loaded in every session, holds what every session needs. The kit's skills run the process. The project's own skills, in `.claude/skills/`, hold the procedures later phases repeat and the knowledge one kind of task needs; `phase-close` proposes them after each phase.

None is planned from the start: npm scripts build and test the app, and Playwright drives Edge.

| ID | Skill | What it does | Status |
|---|---|---|---|

## 8. Open questions

| # | Question | Draft assumption |
|---|---|---|

### 8.1 Answered questions

| # | Question | Decision |
|---|---|---|
| PQ-1 | UI framework | None: plain TypeScript and the browser's DOM (D-4). |
| PQ-2 | Phases for the screens | One: P3 builds the three screens. |
| PQ-3 | Publishing 1.0 | As a GitHub release in the public repository, with the single HTML file to download and no questions in it (P4). |

## 9. Change log

| Version | Date | Changes |
|---|---|---|
| 0.1 | 2026-12-07 | First draft, based on specification v0.4. |
| 0.2 | 2026-12-07 | First review: PQ-1 to PQ-3 answered as drafted. The plan is agreed. |
| 0.3 | 2026-12-08 | From the P4 spec review (P4 Q2): added D-14, the MIT licence, which P4 adds. Based on specification v0.6, whose changes since v0.4 needed none here. |
