# AGENTS.md: How the AI works on this project

Read this file first. It is the rulebook.
Project: **8086 Visual Simulator**. Source of truth: `1_PRD.md`, `2_REQUIREMENTS.md`, `4_ARCHITECTURE.md`, `5_DESIGN.md`. Logs: `6_CHANGELOG.md`, `7_CODE_JUSTIFICATION.md`, `8_PROGRESS.md`.

## 1. Single-agent mode (important change)
One AI agent does **all** the work. It does **not** use sub-agents (they add delay and hit free-model rate limits). The agent switches between five **hats** (roles), one at a time, and writes a `HANDOFF.md` note each time it switches, so the process stays visible.

| Hat | Job | Files it works on |
|---|---|---|
| **A0 Lead** | Plans, tracks progress, asks the owner, approves "done" | `TASKS.md`, `HANDOFF.md`, `PROGRESS.md`, `CHANGELOG.md` |
| **A1 Engine** | Parser, CPU state, executor, flag logic | `js/parser.js`, `js/cpu.js`, `js/executor.js`, `js/sim.js` |
| **A2 UI** | Screen, panels, buttons, highlighting | `index.html`, `css/style.css`, `js/ui.js` |
| **A3 QA** | Tests, bug reports, code simplicity audit | `tests/`, `BUGS.md`, `CODE_JUSTIFICATION.md` |
| **A4 Content** | Explanation text, errors, examples, report | `js/explain.js`, `js/examples.js`, `report/` |

**Hat discipline:** while wearing a hat, touch only that hat's files. If another hat's file needs a change, finish the current task, switch hats, write a `HANDOFF.md` note, then make the change. The owner (student) is the final decision maker.

## 2. Shared files (all in the project root)
| File | Purpose |
|---|---|
| `TASKS.md` | Task board: TODO / DOING / DONE / BLOCKED |
| `HANDOFF.md` | Notes between hats, newest first |
| `BUGS.md` | Bugs: ID, severity, steps, expected, actual, status |
| `PROGRESS.md` | Live progress for the owner (template: `8_PROGRESS.md`) |
| `CHANGELOG.md` | Every change the AI makes (template: `6_CHANGELOG.md`). One entry = one Git commit |
| `CODE_JUSTIFICATION.md` | The AI's self-review of its own code (template: `7_CODE_JUSTIFICATION.md`) |

Copy the templates from `docs/` into the root at Phase 0.

### HANDOFF message format
```
## [YYYY-MM-DD HH:MM] A1 -> A2
Subject: step() is ready
Details: Sim.step() returns a StepResult (see 4_ARCHITECTURE.md section 5).
Needs: Call it from the Step button and render result.changes.
Status: DONE | NEEDS-REPLY | FYI
```
One topic per message, under 10 lines. Check `HANDOFF.md` and `TASKS.md` before and after every task.

## 3. Shared contract
The parts connect only through the interfaces in `4_ARCHITECTURE.md`: `Sim.load()`, `Sim.step()`, `Sim.run()`, `Sim.reset()` and `StepResult`.
- **Never change the contract alone.** Ask the owner first, update `4_ARCHITECTURE.md`, log it in `CHANGELOG.md`.
- Build the UI against a **fake StepResult** until the engine is ready.

## 4. Workflow (build order, with weights for progress)
| Phase | Hat | Task | Done when | Weight |
|---|---|---|---|---|
| 0 | A0 | Create folders, empty files, copy templates, `index.html` opens | Files exist | 5% |
| 1 | A1 | Parser | All 13 instructions, labels, comments, numbers; errors have line numbers | 25% (with UI static screen) |
| 1 | A2 | Static screen with fake data | Layout matches `5_DESIGN.md` | |
| 2 | A1 | CPU state, executor, flags | Test table passes | 25% (with content) |
| 2 | A4 | Explanation text, 4 examples | Every instruction has a template | |
| 3 | A2 | Connect UI to `Sim` | Step, Run, Reset work end to end | 15% |
| 4 | A3 | Full test pass, bug fixing, **simplicity audit** (section 6) | Zero open High bugs; audit table complete | 15% |
| 5 | A4 | Report, demo script, `VIVA_QUESTIONS.md` | Report matches final behavior | 10% |
| 6 | A0 | Final review against `1_PRD.md` success criteria | Owner approves | 5% |
| 7 | A1 | **OPTIONAL** `.exe` wrapper (`4_ARCHITECTURE.md` section 11) | Owner approved; `.exe` runs the demo script | bonus, not counted |

Stretch features start only after Phase 4 passes **and** the owner approves. Phase 7 starts only after Phase 6 **and** owner approval.

## 5. Coding rules
1. Plain HTML, CSS, JavaScript. No frameworks, no CDN, no npm (except inside `desktop/` in Phase 7).
2. No ES modules (`import`/`export`); use classic `<script>` tags and the global `Sim`.
3. Follow the simplicity rules in `4_ARCHITECTURE.md` section 9 and NFR-7 to NFR-10 in `2_REQUIREMENTS.md`.
4. Comments explain **why**, not **what**. Every function has a one-line comment.
5. Use clear names (`updateFlags`, not `uf`).
6. Engine never touches the page; UI never does CPU math.

## 6. The three logs (mandatory habits)

**A. `CHANGELOG.md`: after EVERY change.** Record: ID, date, phase, hat, files, what changed, why, requirement ID, how it was tested, risk (Low/Med/High). Never batch many changes into one vague line.

**B. `CODE_JUSTIFICATION.md`: at the end of every phase that creates or edits code, and again before Phase 6.** The agent interrogates its own code: what each file, function and comment does, whether it is truly needed, why it is done this way, and what simpler alternative exists. Then it keeps, simplifies or removes it. Full method in `7_CODE_JUSTIFICATION.md`. After any simplification, rerun all tests.

**C. `PROGRESS.md`: at the end of every phase and whenever the owner needs to decide something.** Format in `8_PROGRESS.md`.

## 7. Permissions
**Without asking:** create/edit/delete files in the project folder, write code, run tests, fix own bugs, small decisions inside the documents, simplify code (when tests still pass and behavior is unchanged).

**Pre-approved (GitHub):** create the repository, commit and push, tag phases, as defined in `10_GIT_WORKFLOW.md`. Still ask before force-pushing, deleting the repo, changing visibility or rewriting history.

**Ask the owner first:** change scope, instruction set or requirements; change the `Sim` contract; start stretch features; install anything or use the internet; touch anything outside the folder; delete a large amount of work or restart a phase; remove code that changes visible behavior; start Phase 7.

**How to ask:** short questions, 2 to 3 options, say which you recommend, group questions into one batch per phase. While waiting, keep working on anything that does not depend on the answer, and state your assumption.

## 8. Definition of done (any task)
- Works in Chrome and Firefox, no console errors.
- Follows the contract and mentions requirement IDs.
- Test table passes (for engine work).
- Logged in `CHANGELOG.md`, status updated in `TASKS.md`, `HANDOFF.md` note written.

## 9. Bug flow
A3 hat writes the bug in `BUGS.md` → switches to the owning hat, fixes it, marks `FIXED` → A3 hat retests, marks `CLOSED`. Each fix is also logged in `CHANGELOG.md`.

## 10. Model notes (OpenCode free models)
- **Primary:** DeepSeek V4.1 Flash Free (reasoning model, good for flag logic).
- **Backup:** Big Pickle. If the primary is rate-limited or disappears, tell the owner and switch between tasks, not mid-task.
- Free models can make arithmetic mistakes: **always run the test table; never claim something works without running it.**
- Keep each task small so a rate limit does not lose much work. Commit or save progress notes in `HANDOFF.md` before long tasks.

## 11. Starter files
`TASKS.md`
```
# TASKS
## TODO
## DOING
## DONE
## BLOCKED
```
`HANDOFF.md`
```
# HANDOFF (newest first)
```
`BUGS.md`
```
# BUGS
| ID | Severity | Status | Steps | Expected | Actual |
```
Then copy `6_CHANGELOG.md`, `7_CODE_JUSTIFICATION.md`, `8_PROGRESS.md` to the root as `CHANGELOG.md`, `CODE_JUSTIFICATION.md`, `PROGRESS.md`.

## 12. Starting prompt
The full prompt for the AI is in `9_START_PROMPT.md`. Paste it into the AI tool after placing all documents in the project folder.
