# exam-practice-simulator: guide for Claude Code

A web application for practising a certification exam: the user imports a JSON file with a course's questions, chooses how many questions the test has, answers them one by one, and sees the score and the failed questions' correct answers only at the end. It is for one person's own use, and runs locally in the browser on their Windows PC. It stores nothing between visits. Stack: TypeScript without a UI framework, built with Vite into one HTML file that opens from disk; Vitest and Playwright (on Edge) for tests.

**Status:** specification and plan agreed; 1.0 is being built. The phases' status is in plan §5.1.

## Process

- **Kit:** phase-kit, contract 1. Its CONTRACT.md defines the documents, IDs, statuses, git rules and review gates.
- **Review gates:** spec, plan, phase-spec, pr
- **Between phases:** stop and ask for the user's confirmation before starting any work on the next phase, its documents included.
- **This file's budget:** 12 KB. It is loaded in every session, so it holds only what every session needs; a lesson for one layer or a few phases goes into a project skill in `.claude/skills/`.
- **Documents:** `docs/SPECIFICATION.md` (what; requirements `XX-n`, questions `Qn`), `docs/IMPLEMENTATION_PLAN.md` (how; decisions `D-n`, phases `PN` and their status in §5.1, pending wiring `W-n`), and one folder per phase, `docs/phases/PN-<name>/`, with its `SPEC.md` and `HANDOVER.md`.
- **Working on a phase:** read only its HANDOVER.md and SPEC.md (skill `phase-kit:phase-start`). Each HANDOVER.md starts with a prompt that starts or continues the phase.
- **Precedence:** specification, then plan, then phase SPEC. Fix the higher document first, then let the change flow down.

## Skills

The kit's skills, as `phase-kit:<name>`: `project-init`, `doc-review`, `plan-draft`, `phase-docs`, `phase-start`, `handover`, `phase-close`, `deliberate-bugs`, `release`.

This project's own skills, in `.claude/skills/` (plan §7):

- None yet.

## Commands

Filled in by P1.

| Task | Command |
|---|---|

## Checks

What the `handover` skill runs at the end of a session, in this order, and when. Filled in by P1.

1. 

## Phase rules

Rules `phase-docs` applies when it writes a phase's SPEC.md, on top of the kit's: which device a check counts on, what must be measured before a design relies on it, how a screen's layout is checked.

- None yet.

## Code structure

Filled in by P1, then kept current by each phase: the modules and packages, and where things live, one line each. The detail is in the phases' SPEC.md.

## Conventions

The rules every change follows: style, user-facing text, time, logging, tests. Filled in by P1.

## Release

How a release is built and checked, for the `release` skill. Filled in by the first release's last phase.

- **Version:** where it is set, and how it is raised.
- **Build:** the command, and the artifact it makes.
- **Checks:** what proves the artifact is right (signature, contents, size).
- **Install or upgrade check:** how the release is tried over the previous one.

## Environment

- **OS and shell:** Windows 11 Pro; PowerShell 7, with Git Bash also available.
- **Python:** `python` (3.12). `python3` is a Store shortcut. The kit's scripts need Python 3.9 or later.
- **GitHub CLI:** `gh`, signed in as davamix.
- **Tools:** Node.js 24.18 and npm 12.0, both on PATH. The browser is Microsoft Edge 158.
- **Question file:** `questions/AWS Cloud Practitioner Essentials.json`, git-ignored, for checks by hand only. Specification A.6 has its counts.

## Git

- The repository is public: https://github.com/davamix/exam-practice-simulator.
- **Never commit real question content.** It is © AWS and only for personal study: `questions/` stays git-ignored, and no stem, option or explanation from it goes into code, tests, documents, screenshots, commits or pull requests.
- Never commit personal data or secrets: names, addresses, device serial numbers, keys, passwords, local configuration. Examples and test data use specification §4.4.
- `main` always builds. Each phase is built on `phase/pN-<name>` and merged through a pull request with green CI.
- Specification, plan and phase SPEC versions, phase status changes and the pending-wiring register go straight to `main`. HANDOVER.md updates go on the phase branch.
- Tag and release only with the user's go-ahead.
