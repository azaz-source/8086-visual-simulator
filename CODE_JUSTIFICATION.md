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
