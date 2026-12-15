# P4 — Acceptance and release 1.0: Handover

| | |
|---|---|
| **Status** | Done. Merged in pull request [#4](https://github.com/davamix/exam-practice-simulator/pull/4) on 2026-12-08, with [#5](https://github.com/davamix/exam-practice-simulator/pull/5) on the same day. [1.0.0](https://github.com/davamix/exam-practice-simulator/releases/tag/v1.0.0) is published. |
| **Spec** | [SPEC.md](SPEC.md), version v0.2 |
| **Branch** | `phase/p4-release` |
| **Last session** | 2026-12-08 |

This document tracks the phase as it's built. Update it at the end of every session, so the next one can continue from here.

## Prompt to start or continue

Phase done: no prompt needed.

## Current state

Merged into `main`, and [1.0.0](https://github.com/davamix/exam-practice-simulator/releases/tag/v1.0.0) was published on 2026-12-08 with the user's go-ahead, from commit `96ae6b8`, with the tag `v1.0.0`. Its file was downloaded again from GitHub, and has the SHA-256 of `ACCEPTANCE.md` §2: it is the one that passed A1 to A5.

The user then followed the README from its start, downloaded the file with Edge and did a test with `lighthouse.json`. Everything works as expected, the instructions were enough, and neither Edge nor Windows showed a warning. So the README needs no change.

On the released commit, `npm run check` passes on the user's PC: the type check, 292 core, text and tool tests, 73 app tests in Edge 158, and the content check. CI passes too. The content check also finds nothing in the history, the file, the release notes and the descriptions of the pull requests. All 44 deliberate bugs are caught. The app's own code didn't change in this phase.

## Next steps

None for P4. It is the last phase of 1.0, and every phase in the plan is `Done`. A later release starts with the specification (`doc-review`), and then `plan-draft` adds its phases. The ideas for it are in specification §10.

## Tasks

The task IDs come from SPEC.md §7.

| Task | Status | Notes |
|---|---|---|
| T1 | Done | Every assumption of SPEC.md §4.3.2 holds. The results are below. |
| T2 | Done | 7 deliberate bugs, all caught |
| T3 | Done | 10 deliberate bugs, all caught |
| T4 | Done | 25 deliberate bugs, all caught |
| T5 | Done | CLAUDE.md is within its budget |
| T6 | Done | A1 to A5 pass. 2 deliberate bugs, both caught |
| T7 | Done | Published. The download has the right SHA-256, and the user's check of it passes |

## Decisions and deviations

Anything decided during implementation that SPEC.md doesn't say, or that changes it. A change to a requirement goes into SPEC.md, the plan or the specification first. Review: `—` when the decision settles a point SPEC.md left open; `To review` when it was taken with a review gate off, or the user should see it; `Agreed` once they have.

| ID | Date | Decision | Reason | Review |
|---|---|---|---|---|
| P4-D8 | 2026-12-08 | The speed tests keep no trace when they fail. The other app tests still do. | While Playwright records a trace, it copies the page at each action. That would be part of the time measured. | — |
| P4-D9 | 2026-12-08 | The tests of the history are in a file of their own, `check-content-history.test.ts`. They also run the command itself, as a copy in the temporary repository. | Each of them needs a repository, and the tests of `check-content.test.ts` don't. SPEC.md §6.1 had no test of the arguments, or of the failure when there is nothing to compare with. | — |
| P4-D10 | 2026-12-08 | `historyFiles` lists the files of every commit, instead of asking git for every object once. A finding names the first commit that has that version. | Git gives each object with only one of its paths, so a file that was once in `questions/` could be missed if the same content was also in another folder. | — |
| P4-D11 | 2026-12-08 | The keyboard test of `whole-app.spec.ts` also goes to the previous question. | Found while writing the row of NF-10: "every action", but the test only passed over that button, and never pressed it. The app needed no change. | — |
| P4-D12 | 2026-12-08 | The README links to aws-skillbuilder-printable, as the tool that makes question files. It goes through a second pull request from this branch, and the tag goes on the commit that has it. | The user asked for it when they saw the release notes. The notes link to the README at the tag. | Agreed |

## Measurements of T1

In Edge 158.0.4370.61, from `file://`, on 2026-12-08, with throwaway scripts outside the repository. The build is of commit `f5eb33d`.

**Speed (Q3),** in milliseconds, measured as SPEC.md §4.3.1 says. The generated file has 250 questions with the longest texts of NF-6 (1,016,467 bytes), and the real one 248 (440,955 bytes). Each import was on a new page, 10 times; Next was clicked 100 times.

| | Import: median | Import: longest | Next: median | Next: longest |
|---|---|---|---|---|
| Limit | | 1,000 | | 100 |
| Window of 2552 × 1308, generated file | 17 | 39 | 6 | 7 |
| Window of 2552 × 1308, real file | 12 | 13 | 5 | 6 |
| No window, generated file | 16 | 296 | 5 | 7 |
| No window, real file | 11 | 12 | 5 | 7 |

- So Q3 is as assumed: every time is under half of its limit. The 296 ms is a wait of about 300 ms for a frame, soon after Edge starts. It came up in other tries too, with a window and without one, and not in the app's own work.
- The browser's own timing of the click agrees. It leaves out what takes less than 16 ms, so it has nothing for the app as it is. With 20, 50 and 150 ms of extra work in the click, the script measured 22–24, 52–54 and 152–153 ms, and the browser, which rounds to 8 ms, 24–32, 56–64 and 160 ms.

**A file marked as downloaded (Q4).** A copy named `exam-practice-simulator-1.0.0.html`, with `ZoneId=3` in its stream `Zone.Identifier`. Its script and styles work, it imports the example and starts a test, and nothing is written to the console. It is the same with Playwright's options and in an Edge started without them, with a new profile. The double-click is the user's check, A5.

**The same bytes.** Three builds in this folder, and one in a fresh clone in another folder after `npm ci`, have the same SHA-256.

## Known issues

None.

## Pending wiring

Connections to other phases left for later. ID `—` until `phase-close` registers the item in plan §5.4. For: the phase that completes it, or `—` if not chosen yet.

None. This is the last phase of 1.0, so it can't leave any for this release.

| ID | What | For |
|---|---|---|

## For later phases

What this phase leaves for a later one: a decision, a limit, something left out of scope, a pitfall. `handover` adds items as they come up, `phase-close` completes the section, and `phase-docs` reads it when it writes a later phase's documents. For: a phase ID, several (`P4, P5`), or `Any`. What: the knowledge itself, in a sentence or two. Where: the exact place that says more, a file and section, or an ID.

| For | What | Where |
|---|---|---|
| Any | Left out of 1.0: other browsers than Edge, phones, hosting the app on a web address, and a release made by CI, which can only read the repository. | SPEC.md §3, Out of scope |
| Any | NF-9 is measured inside the page, from the event of the user's action to the first frame that shows the result, and every time must be within its limit, not their average (P4-D1). In 1.0 the longest times were 39 ms for an import and 7 ms for Next, apart from a wait of about 300 ms for a frame soon after Edge starts. | SPEC.md §4.3.1, P4-D1; this handover, "Measurements of T1" |
| Any | The speed tests run after all the others, one at a time, because six browsers at a time slow this PC enough to fail them (P4-D2). They keep no trace when they fail, because recording one copies the page at each action (P4-D8). In CI they only print. | SPEC.md §4.3.1, P4-D2, P4-D8 |
| Any | The version is only in `package.json`. The build writes it into `<meta name="version">`, and fails unless it is three numbers with dots; no screen shows it, and the user sees it in the file's name (P4-D3). | SPEC.md §4.3.3, P4-D3 |
| Any | The build gives the same bytes every time, here and in a fresh clone, so the released file is shown to be the accepted one by its SHA-256 (P4-D5). A change that makes two builds differ breaks that check. | P4-D5; this handover, "Measurements of T1" |
| Any | Claude's checks with the real file use throwaway scripts outside the repository that print only numbers, never `playwright test`: the trace of a failed test keeps the page's content. | SPEC.md §2.2 (Pitfalls), §5 |
| Any | `historyFiles` lists the files of every commit, because git gives each object with only one of its paths (P4-D10). Its tests need a git repository of their own, so they are in `check-content-history.test.ts` (P4-D9). | P4-D9, P4-D10 |
| Any | Writing `ACCEPTANCE.md` found a gap: the keyboard test passed over Previous and never pressed it (P4-D11). A release's acceptance reads each named test against the whole requirement. | SPEC.md §4.3.4, P4-D11 |
| Any | A file marked as downloaded (`Zone.Identifier` with `ZoneId=3`) works in Edge, and neither Edge nor Windows warned the user when they downloaded 1.0.0, so the README mentions no warning. | This handover, "Measurements of T1" and "Current state"; SPEC.md §9.1, Q4 |
| Any | The README describes the released version, and has no status line: it went out of date in every phase (P4-D6). | P4-D6 |

## How to verify

`npm run check`, then the checks of SPEC.md §6.2. `ACCEPTANCE.md` has their results.

## Session log

Newest first.

### 2026-12-08 (close)

- Done: the user's check of the download passes, pull requests [#4](https://github.com/davamix/exam-practice-simulator/pull/4) and [#5](https://github.com/davamix/exam-practice-simulator/pull/5) are merged, and the phase is closed. Q3 and Q4 moved to SPEC.md §9.1.
- Skills review: no project skill. CLAUDE.md now says that links in a pull request's description need full addresses. The kit's side is in KF-5, KF-23 and KF-24.

### 2026-12-08 (release)

- Done: T7, except for the user's check of the download. The `release` skill was followed twice: on `adb86be`, up to the release notes, and on `96ae6b8` from the start, after the README's change that the user asked for (KF-24). The notes are the ones that the user saw.
- The links in the description of pull request [#4](https://github.com/davamix/exam-practice-simulator/pull/4) were relative, so they led to the wrong page (KF-5). They are corrected.

### 2026-12-08 (implementation)

- Done: T1 to T6, and the pull request. The user did A5, and everything worked as expected.
- Checks: `npm run check` passes on `c0a32e8`, on the user's PC: the type check, 292 core, text and tool tests, 73 app tests in Edge 158, and the content check, which compared the files with the real question file. Only documents changed after it.
- Documents: SPEC.md and this handover were enough. Of the others, only P1's and P3's change logs and P3's handover were opened, to record the measurements in the same form.
- Left behind: nothing. The throwaway scripts, the folder with the file for A5 and the Edge profiles are deleted. The scripts didn't use the user's own Edge profile.
- Deliberate bugs, by task. Each is caught by a named test:
  - T2, speed (5), in `speed.spec.ts`. 1.2 seconds of work before the import, of waiting before it, and of work after it but before the frame: "importing 250 questions". 150 ms of work when the question changes, and the same before the frame: "showing the next question".
  - T2, the generated file (2), in `fixture.test.ts`. One that always repeats the example, and one whose IDs repeat: "the file of the speed tests".
  - T3, in `single-file.test.ts` (7). No version element, and one before the policy: "puts the policy first". A version that isn't checked, isn't checked from its start or to its end, needs only two numbers, or can be empty: "refuses a version of…", "refuses a version with…" and "refuses an empty version".
  - T3, in `foundation.spec.ts` (3). No element, two of them, and a fixed version instead of the one in `package.json`: "the page has the version of package.json".
  - T4, the history (15), in `check-content-history.test.ts`:
    - Only the current branch, only branches, or only tags: "only on another branch" and "only on another tag".
    - Only the last or the first version of each file, and the newest commit first: "changed later". No deleted files: "that was deleted". No subfolders: most of them.
    - Only the first or the last path of each content: "once in the questions folder". The first wasn't caught until the test also moved the file into the folder.
    - No messages, only their first line, only their last paragraph, or the author with them: "in a commit's message" and "has each version of a file once".
    - Sizes counted in characters instead of bytes: all of them.
  - T4, the command (10), in the same file. The history always or never read, the text printed, and a finding that doesn't fail: "looks at the history only with --history". Only the first file given, or files only with `--history`: "looks at every file given". A missing file or an unknown option ignored: "fails when a file given isn't there". Nothing to compare with that passes, or that always fails: "fails with --history when there is no question file".
  - T6, the keyboard (2), in `whole-app.spec.ts`. Previous that ignores Enter, or that Tab leaves out: "a whole test".

### 2026-12-08 (review)

- Done: the user agreed with Q1 as drafted, and asked for a permissive licence (Q2): MIT. Plan v0.3, SPEC.md v0.2, and the phase is `Ready`.

### 2026-12-08 (documents)

- Done: SPEC.md v0.1 and this handover.
- Notes: the counts of the real file in SPEC.md §2.1 were read again with a throwaway command that printed only numbers, and they match specification A.6. Nothing was measured in Edge: that is T1.
- Kit: nothing says when a release's last phase is closed, because its release comes after the merge. SPEC.md §4.3.5 sets the order, and `docs/PHASE_KIT_FEEDBACK.md` has it as KF-23.
