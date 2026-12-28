"""Score plain Patram (one question, all four papers in one picture).

Run: python score_plain.py results/plain-01-03.json results/plain-04-24.json results/plain-08-09.json
     python score_plain.py results/final-plain-1.json results/final-plain-2.json results/final-plain-rerun.json
"""
import json
import logging
import re
import sys
from pathlib import Path

HERE = Path(__file__).parent
CASE_FILES = ("samples/cases.json", "samples/cases-hospitals.json")
LOG = logging.getLogger(__name__)


def main() -> None:
    logging.basicConfig(level=logging.INFO, format="%(message)s", stream=sys.stdout)
    every_case = {case["id"]: case for name in CASE_FILES for case in json.loads((HERE / name).read_text(encoding="utf-8"))}
    runs = [run for path in sys.argv[1:] for run in json.loads(Path(path).read_text(encoding="utf-8"))]
    names = {run["file"]: re.match(r"case-\d+", run["file"])[0] for run in runs}
    cases = {name: every_case[name] for name in sorted(set(names.values())) if name in every_case}
    answers = {names[run["file"]]: run["facts"]["e1"]["answer"] for run in runs if run["status"] == "done"}
    missing = sorted(set(cases) - set(answers))
    if missing:
        raise SystemExit(f"No answer for: {', '.join(missing)}")
    wanted = {name: case["expected"]["verdict"] for name, case in cases.items()}
    for name in sorted(cases):
        LOG.info("%s wanted %-12s got %s", name, wanted[name], answers[name])
    bad_packs = [name for name in cases if wanted[name] != "PAPERS MATCH"]
    LOG.info("Right answer: %d of %d", sum(answers[name] == wanted[name] for name in cases), len(cases))
    LOG.info("Dangerous passes: %d of %d packs with a problem",
             sum(answers[name] == "PAPERS MATCH" for name in bad_packs), len(bad_packs))
    good_packs = sorted(set(cases) - set(bad_packs))
    LOG.info("Good packs held back: %d of %d", sum(answers[name] != "PAPERS MATCH" for name in good_packs), len(good_packs))


if __name__ == "__main__":
    main()
