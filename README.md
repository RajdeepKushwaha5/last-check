# Last Check

**Every paper looks right. Together, they say STOP.**

Last Check compares the four papers for a red cell transfusion before it starts: the request form, the cross-match report, the bag label and the patient's wristband. It is for the nurse and doctor doing the final bedside check in an Indian hospital. It is a no-code workflow in the BharatGen Playground (Track 1), built on Patram 1.5.

| Same 56 packs, new to both | Last Check | Plain Patram, one question |
|---|---|---|
| Right answer | **53** | 15 |
| Packs with a problem that it passed | **1 of 42** | 40 of 42 |
| Good packs that it held back | 1 of 14 | 0 of 14 |

The answers were written first, and the workflow, the papers and the scoring rules were [locked](LOCK-FINAL-TEST.md) before the first run. The packs come from 7 made-up hospitals whose forms Patram had never read. This score belongs to version 11.

| Workflow file | Use it to |
|---|---|
| `workflow/last-check.workflow.json` (version 13) | Test your own papers. It fixes the mistakes we found ([later checks](RESULTS.md#after-the-final-test)) |
| `workflow/last-check-v11-frozen.workflow.json` | Repeat the 56-pack score |
| `workflow/plain-patram.workflow.json` | Repeat the plain Patram score |

## Judges, start here

| Judged on | Where to look |
|---|---|
| Evaluation (25) | [Locked test plan](LOCK-FINAL-TEST.md), [test packs with answers](samples/cases-hospitals.json), [raw Playground answers](results/) |
| Results (25) | [RESULTS.md](RESULTS.md) |
| Use of Patram (20) | [How it works](#how-it-works) and the [workflow file](workflow/last-check.workflow.json) |
| Problem and impact (15) | [WRITEUP.md](WRITEUP.md) |
| Demo and documents (15) | [Test it yourself](#test-it-yourself) |
| Bonus: clever ways round Patram's problems | [Six problems, six answers](#six-problems-with-patram-and-our-answers) |

## Test it yourself

**1. Get a pack.** Download this repository and open `demo/make.html` in a browser. Type a made-up patient, hide a mistake, and download four papers as one PDF. The page also shows the right answer. Or use a ready pack, such as `samples/final-packs/case-201.pdf`.

**2. Run it.**
1. Sign in to the [Patram Playground](https://playground.bharatgen.com/vision/studio/build) and open **Build your own workflow**.
2. Press **Import** and choose `workflow/last-check.workflow.json`.
3. Under **Transfusion papers**, press **Add files** and choose the PDF.
4. Press **Run**. A pack costs 25 to 45 credits.
5. Look for **Last Check says** and **What to do next**.

Your own papers must be one PDF with four pages in this order: request form, cross-match report, bag label, wristband. Use made-up papers only: the Playground may use uploads for training.

`demo/index.html` is a small game with 24 saved packs. You are the nurse: read the papers, decide, then see what plain Patram and Last Check said. It shows saved answers and does not run Patram.

| Answer | When |
|---|---|
| **STOP** | Any check fails |
| **CANNOT READ** | Nothing fails, but something is missing, hidden or unclear |
| **PAPERS MATCH** | Every check passes |

It checks the papers for a red cell transfusion. The laboratory cross-match and the bedside check still happen, and the nurse and doctor make the last decision.

## How it works

```mermaid
flowchart LR
  P[One PDF, four pages] --> A[Read the request form]
  P --> B[Read the cross-match report]
  P --> C[Read the bag label]
  P --> D[Read the wristband]
  P --> E[Look at the label again: colour, smudge, test names]
  A & B & C & D & E --> F{Any doubt?}
  F -- yes --> G[Look again at that detail only]
  F -- no --> H[16 fixed checks]
  G --> H
  H --> I[STOP, CANNOT READ or PAPERS MATCH, and what to do next]
  I --> J[Nurse and doctor decide]
```

1. **Patram reads, rules decide.** Each page is read alone, so one paper cannot influence another. Patram never gives the verdict.
2. **A second look only when in doubt.** Fixed rules find the doubt, such as two numbers that differ only in the middle or a tick that does not fit the other papers. Only then does Patram read that detail again. This costs 5 credits for each paper it looks at again.
3. **16 fixed checks.** They compare the patient, the bag, the groups, the label colour, the cross-match, the dates, the infection tests and the product.
4. **A person decides.** The last step always waits for the nurse and doctor.

**The colour clue.** India's [Drugs Rules, 1945](https://cdsco.gov.in/opencms/resources/UploadCDSCOWeb/2022/drug_rules/Drugs%20Rules,%201945.pdf) (Schedule F, Part XII B) give each blood group a label colour: O blue, A yellow, B pink, AB white. So a bag shows its group twice. If the letters are smudged, the colour can still raise a STOP. It can never turn an unreadable label into a pass.

## Six problems with Patram, and our answers

| What we saw | What the workflow does |
|---|---|
| Asked about all four papers at once, it says they match when they do not (40 of 42) | Reads each page alone and compares with fixed rules |
| It can fill in an HIV result that is not on the label | Also copies the test names it sees. No name, no pass |
| It often leaves the last test name out of that list | Looks at the label once more, at the last row too |
| It miscounts long rows of zeros | Accepts one zero more or less only when the number behind the letters is the same and the other two papers agree exactly |
| It can read "+ve" as "ve" and lose the sign | Also copies the whole group as printed, then looks again |
| On a very blurred page it made up "John Smith, UHID123456" | Four papers must agree, so a made-up answer does not pass |

## Check our numbers

These commands use the saved answers and cost no credits. They need Python 3.11 or newer and Node 20 or newer.

```
python score.py "results/final-test-*.json"
python score_plain.py results/final-plain-1.json results/final-plain-2.json results/final-plain-rerun.json
node --test demo/test_checks.js demo/test_pack.js
cd samples && python -m unittest test_cases
```

`workflow/build.py` writes the workflow file. `samples/hospitals.py` describes the made-up hospitals, and [samples/FORMS.md](samples/FORMS.md) lists the real blank forms we learned from. `workflow/test-rules.mjs` runs 207 tests on the rules, and `workflow/brute-force.mjs` attacks them with random bad packs. Both use the Playground's own rule code, which is not in this repository.

## Where things are

| Folder | What is in it |
|---|---|
| `workflow/` | The workflow files, the script that writes them, and the rule tests |
| `samples/final-packs/`, `samples/plain-baseline-pages/` | The 56 locked packs, as given to Last Check and to plain Patram. The lock file lists them under `samples/output/`, where they were drawn |
| `samples/v13-check-packs/`, `samples/judge-page/`, `samples/real-handwriting/` | The later small checks and the pack with real handwriting |
| `results/` | The Playground's own result files |
| `demo/` | The game and the page that makes new packs |
