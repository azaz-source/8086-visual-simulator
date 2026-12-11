# Project Requirements: 8086 Visual Simulator

Priority: **M** = must (MVP), **S** = stretch.

## 1. Functional requirements

### Editor and input
| ID | Requirement | P |
|---|---|---|
| FR-1 | User can type or paste assembly in a text editor | M |
| FR-2 | The next instruction to run is highlighted by line | M |
| FR-3 | Example dropdown loads a ready-made program into the editor | M |
| FR-4 | Syntax: one instruction per line, labels end with `:`, comments start with `;`, case-insensitive, blank lines allowed | M |
| FR-5 | Numbers allowed: decimal (`10`), hex (`0Ah`, `0x0A`), binary (`1010b`) | M |

### Execution
| ID | Requirement | P |
|---|---|---|
| FR-6 | **Step** runs exactly one instruction | M |
| FR-7 | **Run** executes until the end, error, or a 1000-step limit (prevents infinite loops) | M |
| FR-8 | **Reset** restores registers, flags and program counter to initial state | M |
| FR-9 | Program ends when the last instruction has run; UI shows "Program finished" | M |
| FR-10 | Speed slider for auto-run animation | S |
| FR-11 | Step back (undo) | S |

### Registers and flags
| ID | Requirement | P |
|---|---|---|
| FR-12 | Show AX, BX, CX, DX as 16-bit values, plus AH/AL, BH/BL, CH/CL, DH/DL | M |
| FR-13 | A register that changed in the last step is visually highlighted | M |
| FR-14 | Show ZF, CF, SF, OF as lit (1) or dark (0); changed flags highlighted | M |
| FR-15 | Toggle value display between hex, decimal and binary | S |
| FR-16 | Show SI, DI, SP, BP, IP | S |

### Explanation and errors
| ID | Requirement | P |
|---|---|---|
| FR-17 | After each step, show a plain-English explanation with the actual values | M |
| FR-18 | Errors show line number and a teaching message (see section 5) | M |
| FR-19 | Export execution log as text | S |

## 2. Instruction set (MVP)

Operands: register (`AX`, `AL`, ...) or immediate. No memory operands in MVP.

| Instruction | Operation | Flags affected |
|---|---|---|
| `MOV d, s` | d = s | none |
| `ADD d, s` | d = d + s | ZF CF SF OF |
| `SUB d, s` | d = d - s | ZF CF SF OF |
| `INC d` | d = d + 1 | ZF SF OF (**CF unchanged**) |
| `DEC d` | d = d - 1 | ZF SF OF (**CF unchanged**) |
| `CMP d, s` | computes d - s, discards result | ZF CF SF OF |
| `AND d, s` | d = d AND s | ZF SF; CF=0, OF=0 |
| `OR d, s` | d = d OR s | ZF SF; CF=0, OF=0 |
| `XOR d, s` | d = d XOR s | ZF SF; CF=0, OF=0 |
| `JMP label` | jump always | none |
| `JE label` | jump if ZF = 1 | none |
| `JNE label` | jump if ZF = 0 | none |
| `LOOP label` | CX = CX - 1; jump if CX != 0 | none |

Operand width (8 or 16 bit) is decided by the register used. Mixing widths (e.g. `MOV AL, BX`) is an error.

## 3. Flag rules (for N-bit result, N = 8 or 16)
- **ZF** = 1 if result (masked to N bits) is 0.
- **SF** = most significant bit of the result.
- **CF (add)** = 1 if the unsigned sum exceeds the N-bit maximum.
- **CF (sub/cmp)** = 1 if unsigned d < s (borrow).
- **OF (add)** = 1 if d and s have the same sign and the result has a different sign.
- **OF (sub/cmp)** = 1 if d and s have different signs and the result sign differs from d.

## 4. Test table (QA must pass all)
| Code | Expected result |
|---|---|
| `MOV AX, 5` then `ADD AX, 3` | AX=8, ZF=0 CF=0 SF=0 OF=0 |
| `MOV AL, 255` then `ADD AL, 1` | AL=0, ZF=1 CF=1 SF=0 OF=0 |
| `MOV AL, 127` then `ADD AL, 1` | AL=128, ZF=0 CF=0 SF=1 OF=1 |
| `MOV AX, 3` then `SUB AX, 5` | AX=FFFE, ZF=0 CF=1 SF=1 OF=0 |
| `MOV AX, 5` then `CMP AX, 5` | AX=5 unchanged, ZF=1 CF=0 SF=0 OF=0 |
| `MOV AL, 255`, `ADD AL, 1`, then `INC AL` | AL=1, CF stays 1 (INC does not touch CF) |
| `MOV AX, 0F0Fh` then `AND AX, 00FFh` | AX=000F, ZF=0 CF=0 OF=0 |
| `MOV AX, 7` then `XOR AX, AX` | AX=0, ZF=1 |
| `MOV CX, 3` then loop with `LOOP` body of `INC AX` | AX=3, CX=0 |

## 5. Error messages (teaching style)
| Case | Message |
|---|---|
| Unknown instruction | `Line 4: "MOVE" is not an instruction I know. Did you mean MOV?` |
| Wrong operand count | `Line 2: ADD needs two operands, like ADD AX, BX.` |
| Unknown register | `Line 3: "AY" is not a register. Try AX, BX, CX or DX.` |
| Size mismatch | `Line 5: AL is 8-bit but BX is 16-bit. Both must be the same size.` |
| Value too big | `Line 1: 300 does not fit in AL (max 255). Use AX instead.` |
| Missing label | `Line 6: Label "loop1" was never defined.` |
| Infinite loop | `Stopped after 1000 steps. Your program may be in an infinite loop.` |

## 6. Example programs (MVP)
1. **Add two numbers:** `MOV AX,5` / `MOV BX,3` / `ADD AX,BX`
2. **Compare values:** `MOV AX,5` / `MOV BX,5` / `CMP AX,BX` / `JE equal` ...
3. **Countdown loop:** `MOV CX,5` / `MOV AX,0` / `again: INC AX` / `LOOP again`
4. **Sum 1 to 5:** loop that adds a counter into AX

## 7. Non-functional requirements
| ID | Requirement |
|---|---|
| NFR-1 | Runs offline by opening `index.html` (no server, no build step). Must still hold inside the optional `.exe` |
| NFR-2 | Works in current Chrome, Edge, Firefox |
| NFR-3 | Plain HTML, CSS, JavaScript only; no frameworks |
| NFR-4 | Each Step updates the screen in under 100 ms |
| NFR-5 | Code is commented and readable by students |
| NFR-6 | Screen usable at 360 px wide (phone) for MVP layout |
| NFR-7 | **Simplicity:** no function longer than 25 lines, no nesting deeper than 3 levels, no file longer than 300 lines, no duplicated logic |
| NFR-8 | **Justified code:** every file and function is recorded and justified in `7_CODE_JUSTIFICATION.md`; unnecessary code is removed |
| NFR-9 | **Traceable work:** every change by the AI is recorded in `6_CHANGELOG.md` |
| NFR-10 | Comments explain **why**, not **what**; no comment that only repeats the code |

## 8. Packaging requirements (optional, Phase 7 only, owner approval needed)
| ID | Requirement | P |
|---|---|---|
| PKG-1 | Wrap the finished web app as a Windows `.exe` using Electron, with **no changes** to `js/` or `css/` | S |
| PKG-2 | Wrapper lives only in a separate `desktop/` folder | S |
| PKG-3 | The `.exe` opens a window showing the simulator and runs the full demo script offline | S |
| PKG-4 | `index.html` keeps working on its own, as the fallback | S |

## 9. Constraints
Software only. Free tools only. One owner (student) supervising one AI agent. About 1 to 2 days for MVP with the agent (about 4 days if done by hand).
