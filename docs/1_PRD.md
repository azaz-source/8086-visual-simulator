# PRD: 8086 Visual Simulator

**Version:** 1.0  |  **Type:** University project (Microprocessor course)  |  **Platform:** Web (browser), no hardware, no backend. **Optional:** wrapped as a Windows `.exe` at the very end (no code rewrite)

## 1. Summary
A free browser tool where a student writes 8086 assembly, presses **Step**, and watches registers and flags change, with a plain-English explanation after every instruction.

## 2. Problem
- Assembly is hard to learn because the CPU's internal state is invisible.
- emu8086 is paid, Windows-only and cluttered.
- Students memorize instructions without seeing their effect on registers and flags.

## 3. Goals
1. Make CPU behavior **visible** (registers, flags, current line).
2. Make every step **understandable** (plain-English explanation).
3. Be **simple to run**: open one page, no install, no internet needed.
4. Be **finishable in about 4 days** by a small student team.

## 4. Non-goals (v1)
Real hardware, full 8086 instruction set, memory addressing (`[BX]`), stack/CALL/RET, interrupts, accounts, backend, saving to a server, rebuilding as a native desktop app (we wrap the web app instead, see section 9).

## 5. Target users
- **Primary:** computer engineering students learning 8086 assembly.
- **Secondary:** the course teacher (demo and evaluation).

## 6. User stories
| ID | As a... | I want to... | So that... |
|---|---|---|---|
| U1 | student | type assembly and run it one step at a time | I see what each instruction does |
| U2 | student | see registers change with highlights | I notice what changed |
| U3 | student | see flags (ZF, CF, SF, OF) light up | I understand how CMP and jumps work |
| U4 | student | read a plain-English explanation per step | I learn without a textbook |
| U5 | student | get a helpful error for bad code | I can fix mistakes quickly |
| U6 | student | load ready-made example programs | I can learn by example |
| U7 | teacher | run a live demo on any laptop | I can evaluate the project easily |

## 7. Scope
**MVP (must have):** editor, registers AX BX CX DX (with AH/AL halves), flags ZF CF SF OF, Step / Run / Reset, current-line highlight, explanation bar, error messages, 4 example programs, 13 instructions: `MOV ADD SUB INC DEC CMP AND OR XOR JMP JE JNE LOOP`.

**Stretch (only after MVP is done and tested):** speed slider, hex/decimal/binary toggle, stack view with PUSH/POP, memory table, MUL/DIV, step back, export execution log, dark mode, mobile polish.

## 8. Success criteria
- All 4 example programs run correctly end to end.
- Flags match expected 8086 results for the test table in `2_REQUIREMENTS.md`.
- A new user can run an example within 30 seconds of opening the page.
- Demo script (section 10) works without errors.
- Every team member can explain parser, executor and flag logic.
- The code simplicity audit (`7_CODE_JUSTIFICATION.md`) is complete: every file and function is justified or simplified.
- `6_CHANGELOG.md` lists every change the AI made, and `8_PROGRESS.md` shows 100%.

## 9. Delivery format and timeline

**Primary delivery:** `index.html` plus its folders. Double-click to run, works offline.
**Optional delivery:** a Windows `.exe` made by wrapping the finished web app (Electron). Done only after the owner approves and only after the MVP passes all tests. The engine and UI code do not change.

We do **not** build a native desktop version (it would mean rewriting the engine).

| Stage | Work | Time (student alone) | Time (with one AI agent) |
|---|---|---|---|
| 1 | Engine (parser, CPU state, executor, flags) | 1 day | a few hours |
| 2 | UI (panels, buttons, highlighting) | 1 day | a few hours |
| 3 | Explanations, examples, testing | 1 day | a few hours |
| 4 | Simplicity audit, understanding code, report, presentation | 1 day | 3 to 5 hours (includes your reading time) |
| 5 | Stretch features | 1 to 3 days | only if approved |
| 6 | Optional `.exe` wrapper | | 1 to 2 hours |

Expected total with an AI agent: **about 1 to 2 days**, mostly waiting for the agent and answering its questions. Free-model rate limits may add delay.

## 10. Demo script
1. Load "Add two numbers" and press Step: show AX change.
2. Load "Compare values": run CMP and show flags.
3. Load "Countdown loop": show CX decreasing with LOOP.
4. Type a wrong instruction: show the teaching error.

## 11. Risks
| Risk | Mitigation |
|---|---|
| Scope creep | Stretch features only after MVP passes all tests |
| Wrong flag logic | Test table with known results; QA agent verifies |
| Team cannot explain code | Keep code small and commented; mock viva |
| Agent breaks its own earlier work | Test table runs after every change; every change logged in `6_CHANGELOG.md` |
| Code too complex to explain | Simplicity audit in `7_CODE_JUSTIFICATION.md` |
| Free AI model hits rate limits or disappears | Switch to the backup model (see `3_AGENTS.md` section 10) |
| `.exe` flagged by antivirus | `.exe` is optional; `index.html` is always the safe fallback |
