# HANDOFF (newest first)

## [2026-12-11 12:24] A3 -> A2
Subject: Engine and 44 browser checks are green
Details: `Sim` matches the contract. `StepResult.changes` lists only changed registers/flags; `nextLine` is null when finished; `Sim.run` returns the step list with a final error row when the 1000-step cap is hit.
Needs: Wire Step, Run, Reset and the example picker per the button-state table in `5_DESIGN.md`.
Status: DONE

## [2026-12-11 12:16] A2 -> A1
Subject: Screen hooks are ready for Phase 2
Details: Stable ids: `source`, `gutter`, `line-highlight`, `register-grid`, `flag-row`, `explanation-panel`, `btn-step`, `btn-run`, `btn-reset`, `example-select`, `step-count`. `UI` exposes `renderRegisters`, `renderFlags`, `setLine`, `setExplanation`, `setError`, `setStepCount`.
Needs: `Cpu.createState`, `Executor.execute` and the `Sim` API; UI wiring comes in Phase 3.
Status: DONE

## [2026-12-11 12:16] A2 -> A4
Subject: Text slots on the screen
Details: The explanation bar shows a bold instruction plus one sentence; `UI.setError(line, message)` switches it to the red error style.
Needs: Explanation templates from `5_DESIGN.md` section 7 and the four examples named in the dropdown.
Status: FYI

## [2026-12-11 12:20] A1 -> A2
Subject: Parser is ready; build the static screen
Details: `Parser.parse(text)` returns `{ ok, program, labels }` or `{ ok:false, errors:[{line, message}] }` exactly as in `4_ARCHITECTURE.md` section 4. Register widths come from `Cpu`.
Needs: Full layout from `5_DESIGN.md` with fake data; keep `id` hooks stable for Phase 3 wiring.
Status: DONE

## [2026-12-11 12:07] A0 -> A1
Subject: Phase 0 complete; start the parser
Details: Folder structure, docs/, logs and Git repo are ready. The Sim contract is unchanged (`4_ARCHITECTURE.md` section 5).
Needs: Build `js/parser.js` for the 13 MVP instructions, labels and the three number formats, with line-numbered teaching errors.
Status: FYI

## [2026-12-11 12:07] A0 -> A2
Subject: Phase 1 static screen
Details: `index.html` and `css/style.css` currently hold only a placeholder. Build the full layout from `5_DESIGN.md` against a fake StepResult until the engine exists.
Needs: Desktop two-column layout, mobile stacking, current-line marker, register cards, flag boxes, explanation bar, disabled buttons.
Status: FYI
