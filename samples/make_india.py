"""Write the packs drawn in the styles of hospitals.py: 24 for practice and 80 for the final test.

Run: python make_india.py
"""
import json
import random
from pathlib import Path

import make_final
from hospitals import FINAL, HOSPITALS, PRACTICE
from make_final import LOOK, MATCH, PLAN, STOP, Case, with_parts

HERE = Path(__file__).parent
PRACTICE_SEED, FINAL_SEED = 131, 20261228
PHOTO_SHARE = ("phone",) * 3 + ("dim",) + (None,) * 4  # half the packs are photos


def blank_group(case: Case, rng: random.Random) -> tuple[Case, str]:
    return with_parts(case, request={"group_blank": True}), "The form leaves the blood group empty, so a person must check."


FINAL_PLAN = ((6, *PLAN[0][1:]), *PLAN[1:], (1, blank_group, LOOK, ["group_blank"]))
PRACTICE_PLAN = (
    (1, make_final.wrong_bag, STOP, ["unit_number"]), (2, make_final.wrong_wristband_id, STOP, ["hospital_id"]),
    (1, make_final.wrong_report_id, STOP, ["report_id"]), (2, make_final.incompatible, STOP, ["incompatible"]),
    (1, make_final.reactive, STOP, ["test_reactive"]), (1, make_final.wrong_product, STOP, ["product"]),
    (1, make_final.rh_not_allowed, STOP, ["allowed"]), (1, make_final.wrong_colour, STOP, ["label_colour"]),
    (1, make_final.expired, STOP, ["expired"]), (1, blank_group, LOOK, ["group_blank"]),
)
COPY_SEED, COPIES_EACH = 155, 4
COPY_KINDS = {"unit_number", "expired", "hospital_id", "incompatible", "report_id", "allowed"}
HIDDEN = {"id_hidden": "id_shape", "unit_number_hidden": "unit_shape"}


def fits(layout: int, kinds: list[str]) -> bool:
    """The last digit can only be hidden where the running number comes last."""
    return all(getattr(HOSPITALS[layout], HIDDEN[kind]).endswith("}") for kind in kinds if kind in HIDDEN)


def share_out(jobs: list, layouts: list[int], rng: random.Random) -> list[int]:
    while True:
        order = rng.sample(layouts, len(layouts))
        if all(fits(layout, kinds) for layout, (_, _, kinds) in zip(order, jobs)):
            return order


def make(first: int, group: dict, good_each: int, plan: tuple, seed: int, about: str) -> list[Case]:
    rng = random.Random(seed)
    make_final.ID_SHAPES.update({number: hospital.id_shape for number, hospital in group.items()})
    make_final.UNIT_SHAPES.update({number: hospital.unit_shape for number, hospital in group.items()})
    bad = [(change, verdict, kinds) for count, change, verdict, kinds in plan for _ in range(count)]
    bad_each = len(bad) // len(group)
    packs = [(None, MATCH, [], layout) for layout in group for _ in range(good_each)]
    packs += [(*job, layout) for job, layout in zip(bad, share_out(bad, [layout for layout in group for _ in range(bad_each)], rng), strict=True)]
    names = rng.sample([f"{one} {two}" for one in make_final.FIRST_NAMES for two in make_final.LAST_NAMES], len(packs))
    photos = rng.sample([PHOTO_SHARE[place % len(PHOTO_SHARE)] for place in range(len(packs))], len(packs))
    cases = []
    for number, ((change, verdict, kinds, layout), name, photo) in enumerate(zip(rng.sample(packs, len(packs)), names, photos, strict=True), start=first):
        case = make_final.clean_case(rng, name, layout, photo)
        case = with_parts(case, request={"component": HOSPITALS[layout].component})
        case, reason = change(case, rng) if change else (case, "Every paper agrees.")
        kind = change.__name__.replace("_", " ") if change else "good pack"
        cases.append({"id": f"case-{number:03}", "about": f"{about}: {kind}.", "expected": {"verdict": verdict, "reason": reason},
                      "intended_differences": kinds, **case})
    return cases


def copies() -> list[Case]:
    """Four black and white photocopies, and one colour scan with a white label that should be blue, for practice."""
    rng = random.Random(COPY_SEED)
    plan = (
        (11, "O", "copy", None, MATCH, []), (13, "A", "copy", None, MATCH, []), (15, "B", "copy", None, MATCH, []),
        (16, "O", "copy", {"smudged_group": True}, LOOK, ["group_smudged"]),
        (12, "O", None, {"label_colour_group": "AB"}, STOP, ["label_colour"]),
    )
    reasons = {MATCH: "Every paper agrees.", LOOK: "The group letters are smudged and the copy has no colour.",
               STOP: "The letters say O, but the label has the colour for AB."}
    cases = []
    for number, (layout, group, photo, change, verdict, kinds) in enumerate(plan, start=155):
        name = f"{rng.choice(make_final.FIRST_NAMES)} {rng.choice(make_final.LAST_NAMES)}"
        case = make_final.set_groups(make_final.clean_case(rng, name, layout, photo), (group, "Positive"), (group, "Positive"))
        case = with_parts(case, request={"component": HOSPITALS[layout].component}, bag=change or {})
        cases.append({"id": f"case-{number:03}", "about": f"Practice: black and white, {verdict.lower()}.", "expected": {"verdict": verdict, "reason": reasons[verdict]},
                      "intended_differences": kinds, **case})
    return cases


def with_copies(cases: list[Case]) -> list[Case]:
    """Turn some plain scans into black and white copies. Never a pack whose only problem is its colour."""
    def usable(case: Case, good: bool) -> bool:
        kinds = case["intended_differences"]
        return "photo" not in case and case["bag"]["group"] != "AB" and (not kinds if good else bool(set(kinds) & COPY_KINDS))

    chosen = {case["id"] for good in (True, False) for case in [case for case in cases if usable(case, good)][:COPIES_EACH]}
    return [{**case, "photo": "copy"} if case["id"] in chosen else case for case in cases]


def practice_cases() -> list[Case]:
    return make(131, PRACTICE, 2, PRACTICE_PLAN, PRACTICE_SEED, "Practice") + copies()


def final_cases() -> list[Case]:
    return with_copies(make(201, FINAL, 2, FINAL_PLAN, FINAL_SEED, "Final test, ten new hospitals"))


if __name__ == "__main__":
    for name, cases in (("cases-practice.json", practice_cases()), ("cases-hospitals.json", final_cases())):
        (HERE / name).write_text(json.dumps(cases, indent=2, ensure_ascii=False) + "\n", encoding="utf-8", newline="\n")
