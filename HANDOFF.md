# HANDOFF (newest first)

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
