# Continue here

This file is for whoever picks up the project next (a teammate or a new AI session). Read it before changing anything.

## Where the project stands

- **Overall: 95%.** Phases 0 to 5 are complete; only Phase 6 (final review) and the optional Phase 7 (`.exe`) remain.
- **Branch:** `main`, pushed to `https://github.com/azaz-source/8086-visual-simulator`.
- **Tags:** `phase-0` to `phase-5`. The final tag will be `v1.0` after Phase 6.
- **Tests:** 62/62 in `tests/tests.html`, 80/80 in the external UI harness, 49/49 in the external Node engine harness. The two external harnesses are **not** in the repository; the permanent test page is.
- **Open bugs:** none.
- **Known gap:** Firefox could not be installed (the installer requires administrator approval), so the report claims only Chrome 158 and Edge 158. Do not claim Firefox unless it is actually run.

## Read these first, in order

1. `docs/3_AGENTS.md` — the rules: hats, permissions, coding rules, definitions of done.
2. `docs/2_REQUIREMENTS.md` — the 13 instructions, flag rules, test table and exact error messages.
3. `PROGRESS.md` — current percentages and the open owner questions.
4. `TASKS.md` — what is done and what is left.
5. `HANDOFF.md` — the latest note between roles.
6. `CODE_JUSTIFICATION.md` — why every file and function exists.

## How to check the project in two minutes

1. Double-click `index.html`. Choose **Add two numbers**, press Step three times: AX must end at `0008`.
2. Open `tests/tests.html`: it must print **62 / 62 checks passed** and show no console errors.
3. Try `MOV AX, [BX]` and Step: a red teaching error must appear with line 1.

## What is left (Phase 6)

1. Re-read `1_PRD.md` section 8 (success criteria) and tick each item against the real build.
2. Do the final code audit pass required before Phase 6: comments still true, limits still pass, no unused code. Log it in `CODE_JUSTIFICATION.md`.
3. Run all tests once more in Chrome and Edge.
4. Confirm the report still matches the final behavior (numbers, file sizes, browser claims).
5. Ask the owner for final approval, then tag `v1.0` and push.
6. Ask whether the optional Windows `.exe` (Phase 7) is wanted. Do not start it without approval.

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
4. Whether Phase 7 (the optional `.exe`) is wanted after Phase 6.
