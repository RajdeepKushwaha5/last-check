"""New packs for the two mistakes in the final test: a test that is not on the label, and a handwritten zero read as an O.

Run: python make_check.py
"""
import json
import random
from pathlib import Path

import make_final
from hospitals import HOSPITALS
from make_final import LOOK, MATCH, Case, with_parts

TARGET = Path(__file__).parent / "cases-check.json"
SEED = 20261229
MISSING = ((21, "HIV"), (22, "HBsAg"), (24, "Malaria"), (25, "HIV"), (26, "HCV"), (27, "Syphilis"), (28, "HIV"), (29, "HCV"), (30, "HBsAg"),
           (23, "Malaria"))
GOOD = (27, 27, 27, 29, 25)
PHOTOS = (None, "phone", "dim")


def check_cases() -> list[Case]:
    rng = random.Random(SEED)
    make_final.ID_SHAPES.update({number: hospital.id_shape for number, hospital in HOSPITALS.items()})
    make_final.UNIT_SHAPES.update({number: hospital.unit_shape for number, hospital in HOSPITALS.items()})
    cases = []
    for number, (layout, missing) in enumerate([*MISSING, *((layout, None) for layout in GOOD)]):
        name = f"{rng.choice(make_final.FIRST_NAMES)} {rng.choice(make_final.LAST_NAMES)}"
        case = make_final.clean_case(rng, name, layout, PHOTOS[number % len(PHOTOS)])
        case = with_parts(case, request={"component": HOSPITALS[layout].component}, bag={"missing_tests": [missing]} if missing else {})
        reason = f"The label has no {missing} result, so a person must check." if missing else "Every paper agrees."
        cases.append({"id": f"case-{401 + number}", "about": "Check after the final test.", "expected": {"verdict": LOOK if missing else MATCH, "reason": reason},
                      "intended_differences": ["test_missing"] if missing else [], **case})
    return cases


if __name__ == "__main__":
    TARGET.write_text(json.dumps(check_cases(), indent=2, ensure_ascii=False) + "\n", encoding="utf-8", newline="\n")
