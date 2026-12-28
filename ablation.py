"""What does each part of Last Check add? Uses saved results only, so it costs no credits.

Run: python ablation.py
"""
import json
import logging
import sys
from glob import glob
from pathlib import Path

HERE = Path(__file__).parent
LOG = logging.getLogger(__name__)
TOTALS = {"stops", "unsure", "verdict"}
PARTS = {
    "Everything": set(),
    "No second look at the label (colour, smudge)": {"5a", "5b", "5c"},
    "No label colour": {"5a", "5b"},
    "No wristband check": {"1", "2b", "2d"},
    "No blood group rules (allowed for the patient)": {"6"},
    "Only compares values between papers": {"1", "5a", "5b", "5c", "6", "7", "8", "9", "10"},
}


def verdict(rules: list[dict[str, str]], removed: set[str]) -> str:
    kept = {rule["status"] for rule in rules if rule["id"] not in removed | TOTALS}
    if "fail" in kept:
        return "STOP"
    return "CANNOT READ" if "flag" in kept else "PAPERS MATCH"


def main() -> None:
    logging.basicConfig(level=logging.INFO, format="%(message)s", stream=sys.stdout)
    cases = {case["id"]: case for case in json.loads((HERE / "samples/cases.json").read_text(encoding="utf-8"))}
    paths = [HERE / "results/build-run-2-v2.json", *map(Path, sorted(glob(str(HERE / "results/heldout-*.json"))))]
    runs = [run for path in paths for run in json.loads(path.read_text(encoding="utf-8"))]
    for run in runs:
        if verdict(run["decision"]["rules"], set()) != run["facts"]["c1"]["verdict"]:
            raise SystemExit(f"{run['file']}: could not rebuild the saved answer")
    for part, removed in PARTS.items():
        wrong = []
        for run in runs:
            name = Path(run["file"]).stem
            wanted, got = cases[name]["expected"]["verdict"], verdict(run["decision"]["rules"], removed)
            if wanted != got:
                wrong.append(f"{name[-2:]} {got}")
        passed = sum(item.endswith("PAPERS MATCH") for item in wrong)
        LOG.info("%-48s right %d of %d, dangerous passes %d  %s", part, len(runs) - len(wrong), len(runs), passed, wrong)


if __name__ == "__main__":
    main()
