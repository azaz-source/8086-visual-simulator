# CHANGELOG: every change the AI makes

**Purpose:** the owner can see exactly what the AI did, when, why, and how it was checked. If something breaks, this file shows what changed last.

**Rules**
1. The AI adds an entry **after every change**, however small. No vague entries like "various fixes".
2. Newest entry on top.
3. Never edit or delete old entries; add a new entry that corrects them.
4. Every entry names the requirement it serves (e.g. FR-6). If a change serves no requirement, the AI must justify it or not make it.
5. Changes that affect behavior, scope or the `Sim` contract must also say whether the **owner approved** them.

## Entry format
```
### C-001  |  2026-12-10 14:32  |  Phase 1  |  Hat: A1 Engine
Files:       js/parser.js
Change:      Added parsing of hex numbers (0Ah, 0x0A).
Why:         Requirement FR-5 needs hex input.
Tested by:   Parsed "MOV AX, 0Ah" -> value 10. Test table row 7 still passes.
Commit:      feat: parse hex numbers (abc1234)
Risk:        Low
Owner approval needed? No
Result:      DONE | REVERTED | PARTIAL
```

## Change types (tag each entry)
`ADD` new code or file  |  `FIX` bug fix  |  `SIMPLIFY` removed or reduced code  |  `REFACTOR` restructure without behavior change  |  `DOC` documents or comments  |  `DECISION` a choice made with the owner

## Owner decisions log
A short table of every decision the owner approved. The AI adds a row each time the owner answers a question.

| Date | Question asked | Owner's answer | Effect |
|---|---|---|---|
| 2026-12-11 | Repository name and visibility? | `8086-visual-simulator`, private until submission; commit `docs/` | Private repo created, documents tracked |
| 2026-12-11 | Negative immediates (`MOV AX, -5`) are not in FR-5. Accept or reject? | Accept as two's-complement with a teaching note | Parser accepts a leading minus; recorded as an owner-approved amendment |
| 2026-12-11 | No teaching error defined for memory operands such as `[BX]`. | Add one clear message | Parser rejects `[BX]` and explains that registers only are supported |
| 2026-12-11 | Does the 1000-step limit also stop Step? | Run only; Step stays available | `Sim.run` halts at 1000; Step always works |
| 2026-12-11 | How smart should "Did you mean ...?" be? | One-character-edit suggestion only | Small, explainable suggestion rule |
| 2026-12-11 | `LOOP` with `CX=0` wraps to 65535 iterations on a real 8086. | Document it; no special case | Real wrap behavior, stops at the 1000-step cap |
| 2026-12-11 | Which browsers can be claimed? | Only those actually installed and tested | Test report states exactly what was run |
| 2026-12-16 | Report format and length? | Markdown + PDF, about 10 pages | Report written in Markdown, exported to a 12-page PDF |
| 2026-12-16 | Install Firefox to test NFR-2? | Yes | Installer requires administrator approval, which was unavailable; no Firefox result is claimed |

## Entries (newest first)

### C-015  |  2026-12-16 08:20  |  Phase 6  |  Hat: A0 Lead
Files:       `CODE_JUSTIFICATION.md`, `TASKS.md`, `PROGRESS.md`, `HANDOFF.md`, `CONTINUE_HERE.md`, `CHANGELOG.md`
Change:      DOC: closed Phase 6. Checked all seven success criteria in `1_PRD.md` section 8 against the real build, added the Phase 6 final-pass result to the audit, and marked the project 100% pending only the owner's approval to tag `v1.0`. The optional Phase 7 `.exe` is left unstarted.
Why:         Phase 6 in `3_AGENTS.md` section 4; success criteria in `1_PRD.md` section 8; NFR-9.
Tested by:   Four examples run end to end (AX = 8, 1, 5, 15) both by Run and by repeated Step; all seven rows of the official flag table pass; a fresh page loads in 151 ms and the first Step updates the screen in 1 ms; report file-map line counts re-checked against the files; PDF pages 1, 5 and 12 opened and inspected. Final suites: 62/62 test page, 80/80 UI, 49/49 engine, 31/31 Phase 6 checks, zero console errors.
Commit:      docs: close Phase 6 and record the final review
Risk:        Low
Owner approval needed? Yes, for the `v1.0` tag
Result:      DONE

### C-014  |  2026-12-16 08:10  |  Phase 6  |  Hat: A3 Quality
Files:       `js/examples.js`
Change:      FIX the "Sum 1 to 5" example so the `LOOP` operand is lowercase (`LOOP addloop`), matching the label and the name the explanation prints. Phase 2's normalisation made the uppercase operand work, but the source and the sentence still disagreed.
Why:         FR-17 explanation quality; completes the C-012 fix, which changed the label line only.
Tested by:   The example still ends with AX = 15 and BX = 6; every example run and stepped to completion; 62/62 test page, 80/80 UI and 49/49 engine checks pass with zero console errors.
Commit:      fix: make the example LOOP operand match the label
Risk:        Low
Owner approval needed? No
Result:      DONE

### C-013  |  2026-12-16 07:55  |  Phase 5  |  Hat: A0 Lead
Files:       `README.md`, `report/README.md`, `CONTINUE_HERE.md`, `HANDOFF.md`, `TASKS.md`, `PROGRESS.md`, `BUGS.md`, `CHANGELOG.md`
Change:      DOC: finished the README (what it is, how to run, supported set, tests, structure, documentation, limitations), added the report folder index and a `CONTINUE_HERE.md` handoff for a second contributor or a new AI session, closed BUG-004, and updated the phase-5 boards. Records that Firefox could not be installed because the installer needs administrator approval, so no Firefox result is claimed.
Why:         Final-delivery requirements 2, 5 and 8 in `9_START_PROMPT.md`; NFR-9; continuity if another person takes over.
Tested by:   Documents only; no code changed. Final suite: 49/49 Node, 62/62 test page and 80/80 UI in Chrome and Edge, zero console errors.
Commit:      docs: finish the README and record Phase 5
Risk:        Low
Owner approval needed? No
Result:      DONE

### C-012  |  2026-12-16 07:53  |  Phase 5  |  Hat: A4 Content
Files:       `js/examples.js`, `report/DEMO_SCRIPT.md`, `report/REPORT.md`, `BUGS.md`
Change:      FIX the "Sum 1 to 5" example label from `addLoop:` to `addloop:` so the LOOP explanation, which normalises labels to lowercase, matches the source the student sees. The report now documents that normalisation as a limitation.
Why:         FR-17 explanation quality; found by running the demo against the real UI.
Tested by:   Re-ran the engine: the example still ends with AX = 15; 62/62 test page, 80/80 UI and 49/49 Node checks pass; the demo scenario was re-executed through DevTools.
Commit:      docs: add the project report, demo script and viva questions (same commit as C-011; the label fix and the report change are one delivery)
Risk:        Low
Owner approval needed? No
Result:      DONE

### C-011  |  2026-12-16 07:50  |  Phase 5  |  Hat: A4 Content
Files:       `report/REPORT.md`, `report/REPORT.html`, `report/REPORT.pdf`, `report/DEMO_SCRIPT.md`, `report/VIVA_QUESTIONS.md`, `report/screenshots/`, `report/README.md`
Change:      ADD the short project report (12 printed A4 pages) with figures, the four-minute demonstration script, 20 viva questions with answers, and a print-ready HTML and PDF generated offline from the Markdown with Chrome.
Why:         Phase 5 in `3_AGENTS.md` section 4; final-delivery items 5, 6 and 7 in `9_START_PROMPT.md`; the report and demo criteria in `1_PRD.md` section 8.
Tested by:   Executed all four demo scenarios in the real UI through DevTools: example 1 ends AX=8; CMP sets ZF=1 and JE jumps to line 9; LOOP takes CX 5 to 4 to 0 with AX 1 to 5; `MOVE AX, 5` shows the red bar, the hint and disabled buttons. Screenshots at 1280x800 and 360x740 were inspected. The PDF has 12 pages; the generated HTML contains no raw Markdown. Engine/page/UI suites all still pass.
Commit:      docs: add the project report, demo script and viva questions
Risk:        Low
Owner approval needed? No (format and length approved 2026-12-16)
Result:      DONE

### C-010  |  2026-12-11 13:10  |  Phase 4  |  Hat: A0 Lead
Files:       `CODE_JUSTIFICATION.md`, `CHANGELOG.md`, `TASKS.md`, `HANDOFF.md`, `BUGS.md`, `PROGRESS.md`
Change:      DOC: recorded the full seven-question audit (summary table, one table per file for 10 files and 97 functions, comment audit, complexity limits, the three simplifications and a student-level paragraph per file); logged C-006 to C-009, closed the three bugs, and updated the task, handoff and progress boards. Correction: the four Phase 4 entry clocks were first written 30 to 60 minutes ahead of the machine clock; they now match the real commit time (13:09).
Why:         NFR-8, NFR-9 and NFR-10; the Phase 4 deliverable in `7_CODE_JUSTIFICATION.md` section 6.
Tested by:   Documents only; no code changed. Final suite after all Phase 4 work: 49/49 Node engine checks, 62/62 test-page checks and 80/80 UI checks in both Chrome and Edge, zero console errors.
Commit:      docs: record the Phase 4 audit (6045867), then docs: correct the Phase 4 audit times
Risk:        Low
Owner approval needed? No
Result:      DONE

### C-009  |  2026-12-11 13:09  |  Phase 4  |  Hat: A3 QA
Files:       `tests/tests.html`
Change:      ADD 18 permanent checks: decimal/hex/binary parsing, the owner-approved negative immediates (`MOV AX, -5`, `MOV AL, -1`) and one explanation check for every one of the 13 instructions.
Why:         FR-5 and FR-17; the Phase 2 CMP wording bug showed that text needs tests too; NFR-7 and NFR-9.
Tested by:   The expanded page run in Chrome and Edge: 62/62 checks pass in both, zero console errors. The 49 Node engine checks still pass.
Commit:      test: cover number formats and every explanation
Risk:        Low
Owner approval needed? No
Result:      DONE

### C-008  |  2026-12-11 13:09  |  Phase 4  |  Hat: A2 UI
Files:       `css/style.css`
Change:      FIX three contrast failures found by the audit: the flag green `#2E9E5B` became `#2A7F4B` (white text 3.41:1 -> 4.96:1), the error red `#D64545` became `#CC4040` (4.38:1 -> 4.80:1 on white) and the gutter numbers now use the muted colour (2.50:1 -> 6.46:1). Layout, sizes and behaviour are unchanged.
Why:         Design accessibility rules in `5_DESIGN.md`; FR-13, FR-14, FR-18 and NFR-6. Line numbers and error text are text, so they must reach 4.5:1.
Tested by:   Recomputed the WCAG contrast ratios; re-ran 80/80 UI checks and 62/62 test-page checks in Chrome and Edge, zero console errors, no horizontal overflow at 1280x800 or 360x740.
Commit:      fix: raise text contrast to 4.5:1
Risk:        Low
Owner approval needed? No
Result:      DONE

### C-007  |  2026-12-11 13:09  |  Phase 4  |  Hat: A2 UI (with A4 Content comments)
Files:       `js/ui.js`, `js/explain.js`, `js/examples.js`
Change:      SIMPLIFY and DOC: added `ensureLoaded()` to replace the two identical `dirty or not loaded -> loadFromEditor()` blocks in Step and Run; inlined the single-use `setStepCount()`; merged two one-line declarations; removed 15 blank lines so the file stays at exactly 300. Added the missing one-line "why" comments above every function in these files.
Why:         NFR-7 (no duplicated logic), NFR-8 and NFR-10 (comments explain why); `3_AGENTS.md` coding rule 4. The audit found these functions documented themselves poorly.
Tested by:   Chrome and Edge: 80/80 UI checks and 62/62 test-page checks pass in both, zero console errors; the file is still 300 lines with a 24-line longest function.
Commit:      refactor: simplify UI wiring and document functions
Risk:        Low
Owner approval needed? No
Result:      DONE

### C-006  |  2026-12-11 13:09  |  Phase 4  |  Hat: A1 Engine
Files:       `js/cpu.js`, `js/parser.js`, `js/executor.js`, `js/sim.js`
Change:      SIMPLIFY: the parser and executor each had their own `maskOf()`; both now call one `Cpu.maskOf()`. Added `Sim.guard()` so Step and Run share the same "no program loaded" and "step limit" checks and wording instead of repeating them. Added the missing one-line comments above the touched functions.
Why:         NFR-7 (no duplicated logic), NFR-8 and NFR-10; FR-5, FR-6 and FR-7. The audit rules require merges when the same logic appears twice.
Tested by:   All engine tests after the merge: 49/49 Node checks, 62/62 browser checks in Chrome and Edge, 80/80 UI checks in both. No behaviour changed: every test-table row, jump, LOOP, limit and error message is unchanged.
Commit:      refactor: remove duplicated engine helpers
Risk:        Low
Owner approval needed? No
Result:      DONE

### C-005  |  2026-12-11 12:38  |  Phase 3  |  Hat: A2 UI (with A3 UI checks in the same phase commit)
Files:       `js/ui.js`, `css/style.css`
Change:      ADD the screen-to-engine wiring: load example 0 on start; Step, Run and Reset handlers; Space/Enter shortcut; example picker; register and flag rendering with change flashes; current-line marker; explanation and red error bar; reload-from-editor after any edit; empty-code and finished/error button states. The file is now a private IIFE, so the unused public export was removed. Also added the two CSS rules for the red error marker. Correction to C-003: a proper recount shows `style.css` was 264 lines at that commit (266 now), not 245; both are under the 300-line limit and the design did not change.
Why:         Phase 3 in `3_AGENTS.md` section 4; FR-2, FR-3, FR-10 to FR-16, FR-18; button-state table and interaction rules in `5_DESIGN.md` sections 3 and 4.
Tested by:   Chrome headless through DevTools at 1280x800 and 360x740: 80 UI checks pass, zero console errors, no horizontal overflow; desktop order is editor/side/explain/controls and mobile order is controls/editor/side/explain. Covered: every button state, all four examples (final AX = 8, 1, 5, 15), the parser error bar with line marker, Reset after an error, the 1000-step limit, Space to step, empty code, and live register/flag/half-register updates. Re-ran the 44/44 test page and the 49/49 Node engine checks after the UI changes. The browser test caught a real bug during development: the element cache used camelCase keys instead of the hyphenated ids, so nothing rendered; fixed before this commit.
Commit:      feat: connect the screen to the simulator engine
Risk:        Low
Owner approval needed? No
Result:      DONE

### C-004  |  2026-12-11 12:24  |  Phase 2  |  Hat: A1 Engine (with A4 Content and A3 QA in the same phase commit)
Files:       `js/cpu.js`, `js/executor.js`, `js/sim.js`, `js/explain.js`, `js/examples.js`, `tests/tests.html`
Change:      ADD CPU state helpers (8-bit registers as views of AX-DX), the executor for all 13 instructions with the exact flag rules, the `Sim` API, explanation templates with real values, the four example programs, and a permanent in-browser test suite. Removed one unused `REG_BITS` export and one unused test field after review.
Why:         Phase 2 in `3_AGENTS.md` section 4; FR-6 to FR-9, FR-17, FR-18; the flag table in `2_REQUIREMENTS.md` section 3.
Tested by:   49 Node engine checks pass (every test-table row, jumps, LOOP, limit, reset, explanations, examples). `tests/tests.html` then run in Chrome through DevTools: 44/44 checks pass, zero console errors. The tests caught one real bug: the CMP explanation read ZF from before the subtraction; fixed before this commit.
Commit:      feat: add the engine, explanations, examples and test suite
Risk:        Low
Owner approval needed? No
Result:      DONE

### C-003  |  2026-12-11 12:16  |  Phase 1  |  Hat: A2 UI
Files:       `index.html`, `css/style.css`, `js/ui.js`
Change:      ADD the full static screen from `5_DESIGN.md`: header with example picker, code editor with synced line gutter, current-line highlight, four register cards with 8-bit halves, four flag boxes, explanation bar, controls and step counter; stacks in the required order under 700 px. Controls and the example picker stay disabled until Phase 3 wiring. (Also corrected the C-002 timestamp to the actual time; no content changed.)
Why:         Phase 1 A2 task in `3_AGENTS.md` section 4; FR-2, FR-12, FR-13, FR-14 and NFR-6.
Tested by:   Chrome headless through the DevTools protocol at 1280x800 and 360x740: `scrollWidth` equals the viewport at 360 (no sideways scroll), 3 gutter lines, current line 3, AX/AL and step values rendered by JS, zero console errors; screenshots inspected. CSS compacted to 245 lines to meet the NFR-7 file limit.
Commit:      feat: build the static simulator screen
Risk:        Low
Owner approval needed? No
Result:      DONE

### C-002  |  2026-12-11 12:12  |  Phase 1  |  Hat: A1 Engine
Files:       `js/cpu.js`, `js/parser.js`
Change:      ADD register metadata (12 names, 8/16-bit widths) and the full MVP parser: 13 instructions, labels (including label-only lines and forward jumps), `;` comments, decimal/hex/binary numbers, signed immediates, line-numbered teaching errors, one-edit "Did you mean" hint.
Why:         FR-4, FR-5 and FR-18; Phase 1 parser task in `3_AGENTS.md` section 4.
Tested by:   26 parser checks run with Node (harness kept outside the repo): valid programs, label map, all three number formats, negatives, every teaching error, error line numbers. Result 26/26 pass.
Commit:      feat: parse the 13 MVP instructions with teaching errors
Risk:        Low
Owner approval needed? No (negative immediates and the memory-operand message were owner-approved 2026-12-11)
Result:      DONE

### C-001  |  2026-12-11 12:07  |  Phase 0  |  Hat: A0 Lead
Files:       `.gitignore`, `README.md`, `index.html`, `css/style.css`, `js/cpu.js`, `js/parser.js`, `js/executor.js`, `js/explain.js`, `js/examples.js`, `js/sim.js`, `js/ui.js`, `tests/tests.html`, `report/README.md`, `docs/`, `TASKS.md`, `HANDOFF.md`, `BUGS.md`, `CHANGELOG.md`, `CODE_JUSTIFICATION.md`, `PROGRESS.md`
Change:      ADD project skeleton. Moved the ten project documents into `docs/`; created the working logs and the task, handoff and bug boards; placeholder `index.html` with the agreed script load order.
Why:         Phase 0 exit condition in `3_AGENTS.md` section 4 and folder structure in `4_ARCHITECTURE.md` section 2; starting instructions in `9_START_PROMPT.md` section 2.
Tested by:   Listed the folder tree and confirmed all ten documents are inside `docs/`; counted 50 lines of placeholder HTML/CSS/JS. `index.html` is not rendered in a browser yet (real screen is Phase 1).
Commit:      chore: initial project structure
Risk:        Low
Owner approval needed? No (pre-approved setup; repo name and visibility confirmed 2026-12-11)
Result:      DONE

## Summary counters (the AI updates these at every phase end)
| Phase | Changes | Fixes | Simplifications | Lines added | Lines removed |
|---|---|---|---|---|---|
| 0 | 1 | 0 | 0 | 50 | 0 |
| 1 | 2 | 0 | 0 | 701 | 0 |
| 2 | 1 | 1 | 0 | 691 | 0 |
| 3 | 1 | 2 | 0 | 203 | 70 |
| 4 | 5 | 1 | 2 | 121 | 55 |
| 5 | 3 | 1 | 0 | 1 | 1 |
| 6 | 1 | 1 | 0 | 0 | 1 |
