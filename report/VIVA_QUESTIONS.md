# Viva questions and answers

Twenty questions a teacher is likely to ask, with short answers. Each answer can be given in under 30 seconds.

---

## 8086 concepts

### 1. What does your project do?

It is an offline web page where a student writes 8086 assembly, presses Step, and sees the registers and flags change. After every instruction it also prints a plain-English sentence with the real values, so the student can connect the instruction to its effect.

### 2. Why are AX, BX, CX and DX 16-bit, and how do AL and AH fit inside AX?

The 8086 has 16-bit general registers. AX is one 16-bit value; AL is its low 8 bits and AH is its high 8 bits. In my simulator only AX, BX, CX and DX are stored, and the halves are calculated from them, so `AX` and `AL`/`AH` can never disagree.

### 3. What do the four flags mean?

- **ZF** (zero flag) is 1 when the result is zero.
- **SF** (sign flag) is a copy of the result's top bit, so it looks like the sign in two's complement.
- **CF** (carry flag) records an unsigned carry out of the top bit for addition, or a borrow for subtraction.
- **OF** (overflow flag) records a signed overflow: the signed result does not fit in 8 or 16 bits.

### 4. What is the difference between carry and overflow?

Carry treats the numbers as unsigned; overflow treats them as signed. `255 + 1` in 8 bits gives 0 with CF = 1 and OF = 0, because the unsigned sum passed 255 but the signed result is fine. `127 + 1` gives 128 with CF = 0 and OF = 1, because the unsigned sum fits but the signed result +128 does not. My simulator uses separate formulas, and test rows 2 and 3 prove both cases.

### 5. Why do INC and DEC not change CF?

That is a documented quirk of the real 8086: INC and DEC behave like addition or subtraction of one but leave the carry flag untouched. I implemented the real rule rather than the intuitive one, and test row 6 (`255 + 1` then `INC`) checks that CF stays 1.

### 6. How does CMP work, and why does JE work after it?

CMP subtracts the source from the destination but throws the result away; only the flags change. If the two values are equal, the subtraction gives zero, so ZF = 1. JE then tests ZF and jumps when it is 1. The destination register is never modified, which is why `CMP AX, BX` leaves AX at its old value.

### 7. How does LOOP work, and what happens if CX is zero?

LOOP subtracts one from CX and jumps to the label if CX is not zero. If CX starts at zero, the real 8086 wraps to 65535, so the loop runs many times. My simulator does the same; the 1000-step limit stops the run safely instead of freezing the page.

### 8. Why does MOV AX, -5 store 65531?

Negative numbers are stored in two's complement. In 16 bits, −5 is 65536 − 5 = 65531, which is 0xFFFB in hex. The register panel shows the bit pattern; the explanation can still talk about the value the student typed. The project brief did not require negative immediates, so the owner approved this as an amendment.

### 9. How does an 8-bit addition wrap, and how is that shown?

The result is masked with 0xFF, so it keeps only the low 8 bits. `255 + 1` becomes 0, CF becomes 1, ZF becomes 1, and AX shows 0000 with AL = 00. The student sees both the wrapped result and the carry flag that explains it.

---

## Project and code

### 10. Why did you separate the engine from the screen?

So the CPU logic can be tested without a browser and the screen cannot accidentally change the CPU. The engine never touches the DOM, and the UI never does arithmetic; they communicate only through the six `Sim` functions and the `StepResult` object.

### 11. What is in a StepResult, and why?

It contains the executed line, the explanation, the next line, whether the program finished, an optional error, and a `changes` object listing only the registers and flags that changed. The UI needs exactly those pieces: `nextLine` moves the highlight, `changes` drives the flashes, and `explanation` fills the bar.

### 12. How does the parser handle labels and forward jumps?

It reads the file once, records each label with the index of the next instruction, and stores jump targets by name. After the whole file is read, it resolves every target, so a jump can point to a label that appears later. Unknown labels produce a line-numbered error.

### 13. Walk me through one instruction in the code.

For `ADD AX, BX`: the executor reads AX and BX, masks the sum to 16 bits, writes it back, sets ZF and SF from the result, sets CF from the unsigned sum, and sets OF from the signs of the inputs and the result. `Sim.step()` copied the state before, so it can report `AX: 5 → 8` and any flag that changed.

### 14. How do you know the flags are correct?

Every rule is checked against the project's nine-row test table, which contains known results for normal addition, 8-bit wrap, signed overflow, borrow, CMP, the INC/CF quirk, logic, XOR and LOOP. The permanent test page runs 62 checks; the same engine also passes 49 Node checks. I did not rely on the simulator to check itself; the expected values come from the requirements document.

### 15. Why does the UI reload the program after an edit?

Because Step must always run the code currently on screen. The editor sets a "dirty" flag on any input; before Step or Run, the UI parses the text again through `Sim.load()`. Reset then restores the CPU while keeping the parsed program.

### 16. How are changed registers and flags highlighted?

`Sim` compares the state before and after the step and returns only the differences. The UI adds a CSS class to those register rows and flag boxes, which triggers an amber outline and a fade. The class is removed after 900 ms, so a second step can flash again.

### 17. What was the hardest bug you found?

The CMP explanation read the zero flag from before the subtraction, so it described equal values as unequal. The browser test caught it; the fix was to read ZF from the state after the instruction. That bug is the reason explanations now have one test per instruction.

### 18. What did the code audit change?

It removed three duplicate abstractions: the parser and executor each had their own mask helper, and the UI had a single-use step-count setter. It merged two duplicated blocks: the Step/Run start checks became `Sim.guard()`, and the UI reload check became `ensureLoaded()`. It also added missing function comments and fixed three text-contrast failures. The full table is in `CODE_JUSTIFICATION.md`.

### 19. Why plain JavaScript with no framework?

The application is one screen with a small amount of state. A framework would add a build step, a dependency and a network requirement, which conflicts with the "open one file offline" goal. Plain functions and direct DOM updates are smaller and easier to explain in a viva.

### 20. What is missing, and how would you add it?

Memory operands, the stack, `CALL`/`RET`, more registers and more instructions are not implemented. To add `MUL`, I would add its operand pattern to the parser, one handler to the executor with its flag rules, one explanation template and one test row. Memory would need a memory array in the CPU state and a parser that understands `[BX]`; that is a larger change and was deliberately left out of the MVP.

---

## If the teacher asks for a demonstration

Use `DEMO_SCRIPT.md`: add two numbers, compare and jump, countdown loop, then a wrong instruction to show the teaching error. The whole demonstration takes about four minutes.
