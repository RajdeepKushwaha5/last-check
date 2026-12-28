# Last Check

**Every paper looks right. Together, they say STOP.**

Last Check is a no-code workflow that helps the nurse and doctor compare the four papers for a red cell transfusion before it starts: the request form, the cross-match report, the bag label and the patient's wristband. Each paper can look right alone while the set is wrong, and one digit in a bag number is enough.

It runs in the [BharatGen Playground](https://playground.bharatgen.com/vision/studio/build) on Patram 1.5 (Track 1).

**[Watch the demo video (2:32)](https://youtu.be/Pf3nnv2TRIs)**

![The cross-match report says bag DHH041165. The bag label says DHH014165.](docs/wrong-bag.png)

*Pack 207 from our test. Asked if the four papers match, plain Patram says yes. Last Check says STOP: "This is not the bag on the report. Send it back to the blood bank."*

| Same 56 packs, new to both | Last Check | Plain Patram, one question |
|---|---|---|
| Right answer | **53** | 15 |
| Packs with a problem that it passed | **1 of 42** | 40 of 42 |
| Good packs that it held back | 1 of 14 | 0 of 14 |

## Judges, start here

| Judged on | Where to look |
|---|---|
| Evaluation (25) | [Test plan, locked before the first run](LOCK-FINAL-TEST.md), [packs with answers](samples/cases-hospitals.json), [raw Playground answers](results/) |
| Results (25) | [RESULTS.md](RESULTS.md), and [score it yourself](#check-the-numbers) without credits |
| Use of Patram (20) | [How it works](#how-it-works) and the [workflow file](workflow/last-check.workflow.json) |
| Problem and impact (15) | [The problem](#the-problem) and the [write-up](WRITEUP.md) |
| Demo and documents (15) | [Demo video](https://youtu.be/Pf3nnv2TRIs), [Try it](#try-it) and the [write-up](WRITEUP.md) |
| Bonus: clever ways round Patram's problems | [Six problems, six answers](#six-problems-with-patram-and-our-answers) |

## The problem

In February 2026, the Uttar Pradesh government accepted in the Allahabad High Court that an O positive patient in Prayagraj died after AB positive blood was given ([report](https://lawbeat.in/news-updates/o-patient-given-ab-blood-state-admits-fatal-lapse-at-swaroop-rani-hospital-prayagraj-before-allahabad-high-court-1566429)). AIIMS training slides name clerical errors as the most common cause of transfusion mistakes ([slides](https://aiims.edu/images/aiims/Departments_Centers/Transfusion_Medicine/Good%20transfusion%20practices%20in%20%20Hospital.pdf)).

Asking an AI model "do these papers match?" does not solve it. Plain Patram passed 40 of our 42 packs with a problem.

## Try it

**1. Make a pack.** Download this repository and open `demo/make.html` in a browser. Type a made-up patient, hide a mistake, and download the four papers as one PDF. The page also shows the right answer. Or take a ready pack from `samples/final-packs/`, such as `case-207.pdf`.

![The page that makes a new pack, with a hidden mistake and the right answer](docs/make-a-pack.png)

**2. Run it.**

1. Sign in to the [Playground](https://playground.bharatgen.com/vision/studio/build) and open **Build your own workflow**.
2. Press **Import** and choose `workflow/last-check.workflow.json`.
3. Under **Transfusion papers**, press **Upload** and choose the PDF.
4. Press **Run it live**. A pack costs 25 to 45 credits.
5. The run stops at **Nurse and doctor decide**. Scroll down the yellow panel to **Verdict** and **Next**, which says what to do.
6. Press **Stop here** or **Approve and go on**. The decision is yours.

| Answer | When |
|---|---|
| **STOP** | A check fails |
| **CANNOT READ** | Nothing fails, but something is missing, hidden or unclear, so a person must look |
| **PAPERS MATCH** | Every check passes |

To use papers you made yourself, put them in one PDF in this order: request form, cross-match report, bag label, wristband. Use made-up papers only, because the Playground may use uploads for training.

**No credits?** Open `demo/index.html`. It is a small game with 24 packs and their saved answers: read the papers, decide, then see what plain Patram and Last Check said.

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

| Decision | Why | What it costs |
|---|---|---|
| Patram reads, fixed rules decide | Patram reads one paper well, but nearly always says that a set agrees | The rules must be written by hand |
| Read each page in its own step | One paper cannot influence another | Five steps for each pack, not one |
| Leave a detail empty, never guess | A missing detail goes to a person | Some good packs wait for a person |
| Look again only when a rule finds a doubt | Most packs need few extra steps | 5 credits for each second look |
| A person makes the last decision | The workflow always ends with the nurse and doctor | No fully automatic answer |

The 16 checks compare the patient, the bag, the blood groups, the label colour, the cross-match, the dates, the infection tests and the product.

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

## Evaluation

The final test has 56 made-up packs from 7 made-up hospitals whose forms Patram had never read: 14 good, 39 that must stop and 3 that a person must read. They are clean scans, phone photos, dim pages and black and white copies. The answers were written first, and the workflow, the papers and the scoring rules were [locked](LOCK-FINAL-TEST.md) before the first run.

The 56-pack score belongs to version 11. Version 13 is the one to use: it fixes the mistakes that test found and was right on 11 of 12 new packs. [RESULTS.md](RESULTS.md) has every wrong answer and what we changed.

| Workflow file | Use it to |
|---|---|
| [last-check.workflow.json](workflow/last-check.workflow.json) (version 13) | Test your own papers |
| [last-check-v11-frozen.workflow.json](workflow/last-check-v11-frozen.workflow.json) | Repeat the 56-pack score, with `samples/final-packs/` |
| [plain-patram.workflow.json](workflow/plain-patram.workflow.json) | Repeat the plain Patram score, with `samples/plain-baseline-pages/` |

The last two take many files at once and show a short table. Press **Download JSON** there to get the full answers, which the scoring scripts read.

### Check the numbers

Score the saved Playground answers with Python 3.11 or newer. It needs no packages and no credits.

```
python score.py "results/final-test-*.json"
python score_plain.py results/final-plain-1.json results/final-plain-2.json results/final-plain-rerun.json
```

There are 33 automated tests: 22 for the demo pages (Node 20 or newer) and 11 for the test packs (`pip install numpy pillow` first).

```
node --test demo/test_checks.js demo/test_pack.js
cd samples && python -m unittest test_cases
```

## What is in the repository

| Path | What it is |
|---|---|
| `workflow/` | The three workflow files, and the scripts that write them (`build.py`, `build_plain.py`) |
| `demo/` | The page that makes new packs, and the game |
| `samples/final-packs/`, `samples/plain-baseline-pages/` | The 56 locked packs, as given to Last Check and to plain Patram. The lock file lists them under `samples/output/`, where they were drawn |
| `samples/v13-check-packs/`, `samples/judge-page/`, `samples/real-handwriting/` | Packs from later checks, and one with real handwriting |
| `samples/*.json`, `samples/*.py` | The right answers, and the scripts that draw the packs |
| [samples/FORMS.md](samples/FORMS.md) | The real blank forms our page designs come from |
| `results/` | The Playground's own result files. `results/practice/` has the runs before the final test |
| `score.py`, `score_plain.py`, `ablation.py` | Scoring, and the test of which parts do the work |
