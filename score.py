"""Score saved Playground results against the answers written before the runs.

Run: python score.py results/heldout-*.json
"""
import json
import logging
import sys
from glob import glob
from pathlib import Path
from typing import Any

HERE = Path(__file__).parent
sys.path.insert(0, str(HERE / "samples"))
from hospitals import HOSPITALS  # noqa: E402  (needs the line above)

CASE_FILES = ("samples/cases.json", "samples/cases-final.json", "samples/cases-practice.json", "samples/cases-hospitals.json",
              "samples/cases-pictures.json", "samples/cases-check.json", "samples/cases-check-v13.json")
LOG = logging.getLogger(__name__)
COLOURS = {"O": "blue", "A": "yellow", "B": "pink", "AB": "white"}
# The check that must raise each problem.
RIGHT_CHECK = {
    "unit_number": "3a", "unit_group": "5b", "hospital_id": "2b", "name": "2c", "allowed": "6", "expired": "8",
    "incompatible": "7", "test_missing": "9", "unit_number_hidden": "3a", "paper_missing": "1", "product": "10",
    "label_colour": "5b", "report_id": "2a", "band_name": "2d", "unit_rh": "4c", "patient_group": "4a",
    "test_reactive": "9", "group_smudged": "5c", "id_hidden": "2b", "group_blank": "4a",
}
LOOKS = {"3b", "stops", "unsure", "verdict"}  # lines that only repeat or add up other checks


def tidy(value: Any) -> str:
    return str(value).lower().replace("-", "").replace("/", "").replace(" ", "")


RH_WORDS = {"positive": "Positive", "pos": "Positive", "+ve": "Positive", "+": "Positive",
            "negative": "Negative", "neg": "Negative", "-ve": "Negative", "-": "Negative"}


def same_meaning(facts: dict[str, dict[str, Any]]) -> dict[str, dict[str, Any]]:
    """"+ve" is Positive, "O +ve" is O and Positive, and a wristband number counts whichever box it is in.

    This only changes how details are counted. The workflow's own answer is never touched.
    """
    tidied = {}
    for block, fields in facts.items():
        new = dict(fields)
        for group, rh in (("patient_group", "patient_rh"), ("unit_group", "unit_rh")):
            letters, _, sign = str(new.get(group) or "").partition(" ")
            if sign.lower() in RH_WORDS:
                new = {**new, group: letters, rh: new.get(rh) or sign}
            if str(new.get(rh)).lower() in RH_WORDS:
                new = {**new, rh: RH_WORDS[str(new[rh]).lower()]}
        if block == "e4":
            new = {**new, "hospital_id": new.get("hospital_id") or new.get("band_number")}
        tidied[block] = new
    return tidied


def true_facts(case: dict[str, Any]) -> dict[str, dict[str, Any]]:
    """What a careful person would read from each paper."""
    patient, request, report, bag = (case[part] for part in ("patient", "request", "report", "bag"))
    band = {**patient, **case.get("wristband", {})}
    form = {"name": request.get("name", patient["name"]), "hospital_id": patient["id"]}
    missing = bag.get("missing_tests", [])
    reactive = bag.get("reactive_tests", [])
    hidden = bag.get("glare_on_number", False)
    report_id = report.get("patient_id", patient["id"])
    hospital = HOSPITALS.get(case.get("layout"))
    bad = hospital.bad if hospital else "Reactive"
    clear = {**dict.fromkeys(("HIV", "HBsAg", "HCV", "Syphilis"), "Non-reactive"),
             "Malaria": "Negative" if case.get("layout") == 2 else "Not seen"}
    if hospital:
        clear = {**dict.fromkeys(clear, hospital.clear[0]), "Malaria": hospital.clear[1]}
    tests = {name.lower(): None if name in missing else bad if name in reactive else text for name, text in clear.items()}
    facts = {
        "e1": {**form, "patient_group": None if request.get("group_blank") else request.get("group", patient["group"]),
               "patient_rh": None if request.get("group_blank") else request.get("rh", patient["rh"]),
               "component": request["component"], "date_needed": request["date"]},
        "e2": {"name": patient["name"], "hospital_id": report_id, "patient_group": patient["group"],
               "patient_rh": patient["rh"], "component": hospital.report_component if hospital else request["component"], "unit_number": report["unit_number"],
               "unit_group": report["unit_group"], "unit_rh": report["unit_rh"], "result": report["result"]},
        "e3": {"product": bag.get("product", hospital.label_product if hospital else "Packed Red Blood Cells"),
               "unit_number": None if hidden else bag["unit_number"],
               "unit_group": None if bag["smudged_group"] else bag["group"], "unit_rh": bag["rh"],
               "expires": bag["expires"], **tests},
        "e4": form if band.get("replaced_by_form") else {"name": band["name"], "hospital_id": None if band.get("blot_on_id") else band["id"]},
        "e5": {"label_colour": COLOURS[bag.get("label_colour_group", bag["group"])],
               "group_smudged": bag["smudged_group"]},
    }
    if not request.get("replaced_by_report"):
        return facts
    # Page 1 is a second copy of the report, which has no "date needed".
    return {**facts, "e1": {key: facts["e2"].get(key) for key in facts["e1"]}}


def misread(case: dict[str, Any], facts: dict[str, Any]) -> tuple[int, list[str]]:
    facts = same_meaning(facts)
    wanted = [(block, key, value) for block, fields in true_facts(case).items() for key, value in fields.items()]
    wrong = [
        f"{block}.{key}: read {facts[block].get(key)!r}, paper says {value!r}"
        for block, key, value in wanted if tidy(facts[block].get(key)) != tidy(value)
    ]
    return len(wanted), wrong


def not_read(run: dict[str, Any]) -> str | None:
    """Why Patram never answered for this pack, or None if every block ran."""
    errors = [entry["error"] for entry in run["log"]["entries"] if entry.get("error")]
    if run["decision"] is None:
        return run["error"] or "run failed"
    return errors[0] if errors else None


def main() -> None:
    logging.basicConfig(level=logging.INFO, format="%(message)s", stream=sys.stdout)
    cases = {case["id"]: case for name in CASE_FILES for case in json.loads((HERE / name).read_text(encoding="utf-8"))}
    paths = sorted(path for pattern in sys.argv[1:] for path in glob(pattern))
    runs = [run for path in paths for run in json.loads(Path(path).read_text(encoding="utf-8"))]
    if not runs:
        raise SystemExit("No results found.")
    skipped = [(run["file"], reason) for run in runs if (reason := not_read(run))]
    for file, reason in skipped:
        LOG.info("%s NOT SCORED, run it again: %s", file, reason)
    LOG.info("Packs in the files: %d. Not scored because Patram did not answer: %d.", len(runs), len(skipped))
    runs = [run for run in runs if not not_read(run)]
    if not runs:
        raise SystemExit("Nothing to score.")
    right = reasons = dangerous = false_alarms = fields = 0
    all_wrong: list[str] = []
    for run in runs:
        case = cases[Path(run["file"]).stem]
        wanted, got = case["expected"]["verdict"], run["facts"]["c1"]["verdict"]
        raised = {rule["id"] for rule in run["decision"]["rules"] if rule["status"] != "pass"} - LOOKS
        needed = {RIGHT_CHECK[problem] for problem in case["intended_differences"]}
        count, wrong = misread(case, run["facts"])
        fields += count
        all_wrong += [f"  {case['id']} {line}" for line in wrong]
        right += got == wanted
        reasons += got == wanted and needed <= raised and bool(needed) == bool(raised)
        dangerous += got == "PAPERS MATCH" != wanted
        false_alarms += wanted == "PAPERS MATCH" != got
        LOG.info("%s wanted %-12s got %-12s raised %s", case["id"], wanted, got, sorted(raised) or "nothing")
    LOG.info("Right answer: %d of %d. For the right reason: %d.", right, len(runs), reasons)
    LOG.info("Dangerous passes: %d. False alarms: %d.", dangerous, false_alarms)
    LOG.info("Details read correctly: %d of %d.", fields - len(all_wrong), fields)
    LOG.info("%s", "\n".join(all_wrong) or "  nothing misread")


if __name__ == "__main__":
    main()
