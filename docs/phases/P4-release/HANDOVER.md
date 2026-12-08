# P4 — Acceptance and release 1.0: Handover

| | |
|---|---|
| **Status** | In progress: pull request [#4](https://github.com/davamix/exam-practice-simulator/pull/4) is merged, and T7, the release, has started |
| **Spec** | [SPEC.md](SPEC.md), version v0.2 |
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
4. T1 to T6 are done and merged. A second pull request from the same branch adds a link to the README, and I must merge it before the release. After that, stay on main and do T7: the file built there must have the SHA-256 of ACCEPTANCE.md §2. If real question content is found in the git history, stop and ask me. In T7, show me the release notes, and tag and publish only when I say so. Close the phase only after the release. If you need a document other than these two, note it in the handover as a gap.
5. If that pull request isn't merged yet, wait for me to merge it. After the release, record the release and the checks of the download in the handover, straight on main.
```

## Current state

T1 to T6 are done and merged, with pull request [#4](https://github.com/davamix/exam-practice-simulator/pull/4). Every requirement passes, as `ACCEPTANCE.md` says: the automated tests, A1 to A4, and the user's A5, all with the file of its §2.

T7 has started. On `adb86be`, the merge on `main`, `npm run check` and CI pass, the file has the SHA-256 of `ACCEPTANCE.md` §2, and the content check finds nothing in the history, the file, the release notes and the pull requests. GitHub shows the MIT licence.

The user agreed to publish with the release notes that they saw, once the README links to [aws-skillbuilder-printable](https://github.com/davamix/aws-skillbuilder-printable), which makes question files. A second pull request from this branch has that change. 1.0.0 isn't tagged or published yet.

The app's own code didn't change in this phase. It meets both limits of NF-9 as it is (Q3), a file marked as downloaded works in Edge (Q4), and the build gives the same bytes every time.

## Next steps

1. The user merges the second pull request, with the README's link.
2. The steps of the `release` skill again, on the new commit of `main`: the build, its SHA-256 and the content check. Then tag and publish. If the SHA-256 or the release notes aren't the ones that the user agreed to, ask first.
3. The checks after the release (SPEC.md §6.2): Claude compares the published file's SHA-256, and the user downloads the file with Edge and does a short test. If Edge or Windows shows a warning, the README mentions it.
4. The results go into this handover, straight on `main`. Then `phase-close`.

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
| T7 | In progress | The user agreed to publish, after the README's link. Then it needs their check of the download |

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

## How to verify

`npm run check`, then the checks of SPEC.md §6.2. `ACCEPTANCE.md` has their results.

## Session log

Newest first.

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
