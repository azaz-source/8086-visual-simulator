# PROGRESS: live status for the owner

**The AI keeps this file up to date** and sends the owner the same content as a message at the end of every phase, whenever it needs permission or an answer, and whenever something delays the plan. Progress must be **honest**: never round up.

## Current status
| Item | Value |
|---|---|
| Overall | 100% complete / 0% remaining (phases 0 to 6) |
| Current phase | Phase 6: final review — DONE; owner approval before the `v1.0` tag |
| Tests | 62/62 test-page checks and 80/80 UI checks in Chrome 158 and Edge 158, plus 49/49 Node engine checks and 31/31 Phase 6 checks (222 runs in the final pass) |
| Open bugs | 0 high, 0 medium, 0 low (5 found and closed: contrast, duplicated helpers, Phase 2 CMP wording, label case, leftover uppercase LOOP operand) |
| Code audit | Phase 4 audit plus the Phase 6 final pass DONE (10 files, 97 functions, no new duplication, all limits pass) |
| Estimated time remaining | owner review only; no agent work left except the `v1.0` tag on approval |
| Model in use | DeepSeek V4.1 Flash Free |
| Last updated | 2026-12-16 08:02 |

## Phases and weights (total 100%)
| Phase | Work | Weight | Done (%) | Status |
|---|---|---|---|---|
| 0 | Setup: folders, empty files, templates copied, `index.html` opens | 5% | 100 | DONE |
| 1 | Parser + static screen with fake data | 25% | 100 | DONE |
| 2 | CPU, executor, flags + explanations and examples | 25% | 100 | DONE |
| 3 | UI connected to engine | 15% | 100 | DONE |
| 4 | Full testing, bug fixing, code simplicity audit | 15% | 100 | DONE |
| 5 | Report, demo script, viva questions | 10% | 100 | DONE |
| 6 | Final review against `1_PRD.md` success criteria | 5% | 100 | DONE (tag `v1.0` on owner approval) |
| 7 | OPTIONAL `.exe` wrapper (needs owner approval) | bonus | 0 | NOT APPROVED |

**How to compute overall %:** sum of (weight x phase done %) for phases 0 to 6. Phase 7 is not counted.

## Update message format (use exactly this)
```
------------------------------------------------
PROGRESS UPDATE  |  <date and time>
Overall: <NN>% complete  |  <NN>% remaining
Current phase: <phase name>  (<NN>% of this phase done)

DONE since last update:
  - ...
IN PROGRESS NOW:
  - ...
NEXT (in order):
  - ...
TEST STATUS: <passed>/<total> tests passing
BUGS: <open high> high, <open medium> medium, <open low> low
CODE AUDIT: <not started | in progress | done>, lines saved so far: <N>
GIT: last commit "<message>", <N> commits, last push <time>, repo <link>
TIME: estimated <X> hours/days remaining (ahead / on plan / behind)

RISKS / PROBLEMS:
  - <none, or describe + proposed fix>

I NEED FROM YOU:
  1. <question, with 2-3 options and my recommendation>
  - or "Nothing, continuing."
------------------------------------------------
```
Keep it simple. Explain any technical term in one plain sentence.

## Open questions for the owner
| # | Date | Question | Options (recommended first) | Blocking? | Answer |
|---|---|---|---|---|---|
| 1 | 2026-12-11 | Report format, length and submission deadline for Phase 5? | Markdown + PDF export, or Markdown only; length to be confirmed | No (needed before Phase 5) | Format answered 2026-12-16: Markdown + PDF, about 10 pages (delivered 12 pages). Deadline still unknown. |
| 2 | 2026-12-16 | Exact GitHub username (or email) for Roshaan so he can be added as a collaborator? | Exact username with Write access (recommended), or email invitation | No, but needed for access | pending |
| 3 | 2026-12-16 | Retry the Firefox test with administrator approval? | Approve the installer when asked (recommended for NFR-2), or keep the report's honest Chrome+Edge limitation | No | pending |
| 4 | 2026-12-16 | Is the optional Phase 7 `.exe` wrapper wanted after Phase 6? | Not now (recommended: the web page is the deliverable), or yes after final approval | No | pending |

## Update history
| Date | Overall % | Phase | Summary |
|---|---|---|---|
| 2026-12-11 | 5% | 0 | Project skeleton, docs moved into `docs/`, logs created, Git repo and first push |
| 2026-12-11 | 30% | 1 | Parser (26/26 checks) and static screen (Chrome 1280 px and 360 px, no console errors) |
| 2026-12-11 | 55% | 2 | Engine, flags, explanations, examples and test page (44/44 browser checks, 0 console errors) |
| 2026-12-11 | 70% | 3 | Screen wired to the engine (80/80 UI checks at 1280 px and 360 px, 0 console errors) |
| 2026-12-11 | 85% | 4 | Full audit and cross-browser retest (62/62 test page, 80/80 UI, 49/49 engine; 3 duplicates removed, contrast fixed) |
| 2026-12-16 | 95% | 5 | Report + 12-page PDF, demo script (verified in UI), 20 viva questions, README, CONTINUE_HERE; Firefox install blocked by admin approval |
| 2026-12-16 | 100% | 6 | PRD success criteria checked against the build; final audit pass; all four examples end to end; page ready in 151 ms; 62/62 + 80/80 + 49/49 + 31/31; PDF pages inspected |

## Teaching checkpoints (the AI owes the owner these explanations)
- [x] After Phase 2: how the engine works (parser, executor, flags) with one worked example
- [x] After Phase 3: how the screen works
- [x] After Phase 4: summary of the code audit (what was simplified and why)
- [x] At the end: `report/VIVA_QUESTIONS.md` with 20 likely teacher questions and simple answers
