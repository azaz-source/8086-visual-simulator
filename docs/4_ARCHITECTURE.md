# Architecture: 8086 Visual Simulator

## 1. Overview
A client-only web app. No server, no database, no build step. The **engine** (logic) and the **UI** (screen) are separate so they can be built and tested independently.

```
 ┌────────────────────────── Browser ───────────────────────────┐
 │                                                              │
 │   ┌──────────┐   source text   ┌────────────────────────┐    │
 │   │          │ ──────────────► │        ENGINE          │    │
 │   │    UI    │                 │  parser → cpu → exec   │    │
 │   │ (ui.js)  │ ◄────────────── │  (Sim.* API)           │    │
 │   └────┬─────┘   StepResult    └────────────────────────┘    │
 │        │                                   ▲                 │
 │        │ reads                             │ reads           │
 │        ▼                                   │                 │
 │   ┌──────────┐                       ┌─────┴──────┐          │
 │   │ examples │                       │  explain   │          │
 │   │  .js     │                       │   .js      │          │
 │   └──────────┘                       └────────────┘          │
 └──────────────────────────────────────────────────────────────┘
```

**Rule:** the engine never touches the page (DOM). The UI never does CPU math.

## 2. Folder structure
```
8086-simulator/
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── parser.js      (A1) text → instruction list
│   ├── cpu.js         (A1) registers, flags, program counter
│   ├── executor.js    (A1) runs one instruction, sets flags
│   ├── explain.js     (A4) builds plain-English explanation
│   ├── examples.js    (A4) example programs
│   ├── sim.js         (A1) public API: Sim.load/step/run/reset
│   └── ui.js          (A2) rendering and button handlers
├── tests/
│   └── tests.html     (A3) opens in browser, shows pass/fail table
├── report/            (report, VIVA_QUESTIONS.md)
├── desktop/           (OPTIONAL, Phase 7 only: Electron wrapper)
├── docs/              (the 9 project documents)
├── TASKS.md  HANDOFF.md  BUGS.md
├── CHANGELOG.md  CODE_JUSTIFICATION.md  PROGRESS.md   (copies of docs 6, 7, 8, kept up to date)
```

Script load order in `index.html` (important):
`cpu.js` → `parser.js` → `executor.js` → `explain.js` → `examples.js` → `sim.js` → `ui.js`

## 3. Modules
| Module | Responsibility | Depends on |
|---|---|---|
| `cpu.js` | Holds state: registers, flags, `pc`. Helpers to read/write 8-bit and 16-bit registers | none |
| `parser.js` | Converts source text to `Instruction[]` and a label map; returns errors | none |
| `executor.js` | `execute(instruction, cpu)`: performs the operation, sets flags, returns what changed | cpu |
| `explain.js` | `explain(instruction, changes)` returns a sentence | none |
| `sim.js` | Combines the above into the public API | all engine modules |
| `ui.js` | Draws screen, handles clicks, calls `Sim` | sim, examples |

## 4. Data structures

### CPU state
```js
{
  regs: { AX: 0, BX: 0, CX: 0, DX: 0 },   // stored as 16-bit numbers 0..65535
  flags: { ZF: 0, CF: 0, SF: 0, OF: 0 },
  pc: 0,          // index of next instruction
  steps: 0,       // steps run so far
  halted: false
}
```
8-bit registers (`AL`, `AH`, ...) are **views** of the 16-bit ones: `AL` = low byte of `AX`, `AH` = high byte. Never store them separately.

### Instruction (parser output)
```js
{ op: "ADD", dest: "AX", src: "BX", srcType: "reg",   // srcType: "reg" | "imm" | null
  line: 4,            // source line number (1-based), for highlighting and errors
  text: "ADD AX, BX" }
```
Jump instructions use `target: "label"`. The parser also returns `labels: { again: 2 }` (label → instruction index).

### Parse result
```js
{ ok: true, program: [Instruction...], labels: {...} }
{ ok: false, errors: [ { line: 4, message: "..." } ] }
```

## 5. Public API (the contract)

```js
Sim.load(sourceText)   // → { ok, errors? }   parses and resets the CPU
Sim.step()             // → StepResult        runs one instruction
Sim.run(maxSteps=1000) // → StepResult[]      runs until end / error / limit
Sim.reset()            // → CpuState          back to initial state
Sim.getState()         // → CpuState (copy)
Sim.getProgram()       // → Instruction[]     for line highlighting
```

### StepResult
```js
{
  ok: true,
  line: 4,                           // line that just ran
  instruction: "ADD AX, BX",
  changes: {
    regs:  { AX: { from: 3, to: 8 } },       // only registers that changed
    flags: { ZF: { from: 1, to: 0 } }        // only flags that changed
  },
  jumped: false,                     // true if a jump was taken
  nextLine: 5,                       // line to highlight next, or null if finished
  explanation: "Added BX (5) to AX (3). Result 8 stored in AX. Zero flag is 0.",
  finished: false,                   // true if program ended
  error: null                        // or { line, message }
}
```
On error: `ok: false`, `error` set, other fields best-effort. The UI must show the error and stop auto-run.

## 6. Execution flow (one Step)
```
Step button
  → ui.js calls Sim.step()
      → sim.js reads program[cpu.pc]
      → executor.execute(instruction, cpu)       // updates regs/flags/pc
      → compares before/after state → changes
      → explain.explain(instruction, changes)    // sentence
      → returns StepResult
  → ui.js: highlight line, flash changed regs/flags, show explanation
```

## 7. Key technical decisions
| Decision | Reason |
|---|---|
| Plain JS, no framework | Zero setup, runs offline, easy to explain in viva |
| Classic scripts + `Sim` global | ES modules break on `file://` |
| Engine separate from UI | Parallel work by agents; testable without a screen |
| 8-bit regs as views | Prevents AX/AL getting out of sync (classic bug) |
| 1000-step limit | Stops infinite loops from freezing the page |
| Flags computed from N-bit math | Matches real 8086 behavior (see `2_REQUIREMENTS.md` section 3) |

## 8. Stretch-feature hooks (do not build yet)
- **Stack/memory:** add `memory: Uint8Array(65536)` and `sp` to CPU state; add `PUSH`/`POP` to executor.
- **Step back:** keep an array of `changes`; undo by applying `from` values in reverse.
- **Export log:** concatenate each StepResult's `instruction` + `explanation`.

## 9. Simplicity rules for the code
These keep the code easy to explain. They are checked in `7_CODE_JUSTIFICATION.md`.
- Prefer a **lookup table** (an object mapping `"ADD"` to its handler function) over a long `if/else` chain.
- One function does one job. No function over 25 lines.
- Do not build an abstraction (class, helper, config) that is used only once.
- Avoid clever one-liners; clear beats short.
- Delete unused variables, functions and files.

## 10. Testing
`tests/tests.html` loads the engine scripts, runs the test table from `2_REQUIREMENTS.md` section 4 through `Sim.load` / `Sim.step`, and shows a green/red pass-fail table. No UI needed.

## 11. Optional packaging (Phase 7, owner approval required)
Goal: a Windows `.exe` **without touching** `js/` or `css/`.

```
desktop/
├── package.json      (name, version, "main": "main.js", electron as devDependency)
└── main.js           (about 15 lines: open a window that loads ../index.html)
```
Build with `electron-packager` (or `electron-builder`) on a Windows machine. Output goes to a `dist/` folder.

| Point | Detail |
|---|---|
| Needs | Node.js and npm installed, internet during the build only |
| Size | Large (around 100 MB or more) because Electron includes a browser |
| Risk | Unsigned `.exe` files may trigger antivirus warnings; test on the demo laptop |
| Fallback | `index.html` always works on its own |
| Rule | This is the **only** place where npm is allowed, and it stays inside `desktop/` |
