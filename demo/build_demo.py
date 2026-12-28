"""Fill the demo page with the saved Playground results and small copies of the papers.

Run: python build_demo.py
"""
import json
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from PIL import Image

HERE = Path(__file__).parent
ROOT = HERE.parent
RUNS = ("build-run-2-v2", "heldout-04-10", "heldout-11-17", "heldout-18-24")
PLAIN_RUNS = ("plain-01-03", "plain-04-24", "plain-08-09")
PAPERS = ("request-form", "matching-report", "bag-label", "wristband")
READINGS = ("e1", "e2", "e3", "e4", "e5")
PICTURE_WIDTH = 1000


def load(names: tuple[str, ...]) -> dict[str, dict]:
    runs = [run for name in names for run in json.loads((ROOT / f"results/{name}.json").read_text(encoding="utf-8"))]
    return {run["file"][:7]: run for run in runs if run["status"] != "failed"}


def shrink(case_id: str, paper: str) -> None:
    with Image.open(ROOT / f"samples/output/{case_id}/{paper}.png") as picture:
        height = round(picture.height * PICTURE_WIDTH / picture.width)
        small = picture.convert("RGB").resize((PICTURE_WIDTH, height), Image.Resampling.LANCZOS)
    small.save(HERE / f"img/{case_id}-{paper}.webp", quality=68, method=6)


def main() -> None:
    cases = json.loads((ROOT / "samples/cases.json").read_text(encoding="utf-8"))
    ours, plain = load(RUNS), load(PLAIN_RUNS)
    data = [
        {
            "id": case["id"], "building": int(case["id"][-2:]) <= 3, "expected": case["expected"],
            "facts": {key: ours[case["id"]]["facts"][key] for key in READINGS},
            "saved": ours[case["id"]]["facts"]["c1"]["verdict"], "plain": plain[case["id"]]["facts"]["e1"],
        }
        for case in cases
    ]
    text = json.dumps(data, ensure_ascii=False, indent=1)
    (HERE / "data.js").write_text(f"window.CASES = {text};\n", encoding="utf-8")
    with ThreadPoolExecutor(4) as pool:
        list(pool.map(lambda job: shrink(*job), [(case["id"], paper) for case in cases for paper in PAPERS]))


if __name__ == "__main__":
    main()
