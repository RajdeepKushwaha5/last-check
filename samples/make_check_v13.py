"""New packs for version 13: good packs, a test that is not on the label, and forms that really ask for another product.

Run: python make_check_v13.py
"""
import json
import random
from pathlib import Path

import make_final
from hospitals import HOSPITALS
from make_final import LOOK, MATCH, STOP, Case, with_parts

TARGET = Path(__file__).parent / "cases-check-v13.json"
SEED = 20261230
FIRST_NUMBER = 416
# hospital, photo, test left off the label, product ticked instead of red cells
PACKS = (
    (25, "phone", None, None), (27, "phone", None, None), (28, "phone", None, None), (24, None, None, None), (29, "dim", None, None),
    (30, None, None, None), (25, None, "Malaria", None), (27, "phone", "Malaria", None), (28, "dim", "Malaria", None), (28, None, "HIV", None),
    (25, "phone", None, "Whole Blood"), (27, "phone", None, "FFP"),
)


def expected(missing: str | None, product: str | None) -> dict[str, str]:
    if product:
        return {"verdict": STOP, "reason": f"The form asks for {product}, not red cells."}
    if missing:
        return {"verdict": LOOK, "reason": f"The label has no {missing} result, so a person must check."}
    return {"verdict": MATCH, "reason": "Every paper agrees."}


def check_cases() -> list[Case]:
    rng = random.Random(SEED)
    make_final.ID_SHAPES.update({number: hospital.id_shape for number, hospital in HOSPITALS.items()})
    make_final.UNIT_SHAPES.update({number: hospital.unit_shape for number, hospital in HOSPITALS.items()})
    cases = []
    for number, (layout, photo, missing, product) in enumerate(PACKS, FIRST_NUMBER):
        name = f"{rng.choice(make_final.FIRST_NAMES)} {rng.choice(make_final.LAST_NAMES)}"
        case = make_final.clean_case(rng, name, layout, photo)
        case = with_parts(case, request={"component": product or HOSPITALS[layout].component}, bag={"missing_tests": [missing]} if missing else {})
        problem = ["test_missing"] if missing else ["product"] if product else []
        cases.append({"id": f"case-{number}", "about": "Check of version 13.", "expected": expected(missing, product), "intended_differences": problem, **case})
    return cases


if __name__ == "__main__":
    TARGET.write_text(json.dumps(check_cases(), indent=2, ensure_ascii=False) + "\n", encoding="utf-8", newline="\n")
