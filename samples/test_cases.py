"""Check that each made-up case holds only its intended problem.

Run from this folder: python -m unittest -v test_cases
"""
import json
import unittest
from datetime import datetime
from pathlib import Path

import hospitals
import layout2
import layout3
import make_final
import make_india
import render

HERE = Path(__file__).parent
CASES = [case for name in render.CASE_FILES for case in json.loads((HERE / name).read_text(encoding="utf-8"))]
DATE_FORMAT = "%d-%m-%Y"
RED_CELL_SHELF_DAYS = 42  # SAGM red cells, Drugs Rules Schedule F Part XII B
CAN_RECEIVE_RED_CELLS = {
    "O": {"O"},
    "A": {"A", "O"},
    "B": {"B", "O"},
    "AB": {"AB", "A", "B", "O"},
}


SHELF_DAYS = {"Fresh Frozen Plasma": 365, "Platelet Concentrate": 5}
NEEDS_A_PERSON = {"group_blank", "name", "band_name", "test_missing", "unit_number_hidden", "id_hidden", "group_smudged"}
WHOLE_WRISTBAND = ["hospital_id", "band_name"]  # a wristband from another patient has both wrong


def as_date(text: str) -> datetime:
    return datetime.strptime(text, DATE_FORMAT)


def is_allowed(patient: dict[str, str], report: dict[str, str]) -> bool:
    group_ok = report["unit_group"] in CAN_RECEIVE_RED_CELLS[patient["group"]]
    return group_ok and (patient["rh"] == "Positive" or report["unit_rh"] == "Negative")


def actual_problems(case: render.Case) -> list[str]:
    """Work out every problem from the facts, without using the expected answer."""
    patient, request, report, bag = (case[part] for part in ("patient", "request", "report", "bag"))
    band = case.get("wristband", {})
    found = {
        "unit_number": report["unit_number"] != bag["unit_number"],
        "unit_group": report["unit_group"] != bag["group"],
        "unit_rh": report["unit_rh"] != bag["rh"],
        "hospital_id": band.get("id", patient["id"]) != patient["id"],
        "report_id": report.get("patient_id", patient["id"]) != patient["id"],
        "name": request.get("name", patient["name"]) != patient["name"],
        "band_name": band.get("name", patient["name"]) != patient["name"],
        "patient_group": (request.get("group", patient["group"]), request.get("rh", patient["rh"]))
        != (patient["group"], patient["rh"]),
        "group_blank": request.get("group_blank", False),
        "allowed": not is_allowed(patient, report),
        "expired": as_date(bag["expires"]) < as_date(request["date"]),
        "incompatible": report["result"] != "COMPATIBLE",
        "test_missing": bool(bag.get("missing_tests")),
        "test_reactive": bool(bag.get("reactive_tests")),
        "unit_number_hidden": bag.get("glare_on_number", False),
        "id_hidden": band.get("blot_on_id", False),
        # A smudge beside the wrong label colour is already counted as a wrong group.
        "group_smudged": bag["smudged_group"] and report["unit_group"] == bag["group"],
        "paper_missing": band.get("replaced_by_form", False) or request.get("replaced_by_report", False),
        "product": bag.get("product", request["component"]) != request["component"] or request["component"] in ("Whole Blood", "FFP"),
        "label_colour": bag.get("label_colour_group", bag["group"]) != bag["group"],
    }
    return [name for name, is_wrong in found.items() if is_wrong]


def right_answer(problems: list[str]) -> str:
    if set(problems) - NEEDS_A_PERSON:
        return "STOP"
    return "CANNOT READ" if problems else "PAPERS MATCH"


class CaseFacts(unittest.TestCase):
    def test_only_the_intended_problem_exists(self) -> None:
        for case in CASES:
            with self.subTest(case["id"]):
                self.assertEqual(actual_problems(case), case["intended_differences"])
                self.assertTrue(len(actual_problems(case)) <= 1 or actual_problems(case) == WHOLE_WRISTBAND)

    def test_expected_answer_follows_from_the_problem(self) -> None:
        for case in CASES:
            with self.subTest(case["id"]):
                self.assertEqual(case["expected"]["verdict"], right_answer(actual_problems(case)))

    def test_the_set_has_the_planned_mix(self) -> None:
        for part, mix in ((CASES[:24], [9, 12, 3]), (CASES[24:50], [8, 14, 4]), (CASES[50:130], [20, 53, 7]), (CASES[130:154], [12, 11, 1]), (CASES[154:159], [3, 1, 1]), (CASES[159:239], [20, 52, 8]), (CASES[239:242], [2, 1, 0]), (CASES[242:257], [5, 0, 10]), (CASES[257:], [6, 2, 4])):
            verdicts = [case["expected"]["verdict"] for case in part]
            self.assertEqual([verdicts.count(name) for name in ("PAPERS MATCH", "STOP", "CANNOT READ")], mix)

    def test_patients_and_reported_bags_are_never_reused(self) -> None:
        self.assertEqual(len({case["patient"]["id"] for case in CASES}), len(CASES))
        self.assertEqual(len({case["report"]["unit_number"] for case in CASES}), len(CASES))

    def test_bag_shelf_life_is_right(self) -> None:
        for case in CASES:
            with self.subTest(case["id"]):
                bag = case["bag"]
                days = SHELF_DAYS.get(bag.get("product"), RED_CELL_SHELF_DAYS)
                self.assertEqual((as_date(bag["expires"]) - as_date(bag["collected"])).days, days)
                self.assertLess(as_date(bag["collected"]), as_date(case["request"]["date"]))


class DrawnPapers(unittest.TestCase):
    def test_answers_never_appear_on_the_papers(self) -> None:
        for case in CASES:
            for name, page in render.build_pages(case).items():
                with self.subTest(case=case["id"], paper=name):
                    self.assertNotIn(case["expected"]["reason"], page)
                    self.assertNotIn(case["about"], page)

    def test_label_colour_follows_the_drugs_rules(self) -> None:
        for case in CASES:
            with self.subTest(case["id"]):
                bag = case["bag"]
                colour = render.LABEL_COLOURS[bag.get("label_colour_group", bag["group"])]
                self.assertIn(colour, render.build_pages(case)["bag-label"])

    def test_black_and_white_copies_never_hide_the_only_problem(self) -> None:
        copies = [case for case in CASES if case.get("photo") == "copy"]
        self.assertEqual(len(copies), 12)
        for case in copies:
            self.assertFalse({"label_colour", "unit_group"} & set(case["intended_differences"]))

    def test_the_final_packs_can_be_made_again(self) -> None:
        self.assertEqual(CASES[50:130], make_final.make_cases())
        self.assertEqual(CASES[130:239], make_india.practice_cases() + make_india.final_cases())

    def test_each_hospital_uses_its_own_papers(self) -> None:
        for case in CASES:
            with self.subTest(case["id"]):
                pages = render.build_pages(case)
                names = {1: render.HOSPITAL, 2: layout2.HOSPITAL, 3: layout3.HOSPITAL}
                names.update({number: hospital.name for number, hospital in hospitals.HOSPITALS.items()})
                wanted = names.pop(case.get("layout", 1))
                for page in pages.values():
                    self.assertIn(wanted, page)
                    self.assertFalse(any(name in page for name in names.values()))

    def test_every_paper_and_pack_was_drawn(self) -> None:
        for case in CASES:
            folder = render.OUTPUT / case["id"]
            if not folder.exists():  # draw it first with render.py
                continue
            packs = [f"{case['id']}.pdf", f"{case['id']}-chat.pdf", f"{case['id']}-one-page.png"]
            for name in [f"{paper}.png" for paper in render.PAPERS] + packs:
                with self.subTest(case=case["id"], file=name):
                    self.assertGreater((folder / name).stat().st_size, 10_000)


if __name__ == "__main__":
    unittest.main()
