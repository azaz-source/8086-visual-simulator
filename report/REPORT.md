# 8086 Visual Simulator

### A browser-based, step-by-step learning tool for 8086 assembly language

**Course:** Microprocessor Systems

**Student:** ____________________________

**Student ID:** ________________________

**Date:** December 2026

**Version:** 1.0

**Repository:** https://github.com/azaz-source/8086-visual-simulator

---

## Abstract

Learning assembly language is difficult because the state of the processor is invisible. A student can read that `ADD AX, BX` stores a sum in AX, but cannot see the register change, cannot see which flags are set, and cannot see why a following `JE` jumps or does not jump.

This project is a small 8086 visual simulator that runs entirely in a web browser. The user types assembly into an editor and presses **Step**; the simulator highlights the next line, updates the registers and the four condition flags, and prints a plain-English sentence that describes exactly what happened with the real values. **Run** executes the program to the end with a 1000-step safety limit, and **Reset** restores the starting state.

The simulator supports the 13 instructions required by the project brief (`MOV`, `ADD`, `SUB`, `INC`, `DEC`, `CMP`, `AND`, `OR`, `XOR`, `JMP`, `JE`, `JNE`, `LOOP`), the registers AX to DX with their 8-bit halves, and the flags ZF, CF, SF and OF. It includes four ready-made example programs and teaching-style error messages with line numbers.

The project is deliberately small: about 1,500 lines of plain HTML, CSS and JavaScript, no frameworks, no build step and no network access. It opens by double-clicking `index.html`. The engine is separated from the screen by a six-function `Sim` API, so the CPU logic can be tested without a browser. A permanent test page contains 62 checks, a separate UI harness contains 80 checks, and a Node harness contains 49 engine checks. All of them pass in Chrome 158 and Edge 158. Firefox is named in the requirements but could not be installed in this environment; that gap is reported rather than hidden (section 7.2).

---

## 1. Introduction

### 1.1 The problem

In a microprocessor course, students meet two difficulties at the same time: they must learn a new programming language and a machine whose internal state is hidden. Textbooks show a register diagram before and after an instruction, but the student cannot experiment with it. Professional tools such as emu8086 solve this, but they are paid, Windows-only and visually crowded, which makes them unsuitable for a first lesson or a quick demonstration on any laptop.

### 1.2 Goals

The project has four goals, taken from the product requirements:

1. Make CPU behaviour **visible**: registers, flags and the current line.
2. Make every step **understandable** through a plain-English explanation.
3. Be **simple to run**: one page, no installation, no internet connection.
4. Be **small enough to finish and to explain** in a university project.

### 1.3 Non-goals

The project deliberately does not implement real hardware, the full 8086 instruction set, memory addressing such as `[BX]`, the stack, `CALL`/`RET`, interrupts, user accounts, a backend, or saving programs on a server. These are outside the MVP scope defined in the requirements document.

### 1.4 Intended users

The primary user is a computer-engineering student learning 8086 assembly. The secondary user is the course teacher, who needs a reliable demonstration that runs on any laptop.

---

## 2. What the simulator does

The application is a single screen with four areas: the code editor, the register panel, the flag panel and the explanation bar.

**Editing.** The user types or pastes assembly, one instruction per line. Labels end with a colon (`again:`), comments start with a semicolon, and instruction names are case-insensitive. Numbers may be written in decimal (`10`), hexadecimal (`0Ah` or `0x0A`) or binary (`1010b`). Negative immediates such as `MOV AX, -5` are accepted and stored as two's complement, which was an explicit owner-approved amendment to the original brief.

**Running.** **Step** executes exactly one instruction. **Run** executes until the program ends, a parsing error appears, or 1000 instructions have run. **Reset** restores every register, flag and the program counter. Space or Enter also steps when the focus is not inside an editor control. The **Example** dropdown loads one of four programs.

**Watching.** After every step, the simulator highlights the next line to run. Registers that changed flash amber, and so do flags that changed. Each half-register is displayed next to its parent, for example `AH 00 AL 08` beside `AX 0008`. The explanation bar shows the instruction and a sentence such as:

> **ADD AX, BX** — Added BX (3) to AX (5). Result 8 stored in AX. Program finished.

**Errors.** A syntax problem is shown in a red bar with its line number, the offending line is marked red, and Step and Run are disabled until the code is fixed. The messages teach rather than scold, for example:

> **Error** — Line 1: Memory operands like [BX] are not supported yet. Use a register (AX, BX, CX or DX).

**Examples.** The four built-in programs are: add two numbers, compare two equal values and jump, count down from five with `LOOP`, and sum the numbers 1 to 5.

### 2.1 The 13 supported instructions

| Instruction | Meaning | Flags affected |
|---|---|---|
| `MOV d, s` | copy source into destination | none |
| `ADD d, s` | d = d + s | ZF, CF, SF, OF |
| `SUB d, s` | d = d − s | ZF, CF, SF, OF |
| `INC d` | d = d + 1 | ZF, SF, OF; **CF unchanged** |
| `DEC d` | d = d − 1 | ZF, SF, OF; **CF unchanged** |
| `CMP d, s` | compute d − s, discard result | ZF, CF, SF, OF |
| `AND d, s` | bitwise AND | ZF, SF; CF = 0, OF = 0 |
| `OR d, s` | bitwise OR | ZF, SF; CF = 0, OF = 0 |
| `XOR d, s` | bitwise exclusive OR | ZF, SF; CF = 0, OF = 0 |
| `JMP label` | jump always | none |
| `JE label` | jump if ZF = 1 | none |
| `JNE label` | jump if ZF = 0 | none |
| `LOOP label` | CX = CX − 1, jump if CX ≠ 0 | none |

The operand width (8 or 16 bits) is decided by the destination register. Mixing widths, such as `MOV AL, BX`, is rejected with a teaching message.

---

## 3. Running the simulator

1. Open the project folder.
2. Double-click `index.html`.
3. Choose an example, or type a program.
4. Press **Step** to execute one instruction, **Run** to execute the rest, or **Reset** to start again.

No server, installation, account or internet connection is required. The application uses only classic `<script>` tags, so it also works when the file is opened directly from disk.

![Figure 1: the simulator after running the first example](screenshots/desktop-finished.png)

---

## 4. Architecture

The code is split into small modules with one job each. The browser loads them in dependency order:

| File | Responsibility |
|---|---|
| `js/cpu.js` | register names and widths, CPU state, 8/16-bit reads and writes |
| `js/parser.js` | source text → instruction list and label map, or line-numbered errors |
| `js/executor.js` | one handler per instruction, including the exact flag rules |
| `js/sim.js` | the public `Sim` API and the before/after diff |
| `js/explain.js` | plain-English sentence for every instruction |
| `js/examples.js` | the four example programs |
| `js/ui.js` | DOM rendering and button handlers |
| `css/style.css` | layout, colours, highlights and responsive rules |
| `index.html` | the static screen skeleton |

The most important design decision is the separation between the **engine** and the **screen**. The engine never touches the DOM, and the screen never does CPU arithmetic. They communicate only through the `Sim` API:

| Function | Purpose |
|---|---|
| `Sim.load(text)` | parse the text, resolve labels, reset the CPU |
| `Sim.step()` | run one instruction and return a `StepResult` |
| `Sim.run(maxSteps)` | run to the end, an error or the step limit |
| `Sim.reset()` | restore the starting state but keep the program |
| `Sim.getState()` | return a copy of the registers, flags and counter |
| `Sim.getProgram()` | return a copy of the parsed program |

A `StepResult` contains the executed line, the explanation, the next line, whether the program finished, an optional error, and a `changes` object listing only the registers and flags that actually changed. The UI uses those fields directly: `nextLine` moves the highlight, `changes` drives the amber flashes, and `explanation` fills the bar.

### 4.1 What happens on one step

1. `Sim.step()` checks that a program is loaded and not finished.
2. It copies the CPU state (the "before" snapshot).
3. It asks `Executor.execute()` to run the instruction at the program counter.
4. The executor reads its operands through `Cpu.readReg`, computes the result, writes it with `Cpu.writeReg`, and sets the flags.
5. `Sim` increases the step counter, copies the state again, and diffs before and after.
6. `Explain.explain()` builds the sentence from the before and after states.
7. The UI paints the state, the explanation and the changes.

Because the executor always works on masked 8- or 16-bit values, the display and the flags can never disagree about the width of a result.

### 4.2 A worked example

For `MOV AX, 5`, `MOV BX, 3`, `ADD AX, BX`:

- The parser produces three instruction objects. The third is `{ op: "ADD", dest: "AX", src: "BX", srcType: "reg", line: 3 }`.
- The CPU stores only AX, BX, CX and DX as 16-bit numbers. There is no separate AL register that could get out of sync.
- `ADD` reads 5 and 3, stores 8, and computes: ZF = 0 (result not zero), CF = 0 (no unsigned overflow), SF = 0 (top bit clear), OF = 0 (signed result fits).
- The diff reports `AX: 5 → 8` and no changed flags, so only AX flashes.
- The explanation reads: "Added BX (3) to AX (5). Result 8 stored in AX."

---

## 5. Instruction semantics and flags

### 5.1 Register model

AX, BX, CX and DX are the real storage. AL, AH, BL, BH, CL, CH, DL and DH are **views** of those 16-bit values:

- Reading `AL` returns the low 8 bits of AX; reading `AH` returns the high 8 bits.
- Writing `AL` replaces the low byte and keeps the high byte; writing `AH` does the opposite.

This design makes it impossible for `AX` and its halves to disagree, which is a common source of bugs in simple simulators.

### 5.2 Flag rules

For an N-bit result (N = 8 or 16):

- **ZF** = 1 when the masked result is zero.
- **SF** = the most significant bit of the result.
- **CF for addition** = 1 when the unsigned sum exceeds the N-bit maximum.
- **CF for subtraction and comparison** = 1 when unsigned destination < source (a borrow).
- **OF for addition** = 1 when both inputs have the same sign and the result has a different sign.
- **OF for subtraction and comparison** = 1 when the inputs have different signs and the result sign differs from the destination.

Two 8086 quirks are implemented deliberately:

1. `INC` and `DEC` do **not** change CF.
2. `AND`, `OR` and `XOR` always clear CF and OF.

`LOOP` changes only CX and the program counter; it does not touch the flags. With CX = 0 it wraps to 65535, exactly as the real processor does; the 1000-step limit stops the run instead of hanging the page.

### 5.3 Carry versus overflow

Carry and overflow answer different questions, and confusing them is the most common student mistake:

- **CF** treats the numbers as **unsigned**. It says that the result does not fit in 8 or 16 bits when read as 0 to 255 or 0 to 65535.
- **OF** treats the numbers as **signed** (two's complement). It says that the mathematical result cannot be represented in the available bits with a sign.

For example, `255 + 1` in 8 bits gives 0 with CF = 1 and OF = 0: the unsigned sum overflowed, but the signed interpretation (+127 + 1) is also representable. `127 + 1` gives 128 (0x80) with CF = 0 and OF = 1: the unsigned sum fits, but the signed result +128 does not. The simulator sets the two flags with separate formulas, so students can see the difference on the screen.

### 5.4 The official test table

| Program | Expected | Result |
|---|---|---|
| `MOV AX, 5` / `ADD AX, 3` | AX = 8, all flags 0 | PASS |
| `MOV AL, 255` / `ADD AL, 1` | AX = 0, ZF = 1, CF = 1 | PASS |
| `MOV AL, 127` / `ADD AL, 1` | AX = 128, SF = 1, OF = 1 | PASS |
| `MOV AX, 3` / `SUB AX, 5` | AX = 0xFFFE, CF = 1, SF = 1 | PASS |
| `MOV AX, 5` / `CMP AX, 5` | AX = 5, ZF = 1 | PASS |
| `MOV AL, 255` / `ADD AL, 1` / `INC AL` | AX = 1, CF stays 1 | PASS |
| `MOV AX, 0F0Fh` / `AND AX, 00FFh` | AX = 0x000F | PASS |
| `MOV AX, 7` / `XOR AX, AX` | AX = 0, ZF = 1 | PASS |
| `MOV CX, 3` / `INC AX` / `LOOP` | AX = 3, CX = 0 | PASS |

---

## 6. The screen

### 6.1 Layout

On a wide screen the editor occupies the left column, while the registers, flags and explanation occupy the right column. On a phone-width screen the panels stack in the order controls, editor, registers and flags, explanation. The layout was tested at 1280 × 800 and 360 × 740.

![Figure 2: flags after CMP AX, BX](screenshots/desktop-flags.png)

### 6.2 Button states

The buttons follow a small state table, so the user cannot press an action that makes no sense:

| Situation | Step | Run | Reset |
|---|---|---|---|
| Program ready | enabled | enabled | enabled |
| Program finished | disabled | disabled | enabled |
| Parse error | disabled | disabled | enabled |
| Empty program | disabled | disabled | disabled |

### 6.3 Explanations

Each instruction has its own sentence template. Arithmetic sentences show the old value and the new value; comparisons say whether the values were equal; jumps say whether the condition was true. After the operation sentence, the simulator adds one clause for every flag that changed, for example:

> Carry flag = 1 because the result did not fit in 8 bits.

Only flags that actually changed are mentioned, which keeps the bar short. `CMP` is a special case: its subtraction result is discarded, so the comparison sentence names equality directly and the flag sentence does not repeat ZF.

### 6.4 Error handling

![Figure 3: a teaching error with its line marked](screenshots/desktop-error.png)

Every parser error carries a line number and a message written for a beginner. The line is marked in red, the bar turns red, and the buttons are disabled. Pressing Reset does not hide the error: it stays visible until the code is changed, so the student can read it while fixing the line.

### 6.5 Accessibility

- The page is fully keyboard-operable: Tab moves through the editor and buttons, and Space or Enter steps when focus is outside the editor.
- Text contrast was measured with the WCAG formula. The flag green was darkened until white text reaches 4.96:1, the error red reaches 4.80:1 on white, and line numbers reach 6.46:1.
- The layout does not scroll horizontally at 360 px.

![Figure 4: the mobile layout at 360 px](screenshots/mobile-ready.png)

---

## 7. Testing

### 7.1 Test layers

| Layer | Checks | What it proves |
|---|---|---|
| `tests/tests.html` | 62 | parser, every flag rule, jumps, LOOP, number formats, errors, explanations, step limit |
| UI harness (external) | 80 | button states, examples, highlights, error bar, keyboard, 1280 px and 360 px |
| Node engine harness (external) | 49 | the same engine logic without a browser, for fast regression runs |

The permanent test page runs the real application scripts in the browser, so a pass is not a mock: it is the same code the user runs. The UI harness drives a headless browser through the DevTools protocol and reads the actual DOM.

### 7.2 Browsers tested

| Browser | Version | Test-page result | UI result |
|---|---|---|---|
| Google Chrome | 158.0.8127.38 | 62 / 62 | 80 / 80 |
| Microsoft Edge | 158.0.4370.61 | 62 / 62 | 80 / 80 |

Firefox is named in NFR-2 but could not be installed: both the standard installer and the MSI package require an administrator approval that was not available in the development environment. No Firefox result is claimed. Once Firefox is installed, the permanent test page can be opened in it in one click; the interaction harness would need a WebDriver port.

A Step press takes **0.62 ms on average** over 100 presses, including the DOM update. The requirement allows 100 ms.

### 7.3 Bugs found and fixed

Three real defects were found by testing and fixed:

1. **CMP explanation read the wrong zero flag.** The sentence used the flag value from before the subtraction, so equal values were described as unequal. The explanation now reads the state after the instruction, and a permanent test covers it.
2. **The UI element cache used the wrong keys.** The cache stored camelCase names while the HTML ids are hyphenated, so rendering silently did nothing. The cache now uses the hyphenated ids, and the 80 UI checks would catch a regression.
3. **Three text colours failed the contrast guideline.** White on the flag green measured 3.41:1 and the error red 4.38:1. Both colours were darkened and the line numbers switched to the muted colour.

---

## 8. Code simplicity audit

The audit asked seven questions of every file and function: what it does, which requirement needs it, why it is written that way, whether a simpler way exists, what breaks if it is removed, whether a student can explain it in 30 seconds, and whether to keep, simplify or remove it.

### 8.1 Limits

| Limit | Required | Actual |
|---|---|---|
| Lines per function | 25 maximum | 24 (`loadFromEditor`) |
| Control-flow nesting | 3 maximum | 2 |
| Lines per file | 300 maximum | 300 (`ui.js`, exactly at the limit) |
| Duplicate logic | none | none found after the audit |
| Unused code | none | none; all 34 CSS selectors are used |

### 8.2 Main simplifications

1. **One mask helper instead of three copies.** The parser and the executor each defined `maskOf()` returning 0xFF or 0xFFFF. Both now call `Cpu.maskOf()`.
2. **One guard for Step and Run.** The two entry points repeated the same "no program loaded" and "step limit" checks and messages. `Sim.guard()` now performs both.
3. **One reload path in the UI.** Step and Run each contained the same "if the code changed, reload it" block. `ensureLoaded()` replaces both, and the single-use `setStepCount()` was inlined.

The audit added 42 missing function comments, as required by the project rules. Honest accounting: file size grew by 25 lines overall, but **8 lines of actual code were removed**. Nothing visible was removed, and all tests were re-run after every change. The full tables for all 10 files and 97 functions are in `CODE_JUSTIFICATION.md`.

---

## 9. Requirements coverage

### 9.1 Mandatory functional requirements

| Area | Requirement | Status |
|---|---|---|
| Editor | FR-1 type or paste assembly | Done |
| Line marker | FR-2 highlight the next instruction | Done |
| Examples | FR-3 load a ready-made program | Done |
| Syntax | FR-4 labels, comments, case, blank lines | Done |
| Numbers | FR-5 decimal, hex, binary | Done |
| Controls | FR-6 Step, FR-7 Run with limit, FR-8 Reset | Done |
| Finish | FR-9 "Program finished" | Done |
| Registers | FR-12 AX–DX with 8-bit halves | Done |
| Highlights | FR-13 registers, FR-14 flags | Done |
| Explanation | FR-17 plain English with real values | Done |
| Errors | FR-18 line number and teaching message | Done |

### 9.2 Non-functional requirements

| Requirement | Evidence |
|---|---|
| NFR-1 offline, no build step | opened from disk in all tested browsers |
| NFR-2 current Chrome, Edge, Firefox | Chrome 158 and Edge 158 verified; Firefox not tested (see 7.2) |
| NFR-3 plain HTML/CSS/JS, no frameworks | script tags only; no imports, no packages |
| NFR-4 Step under 100 ms | 0.62 ms average, measured over 100 presses |
| NFR-5 readable, commented | one-line "why" comment on every function |
| NFR-6 usable at 360 px | verified at 360 × 740, no horizontal scroll |
| NFR-7 simplicity limits | function 24/25, nesting 2/3, file 300/300 |
| NFR-8 justified code | full audit in `CODE_JUSTIFICATION.md` |
| NFR-9 traceable work | every change in `CHANGELOG.md` |
| NFR-10 comments explain why | comment audit in `CODE_JUSTIFICATION.md` |

Optional requirements (FR-10 to FR-11 and FR-15 to FR-19) were intentionally not built; they are stretch features and were not approved for this submission.

---

## 10. Limitations

- Only 13 instructions are supported. Memory operands, the stack and `CALL`/`RET` are rejected with a clear message.
- Only AX, BX, CX and DX are shown. SI, DI, SP, BP and IP are not implemented.
- Values cannot be switched between hex, decimal and binary on screen. Registers are shown in hex; explanations use decimal.
- Programs cannot be saved or exported.
- Label names are case-insensitive; the explanation shows the normalised lowercase form (for example, a user who writes `addLoop:` sees `addloop` in the jump sentence).
- Firefox was not tested: it could not be installed without administrator approval. Chrome and Edge are both Chromium, so only one browser engine was verified, and NFR-2 is partially met.

---

## 11. Future work

The natural next steps are the approved stretch features: a speed slider for animated running, a value-format toggle, a stack view with `PUSH`/`POP`, a memory table, `MUL`/`DIV`, step-back, and log export. A second improvement is a Firefox version of the interaction harness, either through WebDriver or by making the harness browser-neutral. Finally, the optional Windows `.exe` wrapper would let the tool be distributed without a browser, but the plain web page remains the primary delivery because it is the most portable.

---

## 12. Demonstration

The full demo script is in `DEMO_SCRIPT.md`. It follows the four scenarios in the product requirements:

1. Load **Add two numbers** and press Step three times: show AX change from 0 to 5 to 8 and the final explanation.
2. Load **Compare values**, step to `CMP AX, BX`: show ZF lighting up and explain why the following `JE` is taken.
3. Load **Countdown loop**: show CX decreasing and AX increasing, one iteration at a time.
4. Type `MOVE AX, 5`: show the red teaching error and the "Did you mean MOV?" hint.

Each scenario was executed against the final build while writing the script.

---

## 13. Conclusion

The project delivers a complete, offline 8086 visual simulator for the required instruction set. It meets every mandatory functional requirement and the non-functional requirements that can be demonstrated in this environment. The engine is separated from the screen, the flag rules follow the 8086 specification including its two well-known exceptions, and every step is explained in plain English.

The most valuable outcome is not the instruction count but the feedback loop: the student changes one line, presses Step, and immediately sees the register, the flags and a sentence that connects the two. That is the part a textbook cannot provide, and it is the reason the tool is worth using in a first microprocessor course.

---

## Appendix A: Example programs

**Add two numbers**

```asm
; Add two numbers
MOV AX, 5
MOV BX, 3
ADD AX, BX
```

**Compare values**

```asm
; Compare two equal values and jump accordingly
MOV AX, 5
MOV BX, 5
CMP AX, BX
JE equal
MOV AX, 0
JMP done
equal:
MOV AX, 1
done:
```

**Countdown loop**

```asm
; Count down from 5, adding 1 to AX each time
MOV CX, 5
MOV AX, 0
again:
INC AX
LOOP again
```

**Sum 1 to 5**

```asm
; Add 1 + 2 + 3 + 4 + 5 into AX
MOV AX, 0
MOV CX, 5
MOV BX, 1
addloop:
ADD AX, BX
INC BX
LOOP addloop
```

## Appendix B: File map

| Path | Lines | Purpose |
|---|---|---|
| `index.html` | 73 | screen skeleton and script order |
| `css/style.css` | 266 | layout, colours, highlights, responsive rules |
| `js/cpu.js` | 86 | registers, flags, CPU state, 8/16-bit access |
| `js/parser.js` | 247 | parser and teaching errors |
| `js/executor.js` | 158 | instruction handlers and flag formulas |
| `js/sim.js` | 132 | public API and state diff |
| `js/explain.js` | 153 | explanation sentences |
| `js/examples.js` | 64 | four example programs |
| `js/ui.js` | 300 | rendering and event handlers |
| `tests/tests.html` | 277 | 62 permanent checks |

Supporting documents: `README.md` (how to run), `CHANGELOG.md` (every change), `CODE_JUSTIFICATION.md` (audit), `PROGRESS.md` (phase status), `BUGS.md` (found and closed defects), and `docs/` (the original project documents).
