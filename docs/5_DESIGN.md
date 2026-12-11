# Design and System Guide: 8086 Visual Simulator

Owner: **A2 UI** (with text from A4). Goal: clear, calm, educational. Every pixel should help the student see what the CPU did.

## 1. Design principles
1. **Show change.** Whatever changed in the last step is always visually obvious.
2. **One screen.** Code, registers, flags and explanation are visible together, with no scrolling on a laptop.
3. **Plain words.** No jargon without a short explanation.
4. **Simple and light.** No images, no libraries; CSS and plain JS only.

## 2. Layout (desktop, 1024 px and wider)
```
┌──────────────────────────────────────────────────────────────┐
│  8086 Visual Simulator              [Example ▾]              │  header
├───────────────────────────────┬──────────────────────────────┤
│                               │  REGISTERS                   │
│   CODE EDITOR                 │  AX  0008   AH 00  AL 08     │
│   1  MOV AX, 5                │  BX  0003   BH 00  BL 03     │
│ ► 2  ADD AX, BX   ◄ current   │  CX  0000   CH 00  CL 00     │
│   3  ...                      │  DX  0000   DH 00  DL 00     │
│                               ├──────────────────────────────┤
│                               │  FLAGS                       │
│                               │  [ZF 0] [CF 0] [SF 0] [OF 0] │
├───────────────────────────────┴──────────────────────────────┤
│  EXPLANATION: Added BX (3) to AX (5). Result 8 stored in AX. │
├──────────────────────────────────────────────────────────────┤
│  [ Step ]  [ Run ]  [ Reset ]            Step count: 2       │  controls
└──────────────────────────────────────────────────────────────┘
```
**Mobile (under 700 px):** stack vertically in this order: controls, editor, registers, flags, explanation.

## 3. Components
| Component | Behavior |
|---|---|
| **Header** | Title and example dropdown. Choosing an example loads it and resets the CPU |
| **Code editor** | `<textarea>` with a line-number gutter. Locked (read-only) while running; editable after Reset |
| **Current-line marker** | Highlighted row plus a `►` in the gutter on the next line to run |
| **Register card** | Name, 16-bit value, and low/high bytes. Flashes when changed |
| **Flag box** | Square showing flag name and 0/1. Lit when 1, dim when 0. Pulses when changed |
| **Explanation bar** | Large readable text; updates after every step. Shows the instruction in bold, then the sentence |
| **Error bar** | Same place as the explanation bar but red; shows line number and message; the error line gets a red marker |
| **Buttons** | Step, Run, Reset (details below) |
| **Step counter** | Small text, "Steps: N" |

### Button states
| State | Step | Run | Reset |
|---|---|---|---|
| Before first load / empty code | disabled | disabled | disabled |
| Ready | enabled | enabled | enabled |
| Program finished | disabled | disabled | enabled |
| Error | disabled | disabled | enabled |

## 4. Interaction rules
1. **Step** → `Sim.step()` → highlight next line, flash changed registers and flags, show explanation.
2. **Run** → `Sim.run()` → show the final state and the last explanation. (Stretch: animate step by step using the speed slider.)
3. **Reset** → `Sim.reset()` → clear highlights, zero everything, unlock editor, show "Ready. Press Step."
4. First load: show an example program and the message "Press Step to run the first instruction."
5. Editing code after a run: next Step or Run reloads the program from the editor using `Sim.load()`.

## 5. Colors and style
Light theme (dark theme is a stretch).

| Use | Color |
|---|---|
| Page background | `#F5F7FA` |
| Panel background | `#FFFFFF` |
| Panel border | `#D9DEE5` |
| Main text | `#1F2933` |
| Accent (buttons, current line) | `#2F6FED` |
| Changed value highlight | `#FFE9A8` (amber, fades out over 1 s) |
| Flag lit (1) | `#2E9E5B` (green) |
| Flag dim (0) | `#E4E8EE` |
| Error | `#D64545` |

- **Fonts:** code and register values in `Consolas, "Courier New", monospace`; everything else in `Segoe UI, Arial, sans-serif`.
- **Sizes:** body 16 px, code 15 px, register values 20 px bold, explanation 18 px.
- **Spacing:** 8 px grid. Panel padding 16 px, border radius 8 px.
- **Animation:** only the highlight flash (CSS transition, about 600 ms to 1 s). Nothing else moves.

## 6. Accessibility
- Do not rely on color alone: lit flags also show the number `1`; errors also show the word "Error".
- Buttons reachable by keyboard; shortcut: **Space or Enter = Step** when the editor is not focused.
- Text contrast at least 4.5:1.

## 7. Text style (A4)
- Short sentences. Use the real values. Name the registers.
- Template examples:

| Instruction | Explanation template |
|---|---|
| `MOV AX, 5` | `Copied 5 into AX. AX is now 5.` |
| `ADD AX, BX` | `Added BX ({src}) to AX ({old}). Result {new} stored in AX.` + flag sentence |
| `CMP AX, BX` | `Compared AX ({a}) with BX ({b}) by subtracting. Result thrown away; only flags change. They are equal, so ZF = 1.` |
| `JE equal` | `ZF is 1, so the jump to "equal" was taken.` / `ZF is 0, so the jump was not taken.` |
| `LOOP again` | `CX decreased to {cx}. It is not zero, so jumped to "again".` / `CX reached 0, so the loop ends.` |

- Flag sentence (only when flags changed): `Zero flag = 1 because the result is 0.` `Carry flag = 1 because the result did not fit in {8|16} bits.`

## 8. System summary (how everything fits)
| Layer | File | Agent |
|---|---|---|
| Screen | `index.html`, `css/style.css`, `js/ui.js` | A2 |
| Text and examples | `js/explain.js`, `js/examples.js` | A4 |
| Logic | `js/parser.js`, `js/cpu.js`, `js/executor.js`, `js/sim.js` | A1 |
| Tests | `tests/tests.html` | A3 |
| Coordination and logs | `TASKS.md`, `HANDOFF.md`, `BUGS.md`, `PROGRESS.md`, `CHANGELOG.md`, `CODE_JUSTIFICATION.md` | A0 (single agent wearing all hats) |

## 9. Definition of a finished design
- Matches the layout and color table above.
- Registers and flags clearly highlight each change.
- Works on a laptop and a phone.
- The 4-step demo in `1_PRD.md` section 10 can be shown without scrolling.
