# Last Check: every paper looks right, together they say STOP

## Problem

Before a red cell transfusion, a nurse and doctor compare four papers: the request form, the cross-match report, the bag label and the wristband. Each paper can look right by itself while the set is wrong. One digit in a bag number is enough.

In February 2026, the Uttar Pradesh government accepted in the Allahabad High Court that an O positive patient in Prayagraj died after AB positive blood was given ([report](https://lawbeat.in/news-updates/o-patient-given-ab-blood-state-admits-fatal-lapse-at-swaroop-rani-hospital-prayagraj-before-allahabad-high-court-1566429)). AIIMS training slides name clerical errors as the most common cause of transfusion mistakes ([slides](https://aiims.edu/images/aiims/Departments_Centers/Transfusion_Medicine/Good%20transfusion%20practices%20in%20%20Hospital.pdf)).

## Approach

Patram 1.5 is good at reading one paper. It is not good at judging four: asked whether a set agrees, it nearly always says yes. So in Last Check **Patram reads and fixed rules decide**.

- **Read apart, compare later.** Each page is read in its own step. Rules then answer STOP, CANNOT READ or PAPERS MATCH, and say what to do next.
- **Leave it empty, never guess.** Patram returns nothing for a detail it cannot read. Missing details go to a person.
- **Read the colour, not only the letters.** The Drugs Rules, 1945 give each blood group a label colour. A smudged "AB" can look like "A", but the label is still white. Colour can raise a STOP. It can never approve a smudged label.
- **Look again only when in doubt.** Free rules find a doubtful detail, and only then does Patram read that detail again. This keeps a pack at 25 to 45 credits.

The whole workflow runs inside the Playground, with no outside code. The nurse and doctor always make the last decision.

## Test

We studied blank forms from hospitals such as AIIMS Patna and JIPMER, and built 16 made-up hospitals with their own words, number styles and layouts. We practised on nine of them and kept seven unseen.

The final test has 56 made-up packs from those seven: 14 good, 39 that must stop and 3 that a person must read. They include clean scans, phone photos, dim pages and black and white copies. We wrote the answers first and locked the workflow, the papers and the scoring rules. Then we ran each pack once. Plain Patram got the same packs with one simple question.

## Results

| Same 56 unseen packs | Last Check | Plain Patram |
|---|---|---|
| Right answer | **53** | 15 |
| Packs with a problem that it passed | **1 of 42** | 40 of 42 |
| Good packs that it held back | 1 of 14 | 0 of 14 |

## What went wrong, and what we changed

- **An HIV result from nowhere.** One label had no HIV line. We asked for five results, and Patram answered "HIV: Non-reactive". That bad pack passed. Now Patram also copies the test names it sees, and a test without a name goes to a person.
- **Our first fix was too strict.** Patram often left the last test name out, so version 12 held back all 6 good packs we gave it. Version 13 looks at the last row again.
- **A zero that became a letter.** A handwritten "MR0000" was read as "MRO000", and two packs got the wrong answer. The rules now accept this only when the other two papers agree exactly.
- **An invented patient.** On a very blurred pack Patram made up "John Smith, UHID123456". The four papers did not agree, so the pack was stopped.

Version 13 is the one we submit. On 12 new packs it was right on 11 and passed none of the 6 with a problem. Our score stays the locked one above.

## Next steps

Test with many people's handwriting, straighten tilted pages before reading, add plasma and platelet rules, and review every rule with a blood bank professional.
