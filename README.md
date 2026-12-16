# 8086 Visual Simulator

A free, offline browser tool that runs 8086 assembly one instruction at a time and explains every step in plain English.

Open `index.html` and press **Step**. The simulator highlights the next line, updates the registers and the four flags, and shows a sentence such as *"Added BX (3) to AX (5). Result 8 stored in AX."*

**Status: MVP complete.** The 13 required instructions, four examples, the flag rules, the teaching errors, the test suite and the code audit are finished.

## How to run

1. Double-click `index.html`.
2. Choose an example, or type a program.
3. Press **Step** (or Space/Enter), **Run**, or **Reset**.

No server, installation, account or internet connection is needed. The tool is tested in current Chrome and Edge.

## What is supported

- **Instructions:** `MOV ADD SUB INC DEC CMP AND OR XOR JMP JE JNE LOOP`
- **Registers:** AX, BX, CX, DX and their 8-bit halves AH/AL, BH/BL, CH/CL, DH/DL
- **Flags:** ZF, CF, SF, OF, with the real 8086 rules (including INC/DEC leaving CF unchanged)
- **Numbers:** decimal (`10`), hexadecimal (`0Ah`, `0x0A`), binary (`1010b`) and signed values (`-5`)
- **Labels:** `again:` with forward and backward jumps
- **Errors:** line-numbered teaching messages, for example `"MOVE" is not an instruction I know. Did you mean MOV?`

## Tests

Open `tests/tests.html` in a browser. It runs 62 checks against the real engine scripts and prints a pass count.

The project also used two development harnesses (a Node engine harness with 49 checks and a browser UI harness with 80 checks). They live outside the repository; the permanent in-browser page is the test suite that ships with the project.

## Project structure

```
index.html            the screen
css/style.css         layout, colours, highlights
js/cpu.js             registers, flags, CPU state
js/parser.js          text -> instructions and labels
js/executor.js        instruction handlers and flag rules
js/sim.js             public Sim API
js/explain.js         plain-English explanations
js/examples.js        four example programs
js/ui.js              rendering and event handlers
tests/tests.html      permanent test page (62 checks)
report/               report, demo script, viva questions, PDF
docs/                 the original project documents
```

## Documentation

- `report/REPORT.md` and `report/REPORT.pdf` — the project report
- `report/DEMO_SCRIPT.md` — four-minute demonstration
- `report/VIVA_QUESTIONS.md` — 20 likely viva questions with answers
- `CHANGELOG.md` — every change, with tests and commit
- `CODE_JUSTIFICATION.md` — the seven-question audit of every file and function
- `PROGRESS.md`, `TASKS.md`, `HANDOFF.md`, `BUGS.md` — live project logs

## Limitations

The MVP does not implement memory operands (`[BX]`), the stack, `CALL`/`RET`, interrupts, or registers other than AX–DX. Values are shown in hex; there is no hex/decimal/binary switch. Stretch features were deliberately not started.

## License

University coursework. Not published for reuse.
