# Continue here

This file is for whoever picks up the project next (a teammate or a new AI session). Read it before changing anything.

## Where the project stands

- **Overall: 100%** for phases 0 to 6. Phase 7 (the optional `.exe`) was never approved and is not started.
- **Branch:** `main`, pushed to `https://github.com/azaz-source/8086-visual-simulator`.
- **Tags:** `phase-0` to `phase-5`; `v1.0` is tagged only after the owner's final approval.
- **Tests:** 62/62 in `tests/tests.html`, 80/80 in the external UI harness, 49/49 in the external Node engine harness, plus 31/31 Phase 6 checks (examples, flag table, step-to-finish). The two external harnesses are **not** in the repository; the permanent test page is.
- **Open bugs:** none.
- **Known gap:** Firefox could not be installed (the installer requires administrator approval), so the report claims only Chrome 158 and Edge 158. Do not claim Firefox unless it is actually run.

## Read these first, in order

1. `docs/3_AGENTS.md` — the rules: hats, permissions, coding rules, definitions of done.
2. `docs/2_REQUIREMENTS.md` — the 13 instructions, flag rules, test table and exact error messages.
3. `PROGRESS.md` — current percentages and the open owner questions.
4. `TASKS.md` — what is done and what is left.
5. `HANDOFF.md` — the latest note between roles.
6. `CODE_JUSTIFICATION.md` — why every file and function exists, plus the Phase 6 final pass.

## How to check the project in two minutes

1. Double-click `index.html`. Choose **Add two numbers**, press Step three times: AX must end at `0008`.
2. Open `tests/tests.html`: it must print **62 / 62 checks passed** and show no console errors.
3. Try `MOV AX, [BX]` and Step: a red teaching error must appear with line 1.

## What is left

1. Owner says yes, then tag `v1.0` and push: `git tag v1.0 && git push origin v1.0`.
2. Optionally add Roshaan as a GitHub collaborator — the exact username is still needed.
3. Optionally retry the Firefox test with administrator approval, then update report section 7.2 honestly.
4. Phase 7 (`.exe` wrapper) only if the owner approves; do not start it without that.

## Rules that must not be broken

- Plain HTML, CSS and JavaScript only. No frameworks, no CDN, no npm, no ES modules.
- The engine never touches the DOM; the UI never does CPU arithmetic.
- Limits: function ≤ 25 lines, control nesting ≤ 3, file ≤ 300 lines, no duplicated or unused code.
- Every change gets a `CHANGELOG.md` entry and one commit. Update `TASKS.md`, `HANDOFF.md` and `PROGRESS.md` at phase ends.
- Ask the owner before changing scope, the instruction set, the `Sim` contract, or starting stretch features.
- Never claim something works without running it.

## Owner questions still open

1. Submission deadline (needed for the final report header and submission).
2. Exact GitHub username for the second contributor (the owner asked to add "Roshaan").
3. Whether to retry the Firefox test with administrator approval.
4. Whether Phase 7 (the optional `.exe`) is wanted.
5. Approval to tag and publish `v1.0`.
