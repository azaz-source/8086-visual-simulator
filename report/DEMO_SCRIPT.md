# Demonstration script

**Goal:** show the four scenarios from `1_PRD.md` section 10 in about four minutes, using only the keyboard and mouse, with no network.

**Before you start**

1. Close other browser tabs so the audience sees only the simulator.
2. Double-click `index.html`. The page opens with **Add two numbers** already loaded and every register at 0.
3. If anything looks wrong, press **Reset**, or reload the page with F5.

The buttons are at the bottom left. The example picker is at the top right. The explanation bar is below the editor.

---

## Scenario 1 — Add two numbers (about 45 seconds)

**Load:** the page already shows this program on startup. If not, choose **Add two numbers** from the Example dropdown.

**Press Step three times.**

| Press | Highlighted line | What to point at | Expected |
|---|---|---|---|
| 1 | `MOV AX, 5` | AX card | AX changes from 0000 to 0005 and flashes amber |
| 2 | `MOV BX, 3` | BX card | BX changes to 0003 and flashes |
| 3 | `ADD AX, BX` | AX card and explanation | AX becomes 0008; explanation: "Added BX (3) to AX (5). Result 8 stored in AX. Program finished." |

**Say:** "The CPU stored 5 and 3 in registers, added them, and told us the result in words. The amber flash shows exactly what changed."

---

## Scenario 2 — Compare values and jump (about 60 seconds)

**Load:** choose **Compare values** from the Example dropdown.

**Press Step three times,** then once more.

| Press | Highlighted line | Expected |
|---|---|---|
| 1 | `MOV AX, 5` | AX = 0005 |
| 2 | `MOV BX, 5` | BX = 0005 |
| 3 | `CMP AX, BX` | ZF lights up as 1; explanation says "They are equal, so ZF = 1."; AX and BX stay at 0005 |
| 4 | `JE equal` | Highlight jumps from line 5 to line 9 (`MOV AX, 1`); explanation: "ZF is 1, so the jump to \"equal\" was taken." |

**Say:** "CMP subtracts only to set flags; it throws the result away. ZF = 1 means the two values were equal, so JE takes the jump and skips `MOV AX, 0`."

**Optional extra:** press Step once more. AX becomes 1 and the program finishes. Point out that the skipped `MOV AX, 0` never ran.

---

## Scenario 3 — Countdown loop (about 60 seconds)

**Load:** choose **Countdown loop** from the Example dropdown.

**Press Step four times, slowly.** Then keep pressing to the end if time allows.

| Press | Highlighted line | Expected |
|---|---|---|
| 1 | `MOV CX, 5` | CX = 0005 |
| 2 | `MOV AX, 0` | AX = 0000 |
| 3 | `INC AX` | AX = 0001 |
| 4 | `LOOP again` | CX = 0004; the highlight jumps back to `INC AX`; explanation: "CX decreased to 4. It is not zero, so jumped to \"again\"." |

**Say:** "LOOP is a shortcut: it subtracts one from CX and jumps back while CX is not zero. The program will repeat until CX reaches zero."

**To finish:** press Step eight more times. AX ends at 5, CX at 0, and the explanation says "CX reached 0, so the loop ends."

If someone asks what happens with `CX = 0`: the real 8086 wraps to 65535, and this simulator does the same; the 1000-step limit stops it safely.

---

## Scenario 4 — A teaching error (about 30 seconds)

**Type** the following into the top of the editor, replacing what is there (select all, then type):

```
MOVE AX, 5
```

**Press Step.**

**Expected:**

- The explanation bar turns red.
- Line 1 is marked red.
- Message: **Error — Line 1: "MOVE" is not an instruction I know. Did you mean MOV?**
- Step and Run are disabled; only Reset is enabled.

**Say:** "The parser does not just fail; it suggests the instruction the student probably meant. The line number tells them where to look."

**Fix it:** change `MOVE` to `MOV` and press Step. The red bar disappears and AX becomes 0005.

---

## Optional scenario — the 1000-step safety limit (about 20 seconds)

Only if the audience asks about infinite loops:

1. Replace the editor text with:

   ```
   again: JMP again
   ```

2. Press **Run**.
3. Expected: after a short pause the red bar says **"Stopped after 1000 steps. Your program may be in an infinite loop."** The page stays responsive.

---

## If something goes wrong during the demo

| Problem | Fix |
|---|---|
| Buttons look disabled | The program is finished or has an error: press **Reset** or reload the page |
| Wrong example is showing | Pick the example again from the dropdown; the editor reloads immediately |
| Explanation seems out of date | Press **Reset**, then Step again |
| The audience cannot see the highlights | Increase the browser zoom to 125% or 150% |

**Closing sentence:** "The whole tool is one HTML page with no installation and no internet, and the same test suite that proves the flag rules also protects the explanations."
