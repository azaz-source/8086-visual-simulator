# CODE_JUSTIFICATION: the AI questions its own code

**Purpose:** keep the code as small and simple as possible, so the student can read it and explain it to the teacher. The AI must **interrogate every part of its own code** and prove it is needed, or simplify it, or delete it.

**When:** at the end of every phase that creates or edits code (Phases 1 to 3), as the main task of Phase 4, and once more before Phase 6. After every simplification, rerun all tests.

**Who:** the A3 hat (QA), acting as a strict reviewer of the code written by A1, A2 and A4. Be tough: the author is the same AI, so do not go easy.

## 1. The seven questions
For **every file, every function, and every comment or group of lines** that is not trivial, answer:

| # | Question | Allowed answers |
|---|---|---|
| Q1 | **What does it do?** (one plain sentence) | free text |
| Q2 | **Is it necessary?** Which requirement ID needs it? | `Required (FR-x / NFR-x)` / `Nice to have` / `Not needed` |
| Q3 | **Why is it done this way?** | free text, one sentence |
| Q4 | **Is there a simpler way?** What would it look like, in how many lines? | free text |
| Q5 | **If removed, what breaks?** | nothing / named test / named feature |
| Q6 | **Could a student explain it in 30 seconds?** | yes / no |
| Q7 | **Decision** | `KEEP` / `SIMPLIFY` / `REMOVE` |

**Rules for the decision**
- `Not needed` → `REMOVE`.
- `Nice to have` → ask the owner (it may be a stretch feature).
- Q6 = no → `SIMPLIFY`, or add a "why" comment, or split the function.
- A simpler way exists and tests still pass → `SIMPLIFY`.
- Removing something that changes visible behavior → ask the owner first.

## 2. Comment audit
For **every comment** in the code, ask:

| Check | If the answer is bad |
|---|---|
| Does it explain **why** (not just repeat **what** the code says)? | Rewrite it, or delete it |
| Is it still true after the latest changes? | Fix or delete it |
| Would a student need it to understand the code in a viva? | If no, delete it |
| Is there a better variable or function **name** that makes the comment unnecessary? | Rename and delete the comment |

Bad: `// add 1 to counter` above `counter = counter + 1`.
Good: `// CF is not changed by INC on the real 8086, so we skip it here`.

Every function keeps its one-line description comment (a rule in `3_AGENTS.md`).

## 3. Complexity limits (hard checks)
Verify these numbers for every file and record the result.

| Limit | Value |
|---|---|
| Lines per function | 25 maximum |
| Nesting depth (if/for inside if/for) | 3 maximum |
| Lines per file | 300 maximum |
| Duplicate code | none; if the same logic appears twice, merge it |
| Unused variables, functions, files | none |
| Abstractions used only once (helper, class, config object) | remove them |

## 4. Typical simplifications to look for
- A long `if / else if` chain choosing an instruction → replace with **one lookup table** mapping name to handler.
- Separate code for ADD, SUB and CMP that repeats the same flag math → **one shared flag function**.
- Separate 8-bit and 16-bit code paths → **one function with a `bits` parameter** (8 or 16).
- Hand-written loops where a built-in (`map`, `filter`, `find`) is clearer.
- Deep state kept in many places → keep it in **one CPU state object**.
- Defensive checks for cases the parser already rules out.
- Over-clever one-liners → write the plain version.
- Code or CSS left over from an earlier attempt.

## 5. Red flags (stop and fix)
- The AI cannot explain a block in one plain sentence.
- A function has more than one job (the name contains "and").
- A feature exists that no requirement asked for.
- A comment says "TODO", "hack", or "temporary".
- Test results changed after a "simplification" (revert it and log it).

## 6. What the AI must deliver
After each audit, fill the tables below inside `CODE_JUSTIFICATION.md` (root copy), **one section per file**.

### Per-file table
```
## js/executor.js   (audit date: ____, phase: ____)
Lines before: __   Lines after: __   Functions: __   Longest function: __ lines   Max nesting: __

| Function / block | Q1 What it does | Q2 Needed? (req ID) | Q3 Why this way | Q4 Simpler way | Q5 If removed | Q6 Explainable? | Q7 Decision |
|---|---|---|---|---|---|---|---|
| execute() | | | | | | | |
| setFlagsAdd() | | | | | | | |

Comment audit: __ comments checked, __ deleted, __ rewritten, __ kept.
Complexity limits: PASS / FAIL (details)
```

### Summary table (top of the file)
| File | Lines before | Lines after | Removed | Simplified | Kept | Limits |
|---|---|---|---|---|---|---|
| js/parser.js | | | | | | |
| js/cpu.js | | | | | | |
| js/executor.js | | | | | | |
| js/sim.js | | | | | | |
| js/explain.js | | | | | | |
| js/examples.js | | | | | | |
| js/ui.js | | | | | | |
| css/style.css | | | | | | |
| index.html | | | | | | |

## 7. After the audit
1. Make the `SIMPLIFY` and `REMOVE` changes (one `CHANGELOG.md` entry each, type `SIMPLIFY`).
2. Rerun **all** tests. If anything fails, revert that change and note it.
3. Report to the owner in `PROGRESS.md`: total lines saved, the 3 biggest simplifications, and any `Nice to have` items that need the owner's decision.
4. Give the owner a short "explain it like I'm the student" paragraph for each file.

## 8. Questions the AI should also ask the owner
- "This feature is not in the requirements. Remove it or keep it as a stretch feature?"
- "This code handles a rare case. The simpler version ignores it. Which do you prefer?"
- "I can reduce this file by about N lines but the code becomes slightly less flexible. Do you want that?"

## Audit history
| Phase | Date | Result |
|---|---|---|
| 0 | 2026-12-11 | No code yet; skeleton only. First audit at the end of Phase 1. |
| 2 | 2026-12-11 | Interim limit check: every file under 300 lines, functions under 25 lines after splitting the test page, one unused export removed. Full seven-question audit stays the main task of Phase 4. |
| 3 | 2026-12-11 | Interim wiring audit: `js/ui.js` rebuilt from 149 to 300 lines (26 functions; longest `loadFromEditor`, 24 lines; max control nesting 3). Removed the unused public export and the unused module global. A browser test caught a wrong element-id cache; fixed. All limits pass. Full seven-question audit stays Phase 4. |

# Phase 4 full audit (A3 QA, 2026-12-11)

## Summary table
"Lines before" is the Phase 3 commit (`eca7d07`); "after" is this audit. "Removed" counts abstractions deleted (not lines). "Simplified" counts functions or blocks rewritten smaller. "Kept" counts functions that passed unchanged in shape.

| File | Lines before | Lines after | Removed | Simplified | Kept | Limits |
|---|---|---|---|---|---|---|
| js/cpu.js | 80 | 86 | 0 | 1 | 8 | PASS |
| js/parser.js | 247 | 247 | 1 | 1 | 20 | PASS |
| js/executor.js | 157 | 158 | 1 | 1 | 16 | PASS |
| js/sim.js | 128 | 132 | 0 | 1 | 9 | PASS |
| js/explain.js | 140 | 153 | 0 | 0 | 16 | PASS |
| js/examples.js | 63 | 64 | 0 | 0 | 1 | PASS |
| js/ui.js | 300 | 300 | 1 | 2 | 27 | PASS |
| css/style.css | 266 | 266 | 0 | 0 | 4 blocks | PASS |
| index.html | 73 | 73 | 0 | 0 | 4 blocks | PASS |
| tests/tests.html | 236 | 277 | 0 | 0 | 2 + 62 checks | PASS |

**Totals:** 3 duplicate abstractions removed (8 code lines), 2 duplicated blocks merged, 42 missing function comments added, 3 contrast comments added. Net file growth +25 lines, all of it comments required by rule 4 of `3_AGENTS.md`; code lines saved: 8. No file over 300 lines, no function over 25 lines, no control nesting over 3, no unused selector (34/34 used).

## js/cpu.js   (audit date: 2026-12-11, phase: 4)
Lines before: 80   Lines after: 86   Functions: 8   Longest function: writeReg, 10 lines   Max nesting: 1

| Function / block | Q1 What it does | Q2 Needed? (req ID) | Q3 Why this way | Q4 Simpler way | Q5 If removed | Q6 Explainable? | Q7 Decision |
|---|---|---|---|---|---|---|---|
| isRegister() | Checks a name is one of the 12 registers | Required (FR-4, FR-12) | One lookup table is the single truth | No | Parser would accept junk register names | yes | KEEP |
| regBits() | Returns 8 or 16 for a register | Required (FR-12) | Parser and executor share one width source | No | Size errors and masks become guesses | yes | KEEP |
| maskOf() | Returns 0xFF or 0xFFFF | Required (FR-5, FR-6) | Was copied in parser and executor; one copy is enough | No; already 3 lines | Wrapping and range checks break | yes | KEEP (added by this audit) |
| createState() | Builds a fresh zeroed CPU | Required (FR-8) | New object each time, so Reset cannot share stale data | No | Reset and load have no state | yes | KEEP |
| copyState() | Deep-copies the CPU | Required (FR-13, FR-14) | Diff needs an unchanged "before" snapshot | No | Change highlights and safe getState break | yes | KEEP |
| parentOf() | Maps AL/AH to AX | Required (FR-12) | 8-bit names are views of a 16-bit parent | No (1 line) | Half-register reads and writes break | yes | KEEP |
| readReg() | Reads an 8- or 16-bit register | Required (FR-12) | Shift by 8 for H, mask for L | No | Every instruction loses operands | yes | KEEP |
| writeReg() | Writes a whole or half register | Required (FR-12) | Half write merges one byte into the parent | No | MOV to AL/AH corrupts AX | yes | KEEP |

Comment audit: 10 comments checked, 0 deleted, 0 rewritten, 10 kept (1 added).
Complexity limits: PASS (10/25 lines, nesting 1/3, 86/300 lines, no unused).

## js/parser.js   (audit date: 2026-12-11, phase: 4)
Lines before: 247   Lines after: 247   Functions: 20   Longest function: readLine, 17 lines   Max nesting: 2

| Function / block | Q1 What it does | Q2 Needed? (req ID) | Q3 Why this way | Q4 Simpler way | Q5 If removed | Q6 Explainable? | Q7 Decision |
|---|---|---|---|---|---|---|---|
| parse() | Turns the whole text into a program or error list | Required (FR-4, FR-5, FR-18) | One pass, then sort all errors by line | No | Nothing can load | yes | KEEP |
| readLine() | Handles comment, optional label, instruction | Required (FR-4) | Keeps per-line rules in one place | No | Labels and comments break | yes | KEEP |
| stripComment() | Removes `;` and trailing spaces | Required (FR-4) | Plain `indexOf`, no regex needed | No | Comments become syntax errors | yes | KEEP |
| takeLabel() | Splits `again: MOV ...` | Required (FR-4) | Regex for valid names; colon check for the teaching error | No | Labels break or give a vague error | yes | KEEP |
| parseLine() | Chooses two-operand, one-operand or jump | Required (FR-4) | Three operand shapes need three branches | A dispatch table would still need the same three calls | Unknown instructions are accepted | yes | KEEP |
| parseTwo() | Parses MOV/ADD/SUB/CMP/AND/OR/XOR | Required (FR-4, FR-5) | All seven share one operand pattern | No | Arithmetic and logic instructions | yes | KEEP |
| parseOne() | Parses INC/DEC | Required (FR-4) | Small dedicated shape | No | INC and DEC | yes | KEEP |
| parseJump() | Parses JMP/JE/JNE/LOOP targets | Required (FR-4) | Validates a plain label name | No | All jumps and LOOP | yes | KEEP |
| parseRegister() | Reads a destination register | Required (FR-4, FR-18) | Memory operands get their own clear message | No | `[BX]` gets a confusing error | yes | KEEP |
| parseSource() | Reads a register or immediate | Required (FR-5) | Keeps `kind` so the executor knows which | No | Source operands | yes | KEEP |
| parseNumber() | Reads decimal, hex or binary with sign | Required (FR-5) | Four explicit patterns, easy to read | No | All immediate values | yes | KEEP |
| sizeMismatch() | Rejects AX with BL | Required (FR-18) | Message names both widths | No | Silent wrong-size copy | yes | KEEP |
| rangeProblem() | Checks an immediate fits the width | Required (FR-5, FR-18) | Unsigned max and signed min both checked | No | Overflow hidden from the student | yes | KEEP |
| tooBig() | Builds the too-large message | Required (FR-18) | Adds an AX hint only for 8-bit destinations | Inline it, but the message is long and used once | A worse error message | yes | KEEP |
| tooSmall() | Builds the below-minimum message | Required (FR-18) | Same style as tooBig | Inline it; 3 lines | A worse error message | yes | KEEP |
| checkLabels() | Resolves forward jumps | Required (FR-4) | Runs after the whole file is read | No | Forward jumps cannot work | yes | KEEP |
| unknownInstruction() | Message plus optional hint | Required (FR-18) | Delegates the distance rule to suggest() | No | Plain unknown-op message only | yes | KEEP |
| suggest() | Finds a known op one edit away | Required (FR-18) | Owner chose the one-edit rule | No | No "Did you mean" hint | yes | KEEP |
| editDistance() | Classic Levenshtein distance | Required (FR-18) | Standard 16-line algorithm, explainable | No | suggest() cannot work | yes | KEEP |
| errorAt() | Builds `{line, message}` | Required (FR-18) | One error shape everywhere | No | UI error display breaks | yes | KEEP |

Comment audit: 22 comments checked, 0 deleted, 0 rewritten, 22 kept (4 added).
Complexity limits: PASS (17/25 lines, nesting 2/3, 247/300 lines). Removed the duplicate `maskOf` (now `Cpu.maskOf`).

## js/executor.js   (audit date: 2026-12-11, phase: 4)
Lines before: 157   Lines after: 158   Functions: 16   Longest function: add, 10 lines   Max nesting: 1

| Function / block | Q1 What it does | Q2 Needed? (req ID) | Q3 Why this way | Q4 Simpler way | Q5 If removed | Q6 Explainable? | Q7 Decision |
|---|---|---|---|---|---|---|---|
| HANDLERS table | Maps each op to its function | Required (FR-6) | A lookup replaces a 13-branch if-chain | No | execute() cannot dispatch | yes | KEEP |
| BITWISE table | Holds AND, OR, XOR functions | Required (FR-6) | One `logic()` body, only the verb changes | No | Logic instructions cannot share one body | yes | KEEP |
| execute() | Advances pc, then runs the handler | Required (FR-6) | Jump handlers overwrite the advanced pc | No | Stepping does nothing | yes | KEEP |
| move() | Copies the operand into the destination | Required (FR-6) | MOV has no flags to set | No | MOV | yes | KEEP |
| add() | Adds and sets all four flags | Required (FR-6, FR-14) | Unsigned carry and signed overflow use different tests | No | ADD results and flags | yes | KEEP |
| subtract() | Subtracts and sets all four flags | Required (FR-6, FR-14) | Borrow rule differs from ADD's carry | No | SUB | yes | KEEP |
| compare() | Subtracts but keeps the destination | Required (FR-6, FR-14) | CMP is a throw-away subtraction | No | CMP and every JE/JNE example | yes | KEEP |
| increment() | Adds 1, leaves CF alone | Required (FR-6, FR-14) | Real 8086 rule; test table row 6 locks it | No | INC and its flag test | yes | KEEP |
| decrement() | Subtracts 1, leaves CF alone | Required (FR-6, FR-14) | Same real 8086 rule | No | DEC | yes | KEEP |
| logic() | Runs AND/OR/XOR, clears CF and OF | Required (FR-6, FR-14) | Shared body, BITWISE picks the operation | No | All three logic instructions | yes | KEEP |
| jump() | Sets pc to the target | Required (FR-6) | Unconditional | No | JMP | yes | KEEP |
| jumpIfZero() | Jumps when ZF = 1 | Required (FR-6) | Explicit condition reads like the design table | No | JE | yes | KEEP |
| jumpIfNotZero() | Jumps when ZF = 0 | Required (FR-6) | Mirror of JE | Merge with JE? Two tiny functions are clearer | JNE | yes | KEEP |
| loop() | Decrements CX, jumps while non-zero | Required (FR-6) | Owner confirmed real wrap at CX = 0 | No | LOOP and the loop examples | yes | KEEP |
| operandValue() | Returns a register value or immediate | Required (FR-6) | One place decides `srcType` | No | Every arithmetic instruction | yes | KEEP |
| setZeroAndSign() | Sets ZF and SF from a result | Required (FR-14) | Identical for every arithmetic/logic result | No | ZF/SF everywhere | yes | KEEP |
| setSubtractFlags() | Sets CF as borrow and OF for SUB/CMP | Required (FR-14) | SUB and CMP share exactly these two rules | No | SUB/CMP flags | yes | KEEP |
| signBitOf() | Returns 0x80 or 0x8000 | Required (FR-14) | Kept because four overflow tests use it | No | SF/OF tests | yes | KEEP |

Comment audit: 18 comments checked, 0 deleted, 0 rewritten, 18 kept (5 added).
Complexity limits: PASS (10/25 lines, nesting 1/3, 158/300 lines). Removed the duplicate `maskOf` (now `Cpu.maskOf`).

## js/sim.js   (audit date: 2026-12-11, phase: 4)
Lines before: 128   Lines after: 132   Functions: 9   Longest function: step, 22 lines   Max nesting: 2

| Function / block | Q1 What it does | Q2 Needed? (req ID) | Q3 Why this way | Q4 Simpler way | Q5 If removed | Q6 Explainable? | Q7 Decision |
|---|---|---|---|---|---|---|---|
| load() | Parses, resolves targets, resets the CPU | Required (FR-1, FR-3, FR-4) | Forward jumps need the finished label map | No | No program can start | yes | KEEP |
| reset() | Fresh CPU, same program | Required (FR-8) | Reset must keep the code for a rerun | No | Reset button | yes | KEEP |
| guard() | Shared "can Step or Run start?" check | Required (FR-6, FR-7) | Step and Run used two copies of the same words | No; already 6 lines | Inconsistent error wording | yes | KEEP (added by this audit) |
| step() | Runs one instruction and reports the diff | Required (FR-6, FR-9, FR-13, FR-14, FR-17) | Before/after copies isolate exactly what changed | No | The whole simulator | yes | KEEP |
| run() | Loops to the end, error or 1000 steps | Required (FR-7) | Owner confirmed the cap applies to Run only | No | Run button and limit test | yes | KEEP |
| getState() | Returns a CPU copy | Required (FR-12, FR-14) | A copy stops the UI writing to the engine | No | Panels cannot render | yes | KEEP |
| getProgram() | Returns a program copy | Required (FR-2) | A copy stops the UI editing the parsed code | No | First-line marker and empty check | yes | KEEP |
| diff() | Lists changed registers and flags | Required (FR-13, FR-14) | Only real changes should flash | No | No highlights | yes | KEEP |
| errorResult() | Builds an empty failed StepResult | Required (FR-6, FR-9) | One shape for every error path | No | UI would read missing fields | yes | KEEP |

Comment audit: 11 comments checked, 0 deleted, 0 rewritten, 11 kept (3 added).
Complexity limits: PASS (22/25 lines, nesting 2/3, 132/300 lines). Merged the duplicated precondition pair in `run()` into `guard()`.

## js/explain.js   (audit date: 2026-12-11, phase: 4)
Lines before: 140   Lines after: 153   Functions: 16   Longest function: flagClause, 15 lines   Max nesting: 2

| Function / block | Q1 What it does | Q2 Needed? (req ID) | Q3 Why this way | Q4 Simpler way | Q5 If removed | Q6 Explainable? | Q7 Decision |
|---|---|---|---|---|---|---|---|
| EXPLAINERS table | Maps each op to its sentence builder | Required (FR-17) | Same lookup idea as the executor | No | explain() cannot choose text | yes | KEEP |
| explain() | Joins the operation sentence and flag sentences | Required (FR-17) | Flags are appended once for every op | No | No explanations at all | yes | KEEP |
| movedText() | Describes MOV with real values | Required (FR-17) | Reads the stored value so the student can compare | No | MOV explanation | yes | KEEP |
| addedText() | Describes ADD and its result | Required (FR-17) | Reads before and after states | No | ADD explanation | yes | KEEP |
| subtractedText() | Describes SUB and its result | Required (FR-17) | Same shape as ADD; separate wording is clearer | Merge with ADD? Different verb and operand order | SUB explanation | yes | KEEP |
| comparedText() | Names equality after CMP | Required (FR-17) | The result is discarded, so ZF is the useful fact | No | CMP explanation (the Phase 2 bug) | yes | KEEP |
| incrementedText() | Shows old to new for INC | Required (FR-17) | "went from X to Y" is concrete | No | INC explanation | yes | KEEP |
| decrementedText() | Shows old to new for DEC | Required (FR-17) | Same shape as INC | Merge? Only the verb differs, but two 6-line functions read better | DEC explanation | yes | KEEP |
| logicText() | Describes AND/OR/XOR | Required (FR-17) | `instruction.op` supplies the verb | No | Three logic explanations | yes | KEEP |
| jumpedText() | Describes JMP | Required (FR-17) | No condition to mention | No | JMP explanation | yes | KEEP |
| jumpIfZeroText() | Says whether JE was taken and why | Required (FR-17) | Reads ZF after the step | No | JE explanation | yes | KEEP |
| jumpIfNotZeroText() | Says whether JNE was taken and why | Required (FR-17) | Mirror condition | No | JNE explanation | yes | KEEP |
| loopText() | Says whether LOOP jumped | Required (FR-17) | New CX value decides | No | LOOP explanation | yes | KEEP |
| sourceText() | Formats "BX (3)" or plain 3 | Required (FR-17) | Six sentence builders share it | No | Operand wording repeats or goes wrong | yes | KEEP |
| flagSentence() | Builds clauses only for changed flags | Required (FR-17) | Unchanged flags would add noise; CMP skips ZF because comparedText says it | No | Long, repetitive explanations | yes | KEEP |
| flagClause() | Chooses wording for ZF, SF, CF or OF | Required (FR-17) | One branch per flag, all readable | No | Changed flags unexplained | yes | KEEP |
| carryClause() | Explains carry for ADD, borrow for SUB | Required (FR-17) | The physical meaning differs | No | Wrong CF wording | yes | KEEP |

Comment audit: 18 comments checked, 0 deleted, 0 rewritten, 18 kept (13 added).
Complexity limits: PASS (15/25 lines, nesting 2/3, 153/300 lines).

## js/examples.js   (audit date: 2026-12-11, phase: 4)
Lines before: 63   Lines after: 64   Functions: 1   Longest function: get, 3 lines   Max nesting: 0

| Function / block | Q1 What it does | Q2 Needed? (req ID) | Q3 Why this way | Q4 Simpler way | Q5 If removed | Q6 Explainable? | Q7 Decision |
|---|---|---|---|---|---|---|---|
| PROGRAMS data | Holds the four example programs | Required (FR-3) | Static data keeps example text out of `index.html` | No | Dropdown has no examples | yes | KEEP |
| get() | Returns an example by index | Required (FR-3) | Defaults to the first so a bad index cannot crash | No | Picker startup could crash | yes | KEEP |

Comment audit: 3 comments checked, 0 deleted, 0 rewritten, 3 kept (1 added).
Complexity limits: PASS (3/25 lines, nesting 0/3, 64/300 lines).

## js/ui.js   (audit date: 2026-12-11, phase: 4)
Lines before: 300   Lines after: 300   Functions: 27   Longest function: loadFromEditor, 24 lines   Max nesting: 2

| Function / block | Q1 What it does | Q2 Needed? (req ID) | Q3 Why this way | Q4 Simpler way | Q5 If removed | Q6 Explainable? | Q7 Decision |
|---|---|---|---|---|---|---|---|
| IIFE and state | Keeps helpers private; tracks dirty/loaded/error | Required (FR-1, FR-6) | Owner wanted no public export; state flags prevent stale runs | No | Globals leak and edits are ignored | yes | KEEP |
| cacheElements() | Looks up every stable id once | Required (FR-1, FR-6) | Repeated `getElementById` calls add nothing | No | Handlers get null elements | yes | KEEP |
| hex() | Pads a value to 2 or 4 hex digits | Required (FR-12) | Registers must show fixed width | No | Wrong-looking register text | yes | KEEP |
| buildRegisters() | Builds the four register cards once | Required (FR-12) | Later steps only change text | No | Register panel missing | yes | KEEP |
| buildFlags() | Builds the four flag boxes once | Required (FR-14) | Same reason as registers | No | Flag panel missing | yes | KEEP |
| setRegisterText() | Updates one `data-reg` node | Required (FR-12, FR-13) | Missing half registers are skipped safely | No | Half registers freeze | yes | KEEP |
| renderRegisters() | Draws 16-bit values and their views | Required (FR-12) | UI only reads engine state, never does CPU math | No | Registers never update | yes | KEEP |
| renderFlags() | Draws each flag lit or dark | Required (FR-14) | Always shows the 0/1 text too | No | Flags never update | yes | KEEP |
| setExplanation() | Shows the normal explanation bar | Required (FR-17) | Also clears the red error class | No | Error styling would stick | yes | KEEP |
| setError() | Shows the red bar, line number and marker | Required (FR-18) | Line and gutter both marked so the error is findable | No | Errors are hard to locate | yes | KEEP |
| setLine() | Moves or hides the current-line marker | Required (FR-2) | One loop clears old classes before setting the new row | No | No line highlight | yes | KEEP |
| buildGutter() | Rebuilds line numbers after an edit | Required (FR-1, FR-2) | Line count follows the textarea | No | Gutter and code disagree | yes | KEEP |
| flashChanges() | Marks changed rows and flags with amber | Required (FR-13, FR-14) | Clears old marks first so a second step is visible | No | No change feedback | yes | KEEP |
| mark() (nested) | Adds `.changed` and removes it after 900 ms | Required (FR-13) | Keeps the timer code in one place instead of two | No | Flashes never clear | yes | KEEP |
| applyState() | Copies CPU state into the panels | Required (FR-6, FR-8, FR-12, FR-14) | One render path after every action | No | Panels show stale values | yes | KEEP |
| setButtons() | Applies the button-state table | Required (FR-6, FR-7, FR-8) | One place prevents illegal clicks | No | Wrong buttons enabled after finish/error | yes | KEEP |
| loadFromEditor() | Parses the editor and paints the ready state | Required (FR-1, FR-3, FR-18) | One path for start, edit and example load | No | Nothing can load | yes | KEEP |
| ensureLoaded() | Reloads the editor only when dirty | Required (FR-6, FR-7) | Replaces two identical `dirty or not loaded` blocks | No; already 4 lines | Step/Run can use stale code | yes | KEEP (added by this audit) |
| onStep() | Runs one instruction or shows the parse error | Required (FR-6) | Delegates to `Sim.step()` | No | Step button | yes | KEEP |
| onRun() | Runs to the end, error or limit | Required (FR-7) | Shows the last result for explanation and button state | No | Run button | yes | KEEP |
| onReset() | Restores the start and keeps a parse error visible | Required (FR-8, FR-18) | Owner wanted the error to stay until the code is fixed | No | Reset button | yes | KEEP |
| onInput() | Marks code dirty and clears the view | Required (FR-1, FR-6) | The next Step must never run old code | No | Edits silently ignored | yes | KEEP |
| applyResult() | Paints one StepResult | Required (FR-6, FR-9, FR-17, FR-18) | Single place for text, line, flashes and finished state | No | No step feedback | yes | KEEP |
| onKeyDown() | Steps on Space or Enter outside a control | Required (FR-6) | Ignores the editor, picker and buttons so typing is safe | No | Keyboard shortcut only | yes | KEEP |
| populateExamples() | Fills the dropdown from Examples | Required (FR-3) | Keeps program text out of the HTML | No | Empty picker | yes | KEEP |
| loadExample() | Loads an example and parses it immediately | Required (FR-3) | Resets scroll and gutter so the program starts clean | No | Picker does nothing | yes | KEEP |
| wireEvents() | Attaches every listener once | Required (FR-1 to FR-8) | Called only from init | No | All controls dead | yes | KEEP |
| init() | Builds the screen and loads example 0 | Required (FR-3) | Runs on `DOMContentLoaded` | No | Blank page | yes | KEEP |

Comment audit: 30 comments checked, 0 deleted, 0 rewritten, 30 kept (15 added; one trailing comment moved above its line).
Complexity limits: PASS (24/25 lines, nesting 2/3, 300/300 lines). Removed `setStepCount()` (used once, now one inline assignment), merged two declarations, and added `ensureLoaded()` to replace two copies of the same check. Fifteen blank lines removed to stay at exactly 300.

## css/style.css   (audit date: 2026-12-11, phase: 4)
Lines before: 266   Lines after: 266   Blocks: 4   Max nesting: n/a

| Function / block | Q1 What it does | Q2 Needed? (req ID) | Q3 Why this way | Q4 Simpler way | Q5 If removed | Q6 Explainable? | Q7 Decision |
|---|---|---|---|---|---|---|---|
| `:root` variables | Holds every colour and the line height | Required (FR-13, FR-14, FR-18) | One palette keeps the screen consistent; line height must match `ui.js` | No | Colours and highlight offset become scattered | yes | KEEP |
| Layout and panels | Header, editor, registers, flags, explanation | Required (FR-12, FR-14, FR-17, NFR-6) | Flex column plus a two-column workspace | No | Page is unusable | yes | KEEP |
| Change and error styles | Amber flashes, current row, red marker | Required (FR-2, FR-13, FR-14, FR-18) | Visible change is the main teaching idea | No | No visual feedback | yes | KEEP |
| Responsive rules | Stacks panels on a narrow screen | Required (NFR-6) | 360 px was actually tested | No | Horizontal scrolling on phones | yes | KEEP |

Comment audit: 4 comments checked, 0 deleted, 0 rewritten, 4 kept (3 added: the contrast notes).
Complexity limits: PASS (266/300 lines). Accessibility fix: white on the flag green was 3.41:1 and red error text 4.38:1; the two colours are now darker (4.96:1 and 4.80:1) and line numbers use the 6.46:1 muted colour. All 34 selectors are used by the HTML or JS.

## index.html   (audit date: 2026-12-11, phase: 4)
Lines before: 73   Lines after: 73   Blocks: 4   Max nesting: n/a

| Function / block | Q1 What it does | Q2 Needed? (req ID) | Q3 Why this way | Q4 Simpler way | Q5 If removed | Q6 Explainable? | Q7 Decision |
|---|---|---|---|---|---|---|---|
| Header and example picker | Title, step count, example dropdown | Required (FR-3) | Native `select` needs no custom widget | No | No example loader | yes | KEEP |
| Editor and gutter | Textarea plus line-number column | Required (FR-1, FR-2) | Native textarea keeps typing and undo free | No | No way to enter code | yes | KEEP |
| Register, flag and explanation panels | Stable ids for the UI to render into | Required (FR-12, FR-14, FR-17, FR-18) | Empty containers let `ui.js` build repeated rows once | No | UI has nowhere to draw | yes | KEEP |
| Script order | Loads cpu, parser, executor, explain, examples, sim, ui | Required (NFR-1, NFR-3) | Classic scripts share globals, so order is the dependency list | No | `Cpu is not defined` errors | yes | KEEP |

Comment audit: 0 comments; the markup is self-describing, no comment needed.
Complexity limits: PASS (73/300 lines; markup has no control flow).

## tests/tests.html   (audit date: 2026-12-11, phase: 4)
Lines before: 236   Lines after: 277   Checks: 62   Max nesting: 2

| Function / block | Q1 What it does | Q2 Needed? (req ID) | Q3 Why this way | Q4 Simpler way | Q5 If removed | Q6 Explainable? | Q7 Decision |
|---|---|---|---|---|---|---|---|
| Harness (check/stateCheck/describe) | Runs a program and compares state in one line | Required (NFR-7, NFR-9) | Same engine files as the page, so a pass is real | No | No regression guard | yes | KEEP |
| Table and behaviour tests | Lock the 9-row table, jumps, LOOP, limit | Required (FR-6 to FR-9, FR-14) | Every rule has a named check | No | Flag regressions go unseen | yes | KEEP |
| Format tests (new) | Lock decimal, hex, binary and negatives | Required (FR-5) | The owner amendment `MOV AX, -5` needed a permanent check | No | Negative-number support could break silently | yes | KEEP (added) |
| Explanation tests (new) | One check per instruction's wording | Required (FR-17) | The Phase 2 CMP bug showed wording needs tests | No | Text regressions go unseen | yes | KEEP (added) |

Comment audit: 0 comments; test names are the documentation.
Complexity limits: PASS (277/300 lines, nesting 2/3). Added 18 checks (`runFormatTests`, `runExplanationTests`) and their helper `lastExplanation`, `checkExplanation`.

## Audit conclusions

**Three biggest simplifications**
1. **One `Cpu.maskOf()` instead of three copies.** The parser and executor each defined the same 0xFF/0xFFFF helper; both now call the CPU module (8 lines gone, one truth).
2. **`Sim.guard()` for Step and Run.** The two "no program / step limit" checks and their exact wording existed twice; now both entry points share one 6-line guard.
3. **`ui.ensureLoaded()` replaces two copies** of the `dirty or not loaded -> load` block, and the single-use `setStepCount()` was inlined.

**Nice to have items found:** none. Every block maps to a required FR or NFR; no stretch feature was added.

**Owner decisions needed:** none from this audit.

## Explain it like I'm the student (one paragraph per file)
- **js/cpu.js** — stores the four real 16-bit registers and the four flags. AL/AH are not stored separately: they are read and written as slices of AX, so they can never disagree with their parent.
- **js/parser.js** — reads the text one line at a time, strips comments, records labels and turns each instruction into a small object. It collects every error with its line number, then either returns the program or the sorted error list.
- **js/executor.js** — has one small function per instruction, chosen through a lookup table. The flag formulas implement the 8086 rules exactly, including the two quirks: INC/DEC do not touch CF, and logic instructions clear CF and OF.
- **js/sim.js** — is the public API. It copies the CPU before a step, runs one instruction, copies again and diffs the two states, so the UI receives exactly what changed plus the explanation and next line.
- **js/explain.js** — writes the plain-English sentence for each instruction using the real values, then adds one clause for each flag that actually changed.
- **js/examples.js** — holds the four ready-made programs as plain text arrays; nothing is parsed until the user picks one.
- **js/ui.js** — only draws and listens. Every button calls `Sim` and paints the returned result; it never does CPU arithmetic. A dirty flag forces a reload after any edit, so Step always runs the code currently on screen.
- **css/style.css** — sets the visual language: calm light panels, amber change flashes, a lit-green flag state and a red error state that now meets the 4.5:1 text contrast guideline.
- **index.html** — is the skeleton: semantic controls with stable ids, loaded scripts in dependency order, no program text hard-coded.
- **tests/tests.html** — runs the same engine scripts in the browser and checks 62 named behaviours, from the official flag table to every explanation sentence.

**Phase 4 audit result (2026-12-11):** full seven-question audit of 10 files and 97 functions. 3 duplicate abstractions removed, 2 duplicated blocks merged, 42 missing function comments added, 3 accessibility colours fixed, 18 permanent tests added. All 62 browser checks pass in Chrome and Edge (plus 49 Node engine checks and 80 UI checks); no limits exceeded. No owner decisions needed.

**Phase 6 final pass (2026-12-16):** re-checked every file against the same seven questions after the Phase 5 changes. No new duplicate code, no unused function, and no stale comment was found; the only code change was one example operand (`LOOP addLoop` -> `LOOP addloop`) so the source matches the lowercase name the explanation prints. Limits re-measured: longest function 24 lines, maximum control nesting 2, largest file `js/ui.js` at exactly 300 lines. Line counts in the report's file map re-verified against the files and unchanged. All suites re-run after the change: 62/62 test page, 80/80 UI, 49/49 engine, plus 31/31 Phase 6 checks covering the four examples, the official flag table and step-to-finish.
