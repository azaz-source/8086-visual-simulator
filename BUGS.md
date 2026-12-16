# BUGS

| ID | Severity | Status | Steps | Expected | Actual |
|---|---|---|---|---|---|
| BUG-001 | Medium | CLOSED | Open any example and read the flag boxes, the red error bar and the line numbers | Text meets the 4.5:1 contrast rule in `5_DESIGN.md` | White on flag green was 3.41:1, error red on white 4.38:1, line numbers 2.50:1 |
| BUG-002 | Low | CLOSED | Compare `js/parser.js` and `js/executor.js` before Phase 4 | One copy of the 8/16-bit mask helper (NFR-7) | The same `maskOf()` was defined in both files; also `Sim.step`/`Sim.run` repeated the same two guard checks |
| BUG-003 | Low | CLOSED | Run the Phase 2 test page on `CMP AX, 5` | Explanation says "They are equal" | Explanation read ZF from before the subtraction (found and fixed in Phase 2) |
| BUG-004 | Low | CLOSED | Run the "Sum 1 to 5" example and watch the LOOP explanation | The sentence names the label exactly as written (`addLoop`) | Labels are normalised to lowercase, so the sentence said `addloop`; the example label is now lowercase and the behaviour is documented in the report |
