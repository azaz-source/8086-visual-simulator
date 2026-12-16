# TASKS

## TODO
- [ ] P6 A0: owner approval, then tag `v1.0` and push
- [ ] P6 A0: owner decision on the optional Phase 7 `.exe` (not started)

## DOING
- [ ] *(none)*

## DONE
- [x] P6 A3: final audit pass (comments true, no unused code, limits re-measured: max function 24 lines, nesting 2, largest file 300 lines) and all suites re-run
- [x] P6 A3: fixed the last label mismatch (`LOOP addLoop` -> `LOOP addloop`) and re-verified the four examples end to end
- [x] P6 A0: every `1_PRD.md` success criterion checked against the real build; report PDF pages 1, 5 and 12 inspected; sample load + first Step measured at 151 ms + 1 ms
- [x] P5 A4: project report in Markdown + 12-page PDF, four-minute demo script, 20 viva questions, report screenshots
- [x] P5 A3: all four demo scenarios executed in the real UI; MOVE error, ZF/JE jump and LOOP countdown verified
- [x] P5 A0: finished README, report index, `CONTINUE_HERE.md` for the next contributor, phase logs and decisions
- [x] P5 A3: Firefox test attempted; installer needs administrator approval, so Firefox is documented as untested, not claimed
- [x] P4 A3: full seven-question audit of 10 files and 97 functions; 3 duplicate abstractions removed, 2 duplicated blocks merged, 42 missing function comments added — all limits pass, 8 code lines saved
- [x] P4 A3: full retest in Chrome and Edge (Firefox not installed, so not claimed) — 62/62 test-page checks, 80/80 UI checks, 49/49 Node checks, zero console errors at 1280 px and 360 px
- [x] P4 A2: fixed the three accessibility contrast failures found by the audit (flag green 4.96:1, error red 4.80:1, line numbers 6.46:1)
- [x] P4 A3: added 18 permanent checks for number formats, negative immediates and every explanation
- [x] P3 A2: screen connected to `Sim` (Step, Run, Reset, button states, highlights, example picker) — 80/80 UI checks pass, zero console errors
- [x] P2 A1/A4/A3: CPU state, executor and flags, `Sim` API, explanations, four examples, `tests/tests.html` — 44/44 browser checks and 49/49 Node checks pass
- [x] P1 A2: static screen (`index.html`, `css/style.css`, `js/ui.js`) matching `5_DESIGN.md` — 1280 px and 360 px checked, no console errors
- [x] P1 A1: `js/cpu.js` register metadata and `js/parser.js` (13 instructions, labels, numbers, teaching errors) — 26/26 parser checks pass
- [x] P0 A0: folder structure (`4_ARCHITECTURE.md` section 2)
- [x] P0 A0: ten project documents moved into `docs/`
- [x] P0 A0: `TASKS.md`, `HANDOFF.md`, `BUGS.md`, plus working `CHANGELOG.md`, `CODE_JUSTIFICATION.md`, `PROGRESS.md`
- [x] P0 A0: `.gitignore`, `README.md`, placeholder `index.html`, engine/UI stubs, test stub
- [x] P0 A0: Git and GitHub CLI checked; repo created, first commit pushed (C-001)

## BLOCKED
- *(none)*
