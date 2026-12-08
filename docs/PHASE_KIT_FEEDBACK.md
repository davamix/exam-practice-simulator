# phase-kit feedback

Problems found in [phase-kit](https://github.com/davamix/phase-kit) while building this project, the first one to test it. It is for whoever works on the kit, so each item stands on its own: what happened, why, and a suggested change.

- **Kit version:** 0.1.0, contract 1, commit `deb130c`.
- **Environment:** Windows 11, VS Code, Git Bash and PowerShell 7, Python 3.12, WSL without a usable distribution.
- **Covers:** every skill, from the brief to the release of 1.0.0. **Not used:** parallel phases, and a second release.
- **Are a phase's documents enough on their own?** In P2, P3 and P4, yes: a new session built each phase from its SPEC.md and HANDOVER.md. P2's and P4's SPEC didn't change. P3's got two small corrections, with "SPEC change during implementation", which worked as written. P1 couldn't show it, because the session that wrote its documents also built it.

New problems are added as they are found, with the next `KF-n`.

## Summary

| ID | Severity | Where | Problem |
|---|---|---|---|
| KF-1 | High | `deliberate_bugs.py` | On Windows it can start WSL instead of Git Bash, and no test runs |
| KF-2 | High | `deliberate_bugs.py` | A command that always fails counts as catching every bug |
| KF-3 | High | `deliberate_bugs.py` | A report from the previous run can be credited to the next bug |
| KF-4 | Medium | `deliberate_bugs.py` | It exits 0 even when nothing was caught or applied |
| KF-5 | Medium | `handover` | The pull request's links lead to the wrong page |
| KF-6 | Medium | `handover`, SPEC template | Unclear whether the user's manual checks come before or after the pull request |
| KF-7 | Medium | `phase-docs`, `phase-close` | No step for a SPEC question that a measurement answers |
| KF-8 | Medium | `doc-review`, `plan-draft`, `phase-close` | The README's status goes out of date |
| KF-9 | Medium | `phase-close`, contract §9 | Feedback for the kit is collected only at a phase's close, and only as issues |
| KF-20 | Medium | `deliberate_bugs.py` | A test file that doesn't load counts as a caught bug |
| KF-22 | Medium | `deliberate_bugs.py`, `deliberate-bugs` | A test that fails for another reason, such as a timeout, counts as catching the bug |
| KF-23 | Medium | `handover`, `phase-close`, `release` | Nothing says when a release's last phase is closed, since its release comes after the merge |
| KF-24 | Medium | `release` | No step for a change that the user asks for when they see the release notes |
| KF-10 | Low | The kit's repository, `project-init` | No `.gitattributes`, so line endings change on Windows |
| KF-11 | Low | `deliberate_bugs.py` | Vitest's and Playwright's test names start with "ts" |
| KF-12 | Low | `deliberate-bugs` | A bug that the compiler must catch can't count as caught |
| KF-13 | Low | `phase-docs` | Unclear version when a SPEC is agreed without changes |
| KF-14 | Low | Specification template | It links to the plan before the plan exists |
| KF-15 | Low | Brief template, `project-init` | The "Repository" section is easy to misread, and is asked about twice |
| KF-16 | Low | README, `project-init` | "Stop before each phase" doesn't map clearly to a gate |
| KF-17 | Low | README | Adding the marketplace looks like installing the plugin |
| KF-19 | Low | `phase-docs` | It doesn't read an earlier phase's SPEC, which has decisions and notes for later phases |
| KF-21 | Low | HANDOVER template | The prompt talks about the `deviation` gate as if it were on |
| KF-18 | Idea | The whole process | A lot of process for a small project |

KF-1 to KF-4 and KF-11 have a patch that was tried: see [the appendix](#appendix-patch-for-deliberate_bugspy).

## High

### KF-1: `deliberate_bugs.py` can start WSL instead of Git Bash

- **What happened:** every bug was reported as `failed with no failing test found (… a compile error?)`. No test had run. Each log had only `WSL ERROR: CreateProcessCommon: execvpe(/bin/bash) failed`.
- **Cause:** line 199 runs `["bash", "-c", …]`. Windows looks in `System32` before `PATH`, and finds WSL's `bash.exe` there, even when the script is started from Git Bash. On a PC with a working WSL distribution, the tests would probably run inside Linux, with other tools; this wasn't tried.
- **Suggested change:** on Windows, use the Git Bash next to git: `git --exec-path`, three folders up, then `bin/bash.exe`. `shutil.which("bash")` isn't enough: it finds Git Bash from Git Bash, but WSL from PowerShell.
- **Also affected:** `handover` says to run `bash "…/wait_ci.sh"`. From PowerShell, `bash` is WSL here too. It worked from the Bash tool. The skill could say to use that tool.

### KF-2: a command that always fails counts as catching every bug

- **What happened:** found while looking into KF-1, and reproduced: with a command that prints a failing test and exits 1 whatever the code, the result is `caught 2 of 2`.
- **Cause:** the command never runs without a bug first, so nothing shows that the tests pass on the correct code.
- **Why it matters:** the tool exists to prove that tests can fail. A broken setup, or a test that was already failing, looks like a perfect result.
- **Suggested change:** run the command once before the first bug, and stop if it fails. This would also have shown KF-1 at once.

### KF-3: a report from the previous run can be credited to the next bug

- **What happened:** a bug that only the type check could catch was reported as `caught by … doesn't change its input`, a test that didn't run. The name came from the previous run's report.
- **Cause:** `started = time.time() - 1` accepts reports up to one second older than the run. Vitest finishes in less than a second, so the last report is often that recent. If the next bug fails without writing a report, such as one that doesn't compile, it counts as caught.
- **Suggested change:** note each report's modification time and size before the run, and read only the ones that are new or changed.

## Medium

### KF-4: the runner exits 0 whatever the result

- **What happened:** the exit code was 0 with `caught 0 of 4`, and also when no bug could be applied.
- **Suggested change:** exit 1 unless every bug was caught.

### KF-5: the pull request's links lead to the wrong page

- **What happened:** the template in `handover` links to `docs/IMPLEMENTATION_PLAN.md`, `SPEC.md` and `HANDOVER.md` with relative paths. GitHub doesn't resolve those against the repository in a pull request. From this project's pull request, the plan's link would lead to GitHub's page for opening a new pull request. The pull requests of workout-timer have the same links, for example its #8.
- **It happened again in P4:** the session followed the template, and the links were corrected only after the merge. A workaround written only in this document isn't enough, so CLAUDE.md now has it too.
- **Suggested change:** use full addresses, `https://github.com/<owner>/<repo>/blob/<branch>/docs/…`. With the phase's branch, they show the handover as it is in the pull request, but stop working if the branch is deleted.

### KF-6: do the user's manual checks come before or after the pull request?

- **What happened:** SPEC template §8 has the criterion "The manual checks pass on the devices they name", and `handover` opens the pull request only when every criterion passes, except those that need the pull request. But its template also has "Left for the reviewer: `- [ ] <manual check>`". In P1 only the user could do one of the checks, so Claude had to choose: it stopped and asked before opening the pull request.
- **Suggested change:** say which it is. For example, in SPEC §6.2 each check names who does it and when: before the pull request, or during its review.

### KF-7: no step for a SPEC question that a measurement answers

- **What happened:** following "Measure first", P1's SPEC had a question (Q1) with an assumption, and a task to measure it. The measurement confirmed the assumption. Nothing says what to do then: "SPEC change during implementation" covers only contradictions, and `phase-close` doesn't mention open questions. `check_docs.py` doesn't notice a question that is still open when its phase is `Done`. The same happened in P3, with Q4, and in P4, with Q3 and Q4.
- **Suggested change:** a step in `phase-close` that moves answered questions to §9.1, without a new version, and a check for open questions in a `Done` phase.

### KF-8: the README's status goes out of date

- **What happened:** `project-init` writes a README with the status "specification draft", and a link to the plan "once it exists". No other skill mentions the README. In this project it was updated by hand three times: with the plan's first draft, when the plan was agreed, and in P1.
- **Suggested change:** either the skills that change CLAUDE.md's status line also change the README's, or the README has no status and links to plan §5.1.

### KF-9: feedback for the kit is collected only at a phase's close, and only as issues

- **What happened:** problems turn up in every skill, from the first one on, but only `phase-close` asks for them. By then they have to be remembered. The only destination is a GitHub issue for each. For this project, the user asked for a document instead.
- **Suggested change:** give feedback a place in the contract, such as a file like this one that any skill can add to when it finds something. `phase-close` then reviews it, and offers to file issues.

### KF-20: a test file that doesn't load counts as a caught bug

- **What happened:** 6 of 42 bugs were reported as `caught by test-session.test.ts > tests/core/test-session.test.ts`. No test had run: the bug made the file's own setup code throw while Vitest loaded it. It was noticed only by reading the names, because the total said `caught 42 of 42`. The setup was moved into the tests, and named tests then caught all six.
- **Cause:** Vitest reports a file that doesn't load as one failed test, with the file's path as both `classname` and `name`. The script already leaves out pytest's version of this, the message `collection failure`, but not Vitest's.
- **Suggested change:** leave out a failed case whose `name` equals its `classname`, so the bug is reported as `failed with no failing test found`. In the skill, say that a test's setup belongs inside the test. The appendix's patch doesn't cover this.

### KF-22: a test that fails for another reason counts as catching the bug

- **What happened:** P3's app tests run in a browser, and 4 of 28 bugs were credited to tests that had nothing to do with them. A click had hung for longer than the short wait set for these runs, on a busy PC. One of the four had no other failure, so nothing had shown yet that a test catches it. The total said `caught 28 of 28`. It was noticed only because the names didn't fit the bugs. With longer waits, the right tests caught all four.
- **Cause:** the script looks only at which tests failed. The run without a bug doesn't help: it passes most of the time.
- **Suggested change:** print the first line of each failure next to the test's name, so a timeout stands out from a failed assertion. In the skill, say to check that each name fits its bug, and what to do with slow tests: normal waits, fewer at a time.

### KF-23: when is a release's last phase closed?

- **What happened:** found while writing the documents of P4, this project's first release. Contract §7 says that the last phase "ends with the `release` skill", and this plan counts the published release in what makes P4 done. But `release` works only on a merged `main`, and the skills around the merge don't mention it:
  - `handover` opens the pull request when every done criterion passes, "apart from those that need the pull request itself". A criterion about the release needs the merge.
  - `phase-close` runs once the pull request is merged, and ticks every criterion. Followed as written, it marks the phase `Done` before anything is released.
  - `phase-start`, in a new session after the merge, switches back to the phase's branch.
- **What was done here:** P4's SPEC has the release as its own task after the merge, its done criteria in two groups, and `phase-close` after the release. The handover's prompt says to stay on `main`. That order worked: pull request, merge, `release`, the user's check of the download, `phase-close`.
- **Suggested change:** say the order in contract §7: pull request, merge, `release`, `phase-close`. In `phase-close`, for a release's last phase, check that the release is published before marking it `Done`. In the SPEC template, a second group of done criteria for what comes after the merge.
- **Also:** no skill says where the template of `ACCEPTANCE.md` is. A session that builds the phase reads only its two documents, so `phase-docs` should name the template in the SPEC of a release's last phase.

### KF-24: a change asked for at the release notes

- **What happened:** in P4's release, `release` showed the notes, and the user agreed, but first wanted a link added to the README. The notes link to the README at the tag, so the change had to be in the tagged commit.
- **Cause:** step 4 expects either "publish" or other notes. The build, its hash and the commit to tag are already fixed by then, and the skill doesn't say how to change the repository at that moment, or which steps to repeat.
- **What was done here:** a second pull request from the phase's branch, for the user to merge, because contract §6 sends a README change through one. After it, the skill started again at step 1, on the new commit. The notes weren't shown a second time: the user had agreed to them, they hadn't changed, and the artifact had the same hash.
- **Suggested change:** in step 4, a third answer, "change something in the repository first". It goes through a pull request, and then the skill starts again at step 1, with the new commit. Say when the user's agreement still counts: the same notes, and the same artifact hash.

## Low

### KF-10: no `.gitattributes`, so line endings change on Windows

- **What happened:** Git for Windows is often set to convert line endings (`core.autocrlf=true`). The kit's repository has no `.gitattributes`, so its three scripts were installed with Windows line endings, `wait_ci.sh` included. It still ran in Git Bash, but a shell script with those endings isn't safe in general. In this project, every commit until P1 gave warnings that LF would be replaced by CRLF.
- **Suggested change:** add `* text=auto eol=lf` as `.gitattributes` to the kit, and have `project-init` write the same file next to `.gitignore`.

### KF-11: Vitest's and Playwright's test names start with "ts"

- **What happened:** results read `caught by ts > shuffle > …`. The script keeps what follows the last dot of the report's `classname`, which suits Java classes. Vitest puts the test file's path there (`tests/core/shuffle.test.ts`) and Playwright its name (`foundation.spec.ts`), so both become `ts`. Vitest's console output isn't recognised either, so a JUnit report is needed.
- **Suggested change:** when `classname` has a slash, or ends like a test file (`.test.ts`, `.spec.ts`), keep the file's name. In the skill, give the options that write a report for common runners. For Vitest: `--reporter=junit --outputFile.junit=<file>`.

### KF-12: a bug that the compiler must catch can't count as caught

- **What happened:** this project's core is compiled without the browser's types, so that using the browser there is an error. To prove it, the deliberate bug must fail to compile. The runner reports that as `failed with no failing test found`, and doesn't count it.
- **Suggested change:** an option for commands without tests, such as `--by-exit-code`, where a failing command is a caught bug. It is only safe together with KF-2's first run.

### KF-13: unclear version when a SPEC is agreed without changes

- **What happened:** with the `phase-spec` gate off, `phase-docs` goes from `Draft v0.1` to `Ready v0.2`. With the gate on, and a user who agrees without changes, it doesn't say. P1 became `Ready v0.1`.
- **Suggested change:** say that agreeing without changes keeps the version.

### KF-14: the specification links to the plan before it exists

- **What happened:** the template's introduction links to `IMPLEMENTATION_PLAN.md`, which `plan-draft` writes later. In a public repository the link is broken until then. Here it was written as plain text, and turned into a link with the plan.
- **Suggested change:** plain text in the template, and a step in `plan-draft` that adds the link.

### KF-15: the brief's "Repository" section is easy to misread

- **What happened:** the template asks for "Its name, and whether it is public. Earlier projects to borrow from." This project's brief had the kit's own address there, so it wasn't clear where the new project should live. Claude asked. Pushing to that address would have put the project in the kit's repository.
- **Suggested change:** show an example in the template: "`my-project`, public, to be created". In `project-init`, never take the kit's repository as the project's.
- **Also:** `project-init` asks whether the repository is public in step 2, and again in step 8 when it offers to create it. One question in step 2 can cover both.

### KF-16: "stop before each phase" doesn't map clearly to a gate

- **What happened:** the brief asked Claude to stop and ask before each new phase. The closest gate is `phase-spec`, but the README describes it as a stop "after each phase SPEC, before implementing it". That it also waits before writing the next SPEC is only in contract §5, under "Moving on". To be safe, this project's CLAUDE.md has a line of its own, "Between phases".
- **Suggested change:** say in the README's table that `phase-spec` also stops between phases, or add a gate for it.

### KF-17: adding the marketplace looks like installing the plugin

- **What happened:** the marketplace had been added on this PC, but the plugin wasn't installed, so "Start a new project with phase-kit" found no skill. Claude followed the kit from the marketplace's copy and installed it. The skills appeared only after VS Code was restarted.
- **Suggested change:** end the README's "Install" section with a check: start a new session, type `/phase-kit`, and see the skills listed.

### KF-19: `phase-docs` doesn't read an earlier phase's SPEC

- **What happened:** step 4 collects lessons from three sections of the earlier phases' HANDOVER.md. P1's decisions P1-D1 to P1-D5 are in its SPEC.md §4.5 instead, as contract §3 says for decisions taken while writing it. Two of them matter to P2: `shuffle` already exists for its draw (P1-D2), and how files import each other (P1-D3). They were found only because Claude also read P1's SPEC.
- **Again in P3:** four things it needs from P2 were in none of those sections, and not in §4.5 either. A file that the browser can't read was left to P3 in SPEC §3, "Out of scope". The BOM at the start of a file and the random numbers of the example's draw were in SPEC §4.3. That Playwright can load the test data was in the handover's session log.
- **Suggested change:** add SPEC.md §3 "Out of scope" and §4.5 to the sections that step 4 reads, and have it search both documents for the new phase's ID. Or have `phase-close` collect what a phase leaves for a later one in a single place, such as a "For later phases" section in the handover.

### KF-21: the handover's prompt talks about the `deviation` gate as if it were on

- **What happened:** the prompt says "follow the review gates in CLAUDE.md: with the deviation gate on, stop and ask me before changing course". This project's gates don't include `deviation`. The sentence can be read as "if it is on", or as the user saying that it is on, and the contract lets a prompt change the gates for its session. The same goes for "with the pr gate on".
- **Suggested change:** "if the deviation gate is on", or have `phase-docs` write the prompt for the gates the project has.

## Ideas

### KF-18: a lot of process for a small project

This app has three screens and no server. Counted when P1's pull request was opened:

| What | Amount |
|---|---|
| Commits on `main` before the first line of code | 9 |
| Lines in the documents, CLAUDE.md and the README | 1,444 |
| Lines of code | 241, and 297 of tests |

The review rounds did improve the app: the navigation during a test came from them. These steps added little:

- **Two commits for "P1 is ready, start it":** one sets `Ready`, the next `In progress`. When the user says both at once, one is enough.
- **CI runs twice for each pull request:** it is opened before the handover is updated, so that the handover can have its number. The second run's result is then never recorded. The handover could link to the pull request's checks instead of stating their result.
- **No lighter path:** for a small project, `plan-draft` could offer to put the phases' SPECs in the plan, or a shorter SPEC template.

## What worked well

- `check_docs.py` ran after every document change, with no false error.
- `wait_ci.sh` waited for the right commit and reported its result correctly.
- Draft assumptions made reviews quick: seven questions and 29 proposals were agreed with one sentence.
- Deliberate bugs were worth it: one of 30 wasn't caught, and showed a real gap in the tests of the content check.

## Appendix: patch for `deliberate_bugs.py`

It covers KF-1 to KF-4 and KF-11. It was tried on a copy of the script, on Windows 11, from Git Bash and from PowerShell, with the cases above and with this project's tests. It wasn't tried on Linux or macOS. It applies to the file with LF line endings.

To use it in this project until the kit has the fix, make a patched copy outside the repository. From the project's root, in Git Bash, with `<kit>` the installed plugin's folder and `<scratch>` the session's scratch folder:

```bash
mkdir -p <scratch>/plugins/phase-kit/scripts
tr -d '\r' < <kit>/scripts/deliberate_bugs.py > <scratch>/plugins/phase-kit/scripts/deliberate_bugs.py
sed -n '/^```diff$/,/^```$/p' docs/PHASE_KIT_FEEDBACK.md | sed '1d;$d' | patch -d <scratch> -p1
```

```diff
--- a/plugins/phase-kit/scripts/deliberate_bugs.py
+++ b/plugins/phase-kit/scripts/deliberate_bugs.py
@@ -21,7 +21,6 @@
 import signal
 import subprocess
 import sys
-import time
 import xml.etree.ElementTree as ET
 
 SKIP_DIRS = {".git", "node_modules", ".gradle", ".venv", "venv", "__pycache__", ".idea", ".vs"}
@@ -96,8 +95,19 @@
     return text.encode("utf-8"), None
 
 
-def reports(root, since, globs):
-    """Test report files written since the given time."""
+def bash():
+    """Git Bash on Windows, where a bare "bash" can be WSL's launcher."""
+    if os.name != "nt":
+        return "bash"
+    core = subprocess.run(["git", "--exec-path"], capture_output=True, text=True, check=True).stdout.strip()
+    path = pathlib.Path(core).parents[2] / "bin" / "bash.exe"
+    if not path.is_file():
+        sys.exit(f"deliberate_bugs.py: no Git Bash at {path}")
+    return str(path)
+
+
+def reports(root, before, globs):
+    """Test report files that are new or changed, given the state {path: (mtime, size)} before the run."""
     if globs:
         candidates = [p for g in globs for p in root.glob(g)]
     else:
@@ -108,8 +118,10 @@
     found = []
     for path in candidates:
         try:
-            if path.is_file() and path.stat().st_mtime >= since:
-                found.append(path)
+            if path.is_file():
+                stat = path.stat()
+                if before.get(path) != (stat.st_mtime_ns, stat.st_size):
+                    found.append(path)
         except OSError:
             pass
     return found
@@ -129,7 +141,10 @@
                 problem = case.find("failure") if case.find("failure") is not None else case.find("error")
                 # A test file that doesn't load (pytest's "collection failure") is a compile error, not a caught bug.
                 if problem is not None and not (problem.get("message") or "").startswith("collection failure"):
-                    cls = (case.get("classname") or "").split(".")[-1]
+                    cls = case.get("classname") or ""
+                    # JavaScript runners give the test file here, others a class with its package.
+                    is_file = re.search(r"[\\/]|\.(test|spec)\.\w+$", cls)
+                    cls = re.split(r"[\\/]", cls)[-1] if is_file else cls.split(".")[-1]
                     names.append(f"{cls} > {case.get('name')}" if cls else case.get("name"))
         elif tag == "TestRun":
             for result in root.iter():
@@ -179,6 +194,14 @@
     if hasattr(signal, "SIGTERM"):
         signal.signal(signal.SIGTERM, interrupted)
 
+    shell = bash()
+    baseline = out / "baseline.log"
+    with open(baseline, "w", encoding="utf-8", errors="replace") as log:
+        code = subprocess.run([shell, "-c", args.command], stdin=subprocess.DEVNULL, stdout=log,
+                              stderr=subprocess.STDOUT).returncode
+    if code != 0:
+        sys.exit(f"deliberate_bugs.py: the command fails without any bug (exit {code}): see {baseline}")
+
     caught = 0
     for bug in bugs:
         target = root / bug["file"]
@@ -194,13 +217,13 @@
         (out / f"{bug['id']}.original").write_bytes(original)
         current["file"], current["original"] = target, original
         target.write_bytes(mutated)
-        started = time.time() - 1
+        before = {path: (path.stat().st_mtime_ns, path.stat().st_size) for path in reports(root, {}, args.results)}
         with open(log_path, "w", encoding="utf-8", errors="replace") as log:
-            code = subprocess.run(["bash", "-c", args.command], stdin=subprocess.DEVNULL, stdout=log,
+            code = subprocess.run([shell, "-c", args.command], stdin=subprocess.DEVNULL, stdout=log,
                                   stderr=subprocess.STDOUT).returncode
         state = restore()
         text = log_path.read_text(encoding="utf-8", errors="replace")
-        names = failing_tests(reports(root, started, args.results)) or console_failures(text)
+        names = failing_tests(reports(root, before, args.results)) or console_failures(text)
         if code == 0:
             print(f"{bug['id']}: NOT CAUGHT; {state}", flush=True)
         elif names:
@@ -212,6 +235,7 @@
             sys.exit(f"deliberate_bugs.py: {bug['file']} NOT RESTORED: stopping; its original is {out / (bug['id'] + '.original')}")
         (out / f"{bug['id']}.original").unlink()
     print(f"caught {caught} of {len(bugs)}")
+    sys.exit(0 if caught == len(bugs) else 1)
 
 
 def main():
```
