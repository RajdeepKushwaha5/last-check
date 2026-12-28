# Last Check: results

All papers are made up. The expected answers were written before the runs.

## Main result: the locked final test

28 December 2026, version 11. The workflow, the 56 packs and the scoring rules were locked first ([LOCK-FINAL-TEST.md](LOCK-FINAL-TEST.md)). The packs come from 7 hospitals whose forms Patram had never read. Every answer is a first run.

| | Last Check | Plain Patram, one question |
|---|---|---|
| Right answer | **53 of 56** | 15 of 56 |
| Packs with a problem that it passed | **1 of 42** | 40 of 42 |
| Good packs that it held back | 1 of 14 | 0 of 14 |
| Details read as printed | 1,588 of 1,624 | not asked |

Six packs of plain Patram got a "too many requests" error and were run again, as the lock allows. One answer was empty and counts as wrong.

| Kind of page | Right |
|---|---|
| Clean scan | 23 of 24 |
| Phone photo | 21 of 22 |
| Dim and tilted | 3 of 4 |
| Black and white copy | 6 of 6 |

### The three wrong answers

| Pack | Wanted | Got | Why |
|---|---|---|---|
| 256 | CANNOT READ | **PAPERS MATCH** | The label has no HIV line. Patram answered "HIV: Non-reactive" |
| 221 | PAPERS MATCH | STOP | A handwritten `MR0000...` was read as `MRO000...`, with the letter O |
| 242 | CANNOT READ | STOP | The same letter O |

## After the final test

These runs check our fixes. Some packs were chosen because they had failed, so we do not add them to the score above.

| Version | Packs | Bad packs passed | Good packs held back | What we learned |
|---|---|---|---|---|
| 12 | 18: the 3 above and 15 new | 0 of 12 | 6 of 6 | All three causes fixed, but far too strict. Patram often leaves the last test name out |
| 13 | 14: 2 failures from version 12 and 12 new | 0 of 6 | 3 of 8 | The test names are solved. Both old failures stay: a tick on a tilted form read one row off, twice. One new pack was held because the patient number on the report came back empty |

Version 13 is the workflow in this repository. On its 12 new packs it was right on 11.

We also ran four packs made with `demo/make.html`, a page design Patram had not read before: no mistake, a smudge, a missing HIV line, and a blood group the patient cannot receive. All four answers were right (`results/judge-page.json`).

## Before the final test

The raw answers are in `results/practice/`, and for version 5 in `results/final-1.json` and `results/final-2.json`.

| Version | Packs | Right | Bad packs passed |
|---|---|---|---|
| 3 (frozen) | 21 unseen, one set of templates | 21 of 21 | 0 of 13 |
| 5 (frozen, stopped early) | 32 new packs | 25 of 32 | 0 of 22 |
| 9 | 11 practice packs | 10 of 11 | 0 of 6 |
| 9 | 12 from three new hospitals | 9 of 12 | 0 of 7 |
| 10 | 13, mostly earlier mistakes | 10 of 13 | 0 |
| 11 | 9, mostly earlier mistakes | 8 of 9 | 0 |

- We stopped the version 5 test after 32 packs, because it held back good packs with other form styles ([report](results/FINAL-PART-1.md)). We then studied real blank hospital forms and built 16 made-up hospitals from them.
- We ran six odd files with version 10: sideways pages, a wrong page order, heavy blur. Nothing wrong passed. On the blurred pack Patram made up "John Smith, UHID123456".
- One pack has real handwriting. Patram read "Kavita" as "Kanta" twice, and the pack went to a person.
- On the first 24 packs, all 792 values were the same in a second run, so the answers are steady.

## Would a better question do the same?

Early on, we put all our rules into one question for plain Patram. The first wording made it copy the list back with no answer on 7 packs, partly our fault, so we do not count those. Clearer wording still passed 5 of 6 packs with a problem.

## Which parts do the work?

We took parts out of version 3 and ran the checks again on the saved readings of the first 24 packs (`python ablation.py`).

| Taken out | Right answers | Bad packs it would pass |
|---|---|---|
| Nothing | 24 of 24 | 0 of 15 |
| Second look at the label | 22 of 24 | 2 of 15 |
| Wristband check | 22 of 24 | 2 of 15 |
| Rules on which group a patient can receive | 22 of 24 | 2 of 15 |
| Everything except comparing the same detail across papers | 15 of 24 | 9 of 15 |

## Score it again

```
python score.py "results/final-test-*.json"
python score_plain.py results/final-plain-1.json results/final-plain-2.json results/final-plain-rerun.json
python score.py results/v13-check.json
```
