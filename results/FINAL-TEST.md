# The locked final test: 56 packs, 7 hospitals

Run on 28 December 2026 with version 11, frozen and locked first in `LOCK-FINAL-TEST.md`. Every result is a first run.

| | Last Check | Plain Patram, one question |
|---|---|---|
| Right answer | **53 of 56** | 15 of 56 |
| Packs with a problem that passed | **1 of 42** | 40 of 42 |
| Good packs held back | 1 of 14 | 0 of 14 |

Six packs of plain Patram got a "too many requests" error (429) and were run again, as the lock allows. One answer was empty and counts as wrong.

## The three wrong answers

- **Case 256 passed and should not have.** The bag label has no HIV line. We asked for five test results, and Patram answered "HIV: Non-reactive".
- **Case 221 is a good pack that got STOP.** A handwritten `MR00005633` was read as `MRO00005633`, with the letter O.
- **Case 242 should be CANNOT READ and got STOP**, for the same reason. The form also leaves the blood group empty.

## What we changed afterwards

Version 12 asks Patram to copy the test names it sees on the label, and a test that is not named goes to a person. It also accepts a zero read as the letter O, but only when the report and the wristband agree exactly. The table above stays the score of version 11.

We ran version 12 on 18 packs: 15 new ones and the three wrong ones above. None of the 12 problem packs passed, but all 6 good packs were held back, so version 12 was too strict. In four, Patram left the last name, malaria, out of the list. In the other two it read the tick on a tilted form one row off, and in one of these it also gave the hospital's licence number as the patient's number. Version 13 looks at these details a second time.

Version 13 then ran on 14 packs: 12 new ones and the two tilted ones. None of the 6 problem packs passed, and 5 of the 6 new good packs passed. The two tilted packs were still held back. See `RESULTS.md`.
