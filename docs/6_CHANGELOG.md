# CHANGELOG: every change the AI makes

**Purpose:** the owner can see exactly what the AI did, when, why, and how it was checked. If something breaks, this file shows what changed last.

**Rules**
1. The AI adds an entry **after every change**, however small. No vague entries like "various fixes".
2. Newest entry on top.
3. Never edit or delete old entries; add a new entry that corrects them.
4. Every entry names the requirement it serves (e.g. FR-6). If a change serves no requirement, the AI must justify it or not make it.
5. Changes that affect behavior, scope or the `Sim` contract must also say whether the **owner approved** them.

## Entry format
```
### C-001  |  2026-12-10 14:32  |  Phase 1  |  Hat: A1 Engine
Files:       js/parser.js
Change:      Added parsing of hex numbers (0Ah, 0x0A).
Why:         Requirement FR-5 needs hex input.
Tested by:   Parsed "MOV AX, 0Ah" -> value 10. Test table row 7 still passes.
Commit:      feat: parse hex numbers (abc1234)
Risk:        Low
Owner approval needed? No
Result:      DONE | REVERTED | PARTIAL
```

## Change types (tag each entry)
`ADD` new code or file  |  `FIX` bug fix  |  `SIMPLIFY` removed or reduced code  |  `REFACTOR` restructure without behavior change  |  `DOC` documents or comments  |  `DECISION` a choice made with the owner

## Owner decisions log
A short table of every decision the owner approved. The AI adds a row each time the owner answers a question.

| Date | Question asked | Owner's answer | Effect |
|---|---|---|---|
| | | | |

## Entries (newest first)
_(none yet; the AI starts with C-001 in Phase 0)_

## Summary counters (the AI updates these at every phase end)
| Phase | Changes | Fixes | Simplifications | Lines added | Lines removed |
|---|---|---|---|---|---|
| 0 | | | | | |
| 1 | | | | | |
| 2 | | | | | |
| 3 | | | | | |
| 4 | | | | | |
| 5 | | | | | |
| 6 | | | | | |
