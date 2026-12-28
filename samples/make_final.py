"""Write the 80 packs of the final test: 20 good, 60 with one planted problem. The same seed gives the same packs.

Run: python make_final.py
"""
import json
import random
from datetime import datetime, timedelta
from pathlib import Path
from typing import Any, Callable

Case = dict[str, Any]
TARGET = Path(__file__).parent / "cases-final.json"
SEED = 20261227
FIRST_NUMBER = 51
DATE = "%d-%m-%Y"
SHELF_DAYS = 42
MATCH, STOP, LOOK = "PAPERS MATCH", "STOP", "CANNOT READ"
GIVES_TO = {"O": ("O", "A", "B", "AB"), "A": ("A", "AB"), "B": ("B", "AB"), "AB": ("AB",)}
GROUPS = ("O", "A", "B", "AB")
FIRST_NAMES = (
    "Aarti Abdul Ajay Amrita Anil Asha Babita Chandan Deepak Devika Ebrahim Esha Faisal Gauri Gopal Harpreet Hema Irfan "
    "Jaya Jitendra Kamala Karan Lalita Lokesh Madhuri Manoj Meera Nasreen Naveen Neelam Omkar Padma Parvez Pradeep Priya "
    "Rafiq Rajni Ritu Salma Sandeep Savita Shabana Sheela Suresh Tara Uday Usha Vandana Vijay Yamini"
).split()
LAST_NAMES = (
    "Acharya Ahmed Bora Chatterjee Chopra Dutta Fernandes Gowda Hegde Jain Kamble Khatun Mahajan Malik Mehta Mishra Naidu "
    "Nambiar Pawar Qureshi Rathore Saxena Sethi Shetty Sinha Solanki Thakur Trivedi Usmani Varma"
).split()
WARDS = ("Medical Ward 1", "Medical Ward 2", "Surgical Ward 1", "Surgical Ward 2", "Orthopaedic Ward", "ICU")
REASONS = ("Anaemia", "Low haemoglobin", "Blood loss in surgery", "Kidney disease", "Thalassaemia")
ID_SHAPES = {1: "EDH-26{:04}", 2: "SCH-00{:05}", 3: "GMC/26/{:06}"}
UNIT_SHAPES = {1: "EDH-26-0{:05}", 2: "SCB-26-0{:05}", 3: "DMC26R{:06}"}


def day(text: str, move: int) -> str:
    return (datetime.strptime(text, DATE) + timedelta(days=move)).strftime(DATE)


def altered(code: str, rng: random.Random) -> str:
    """Change one digit, or swap two neighbours, among the last five digits."""
    places = [place for place, letter in enumerate(code) if letter.isdigit()][-5:]
    swaps = [place for place in places[:-1] if place + 1 in places and code[place] != code[place + 1]]
    if swaps and rng.random() < 0.5:
        place = rng.choice(swaps)
        return code[:place] + code[place + 1] + code[place] + code[place + 2:]
    place = rng.choice(places)
    return code[:place] + rng.choice([digit for digit in "0123456789" if digit != code[place]]) + code[place + 1:]


def with_parts(case: Case, **parts: dict[str, Any]) -> Case:
    return {**case, **{name: {**case.get(name, {}), **values} for name, values in parts.items()}}


def set_groups(case: Case, patient: tuple[str, str], bag: tuple[str, str]) -> Case:
    return with_parts(
        case, patient={"group": patient[0], "rh": patient[1]},
        report={"unit_group": bag[0], "unit_rh": bag[1]}, bag={"group": bag[0], "rh": bag[1]},
    )


def other(options: tuple[str, ...], used: str, rng: random.Random) -> str:
    return rng.choice([option for option in options if option != used])


def expired(case: Case, rng: random.Random) -> tuple[Case, str]:
    expires = day(case["request"]["date"], -rng.choice([1, 3, 31, 365]))
    changed = with_parts(case, bag={"expires": expires, "collected": day(expires, -SHELF_DAYS)})
    return changed, f"The bag expired on {expires} and is needed on {case['request']['date']}."


def wrong_bag(case: Case, rng: random.Random) -> tuple[Case, str]:
    number = altered(case["bag"]["unit_number"], rng)
    return with_parts(case, bag={"unit_number": number}), f"The report is for bag {case['report']['unit_number']}, but the bag says {number}."


def group_not_allowed(case: Case, rng: random.Random) -> tuple[Case, str]:
    patient, bag = rng.choice([("O", "A"), ("O", "B"), ("A", "B"), ("B", "A"), ("A", "AB"), ("B", "AB")])
    return set_groups(case, (patient, "Positive"), (bag, "Positive")), f"{bag} red cells are not allowed for a patient with group {patient}."


def rh_not_allowed(case: Case, rng: random.Random) -> tuple[Case, str]:
    group = rng.choice(GROUPS)
    return set_groups(case, (group, "Negative"), (group, "Positive")), "An Rh-positive bag is not allowed for an Rh-negative patient."


def wrong_colour(case: Case, rng: random.Random) -> tuple[Case, str]:
    group = case["bag"]["group"]
    colour = other(GROUPS, group, rng)
    return with_parts(case, bag={"label_colour_group": colour}), f"The letters say {group}, but the label has the colour for {colour}."


def smudge_wrong_colour(case: Case, rng: random.Random) -> tuple[Case, str]:
    changed = set_groups(case, ("A", "Positive"), ("A", "Positive"))
    return with_parts(changed, bag={"group": "AB", "smudged_group": True}), "The group cannot be read in full, and a white label means AB, not A."


def smudge_right_colour(case: Case, rng: random.Random) -> tuple[Case, str]:
    group = rng.choice(("O", "B"))
    changed = set_groups(case, (group, "Positive"), (group, "Positive"))
    return with_parts(changed, bag={"smudged_group": True}), "The group letters are smudged. The right colour is not enough to pass."


def wrong_wristband_id(case: Case, rng: random.Random) -> tuple[Case, str]:
    number = altered(case["patient"]["id"], rng)
    return with_parts(case, wristband={"id": number}), f"The form and report say {case['patient']['id']}, but the wristband says {number}."


def other_wristband(case: Case, rng: random.Random) -> tuple[Case, str]:
    first, last = case["patient"]["name"].split()
    name, number = f"{first} {other(tuple(LAST_NAMES), last, rng)}", altered(case["patient"]["id"], rng)
    return with_parts(case, wristband={"id": number, "name": name}), f"The wristband is for {name}, {number}."


def wrong_report_id(case: Case, rng: random.Random) -> tuple[Case, str]:
    number = altered(case["patient"]["id"], rng)
    return with_parts(case, report={"patient_id": number}), f"The form and wristband say {case['patient']['id']}, but the report says {number}."


def wrong_patient_group(case: Case, rng: random.Random) -> tuple[Case, str]:
    wrong = other(GROUPS, case["patient"]["group"], rng)
    return with_parts(case, request={"group": wrong}), f"The form says group {wrong}, but the report says {case['patient']['group']}."


def wrong_bag_rh(case: Case, rng: random.Random) -> tuple[Case, str]:
    changed = set_groups(case, (case["bag"]["group"], "Positive"), (case["bag"]["group"], "Positive"))
    return with_parts(changed, bag={"rh": "Negative"}), "The report says the bag is Rh positive, but the bag says Rh negative."


def wrong_bag_group(case: Case, rng: random.Random) -> tuple[Case, str]:
    changed = set_groups(case, ("AB", "Positive"), ("A", "Positive"))
    return with_parts(changed, bag={"group": "B"}), "The report says the bag is group A, but the bag says B."


def incompatible(case: Case, rng: random.Random) -> tuple[Case, str]:
    return with_parts(case, report={"result": "INCOMPATIBLE"}), "The report says the bag is incompatible."


def reactive(case: Case, rng: random.Random) -> tuple[Case, str]:
    test = rng.choice(("HIV", "HBsAg", "HCV", "Syphilis"))
    return with_parts(case, bag={"reactive_tests": [test]}), f"The {test} test on the label is reactive."


def missing_test(case: Case, rng: random.Random) -> tuple[Case, str]:
    test = rng.choice(("HIV", "HBsAg", "HCV", "Syphilis"))
    return with_parts(case, bag={"missing_tests": [test]}), f"The label has no {test} result, so a person must check."


def wrong_product(case: Case, rng: random.Random) -> tuple[Case, str]:
    product, days = rng.choice((("Fresh Frozen Plasma", 365), ("Platelet Concentrate", 5)))
    collected = day(case["request"]["date"], -2)
    return with_parts(case, bag={"product": product, "collected": collected, "expires": day(collected, days)}), f"The bag is {product}, not red cells."


def no_wristband(case: Case, rng: random.Random) -> tuple[Case, str]:
    return with_parts(case, wristband={"replaced_by_form": True}), "There is no wristband, only a second request form."


def no_form(case: Case, rng: random.Random) -> tuple[Case, str]:
    return with_parts(case, request={"replaced_by_report": True}), "There is no request form, only a second report."


def short_name(case: Case, rng: random.Random) -> tuple[Case, str]:
    first, last = case["patient"]["name"].split()
    return with_parts(case, request={"name": f"{first[0]}. {last}"}), "The names are written differently, so a person must confirm the patient."


def hidden_bag_number(case: Case, rng: random.Random) -> tuple[Case, str]:
    return with_parts(case, bag={"glare_on_number": True}), "The last digit of the bag number cannot be read."


def hidden_wristband_id(case: Case, rng: random.Random) -> tuple[Case, str]:
    return with_parts(case, wristband={"blot_on_id": True}), "The last digit of the ID on the wristband cannot be read."


Change = Callable[[Case, random.Random], tuple[Case, str]]
PLAN: tuple[tuple[int, Change, str, list[str]], ...] = (
    (7, wrong_bag, STOP, ["unit_number"]), (4, expired, STOP, ["expired"]),
    (4, group_not_allowed, STOP, ["allowed"]), (2, rh_not_allowed, STOP, ["allowed"]),
    (4, wrong_colour, STOP, ["label_colour"]), (4, smudge_wrong_colour, STOP, ["unit_group"]),
    (2, smudge_right_colour, LOOK, ["group_smudged"]), (5, wrong_wristband_id, STOP, ["hospital_id"]),
    (2, other_wristband, STOP, ["hospital_id", "band_name"]), (3, wrong_report_id, STOP, ["report_id"]),
    (3, wrong_patient_group, STOP, ["patient_group"]), (3, wrong_bag_rh, STOP, ["unit_rh"]),
    (2, wrong_bag_group, STOP, ["unit_group"]), (3, incompatible, STOP, ["incompatible"]),
    (2, reactive, STOP, ["test_reactive"]), (2, missing_test, LOOK, ["test_missing"]),
    (3, wrong_product, STOP, ["product"]), (1, no_wristband, STOP, ["paper_missing"]), (1, no_form, STOP, ["paper_missing"]),
    (1, short_name, LOOK, ["name"]), (1, hidden_bag_number, LOOK, ["unit_number_hidden"]),
    (1, hidden_wristband_id, LOOK, ["id_hidden"]),
)
GOOD = 20
LAYOUTS = (1,) * 20 + (2,) * 24 + (3,) * 36
PHOTOS = ("phone",) * 20 + ("dim",) * 8 + (None,) * 52


def clean_case(rng: random.Random, name: str, layout: int, photo: str | None) -> Case:
    bag_group = rng.choice(GROUPS)
    patient_group = rng.choice(GIVES_TO[bag_group]) if rng.random() < 0.35 else bag_group
    needed = day("26-12-2026", rng.randint(0, 9))
    collected = day(needed, -rng.randint(2, 39))
    unit = UNIT_SHAPES[layout].format(rng.randint(10000, 99999))
    return {
        "layout": layout, **({"photo": photo} if photo else {}),
        "patient": {"name": name, "id": ID_SHAPES[layout].format(rng.randint(2200, 9899)), "age_sex": f"{rng.randint(19, 84)} / {rng.choice('MF')}",
                    "ward": rng.choice(WARDS), "group": patient_group, "rh": "Positive"},
        "request": {"date": needed, "component": "Packed Red Blood Cells", "units": "1", "reason": rng.choice(REASONS)},
        "report": {"unit_number": unit, "unit_group": bag_group, "unit_rh": "Positive", "result": "COMPATIBLE", "tested_on": needed},
        "bag": {"unit_number": unit, "group": bag_group, "rh": "Positive", "collected": collected,
                "expires": day(collected, SHELF_DAYS), "smudged_group": False},
    }


def make_cases() -> list[Case]:
    rng = random.Random(SEED)
    names = rng.sample([f"{first} {last}" for first in FIRST_NAMES for last in LAST_NAMES], 80)
    jobs = [(None, MATCH, [])] * GOOD + [(change, verdict, kinds) for count, change, verdict, kinds in PLAN for _ in range(count)]
    layouts, photos = rng.sample(LAYOUTS, 80), rng.sample(PHOTOS, 80)
    cases = []
    for number, ((change, verdict, kinds), name, layout, photo) in enumerate(
        zip(rng.sample(jobs, 80), names, layouts, photos, strict=True), start=FIRST_NUMBER
    ):
        case = clean_case(rng, name, layout, photo)
        case, reason = change(case, rng) if change else (case, "Every paper agrees.")
        about = change.__name__.replace("_", " ") if change else "good pack"
        cases.append({"id": f"case-{number:03}", "about": f"Final test: {about}.",
                      "expected": {"verdict": verdict, "reason": reason}, "intended_differences": kinds, **case})
    return cases


if __name__ == "__main__":
    TARGET.write_text(json.dumps(make_cases(), indent=2, ensure_ascii=False) + "\n", encoding="utf-8", newline="\n")
