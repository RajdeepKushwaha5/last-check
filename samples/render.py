"""Draw the made-up Last Check papers from cases.json.

Run from this folder: python render.py            (every case)
                      python render.py case-04    (only the cases named)
Needs Pillow, numpy and Google Chrome (set CHROME if it is somewhere else).
"""
import json
import logging
import os
import random
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor
from html import escape
from io import BytesIO
from pathlib import Path
from typing import Any

import numpy as np
from PIL import Image, ImageFilter

Case = dict[str, Any]

LOG = logging.getLogger(__name__)
HERE = Path(__file__).parent
OUTPUT = HERE / "output"
CASE_FILES = ("cases.json", "cases-final.json", "cases-practice.json", "cases-hospitals.json", "cases-pictures.json",
              "cases-check.json", "cases-check-v13.json")
CHROME = os.environ.get("CHROME", r"C:\Program Files\Google\Chrome\Application\chrome.exe")
HOSPITAL = "Example District Hospital"
CHROME_TIMEOUT_SECONDS = 45
WORKERS = 4
PAGE_GAP = 40  # pixels between papers on a Chat page

# Drugs Rules, Schedule F Part XII B: the label colour for each blood group.
LABEL_COLOURS = {"O": "#6fb4ea", "A": "#f7da55", "B": "#f4a6bd", "AB": "#ffffff"}
INFECTION_ROWS = (("HIV", "HIV I and II", "Non-reactive"), ("HBsAg", "HBsAg", "Non-reactive"),
                  ("HCV", "HCV", "Non-reactive"), ("Syphilis", "Syphilis", "Non-reactive"),
                  ("Malaria", "Malaria", "Not seen"))
SHARED_INFECTION_ROWS = (("HIV I and II", "Non-reactive"), ("HBsAg / HCV", "Non-reactive"),
                         ("Syphilis / Malaria", "Non-reactive / Not seen"))
PRODUCT_DETAILS = {
    "Packed Red Blood Cells": ("In SAGM, 280 ml", "2 to 6 °C"),
    "Fresh Frozen Plasma": ("200 ml", "-30 °C or colder"),
    "Platelet Concentrate": ("50 ml", "20 to 24 °C, keep moving"),
}
DEFAULT_PRODUCT = "Packed Red Blood Cells"
DIM_LIGHT = 0.62  # share of the light left in a dim photo
# Page width and height in pixels.
PAPERS = {
    "request-form": (1100, 1300),
    "matching-report": (1100, 1300),
    "bag-label": (1000, 1180),
    "wristband": (1300, 420),
}
STYLE = """
*{box-sizing:border-box;margin:0}
body{font:26px/1.45 Arial,sans-serif;color:#1b1b1b;background:#fff}
.page{padding:60px;height:100vh;position:relative}
h1{font-size:38px;text-align:center}
h2{font-size:29px;text-align:center;margin:6px 0 30px;padding-bottom:18px;border-bottom:3px solid #333}
table{width:100%;border-collapse:collapse;margin:22px 0}
td{border:1.5px solid #555;padding:13px 16px;vertical-align:top}
td:first-child{width:42%;background:#f1f1ec;font-weight:bold}
.pen{font-family:'Segoe Print','Comic Sans MS',cursive;color:#1d3a8a}
.foot{position:absolute;bottom:26px;left:60px;right:60px;font-size:18px;color:#666;text-align:center}
.stamp{display:inline-block;border:5px solid #2b6b3a;color:#2b6b3a;font-weight:bold;font-size:36px;
padding:8px 24px;transform:rotate(-4deg);margin-top:18px}
"""


def rows(pairs: list[tuple[str, str]], value_class: str = "") -> str:
    cells = "".join(
        f'<tr><td>{escape(name)}</td><td class="{value_class}">{escape(value)}</td></tr>'
        for name, value in pairs
    )
    return f"<table>{cells}</table>"


def wrap(body: str, extra: str = "") -> str:
    foot = '<div class="foot">Made-up sample for software testing. Not a real patient.</div>'
    return (
        f'<!DOCTYPE html><meta charset="utf-8"><style>{STYLE}{extra}</style>'
        f'<div class="page">{body}{foot}</div>'
    )


def request_form(case: Case) -> str:
    patient, request = case["patient"], case["request"]
    pairs = [
        ("Patient name", request.get("name", patient["name"])),
        ("Hospital ID", patient["id"]),
        ("Age / Sex", patient["age_sex"]),
        ("Ward", patient["ward"]),
        ("Patient blood group", f"{request.get('group', patient['group'])} {request.get('rh', patient['rh'])}"),
        ("Component needed", request["component"]),
        ("Units", request["units"]),
        ("Reason", request["reason"]),
        ("Date needed", request["date"]),
        ("Doctor's signature", "Dr. S. Rao"),
    ]
    extra = f".pen{{font-family:'{request['pen']}',cursive}}" if "pen" in request else ""
    note = (
        f'<div class="pen" style="font-size:30px">Note: {escape(request["note"])}</div>' if "note" in request else ""
    )
    return wrap(f"<h1>{HOSPITAL}</h1><h2>BLOOD REQUEST FORM</h2>{rows(pairs, 'pen')}{note}{stain(request)}", extra)


def stain(request: dict[str, Any]) -> str:
    """A coffee ring in the empty space under the table."""
    if not request.get("stain"):
        return ""
    return (
        '<div style="position:absolute;right:120px;bottom:80px;width:270px;height:260px;border-radius:50%;'
        'border:20px solid rgba(112,66,20,.42);background:rgba(150,95,40,.16);filter:blur(3px)"></div>'
    )


def result_mark(report: dict[str, Any]) -> str:
    result = escape(report["result"])
    if report.get("small_result"):
        return f'<div style="font-size:19px;margin-top:60px">Cross-match result: {result}. Do not issue this unit.</div>'
    return f'<div style="text-align:center"><span class="stamp">{result}</span></div>'


def matching_report(case: Case) -> str:
    patient, report = case["patient"], case["report"]
    pairs = [
        ("Patient name", patient["name"]),
        ("Hospital ID", report.get("patient_id", patient["id"])),
        ("Patient blood group", f"{patient['group']} {patient['rh']}"),
        ("Component", case["request"]["component"]),
        ("Blood unit number", report["unit_number"]),
        ("Unit blood group", f"{report['unit_group']} {report['unit_rh']}"),
        ("Cross-match method", "Gel card (AHG)"),
        ("Tested on", report["tested_on"]),
        ("Tested by", "P. Nair, Technician"),
    ]
    return wrap(f"<h1>{HOSPITAL}</h1><h2>Blood Centre: CROSS-MATCH REPORT</h2>{rows(pairs)}{result_mark(report)}")


def group_mark(bag: dict[str, Any]) -> str:
    group = escape(bag["group"])
    if not bag["smudged_group"]:
        return f'<span class="group">{group}</span>'
    clear, hidden = group[0], group[1:]
    return (
        f'<span class="group">{clear}<span class="smear"><i>{hidden}</i>'
        '<b></b><b class="two"></b><b class="three"></b></span></span>'
    )


def blot_last_digit(page: str, number: str) -> str:
    """Put a dark ink blot over the last digit of the wristband ID."""
    blot = (
        f'{number[:-1]}<span style="position:relative">{number[-1]}<b style="position:absolute;left:-1px;top:-4px;'
        'width:46px;height:56px;border-radius:46% 54% 60% 40%;background:#20264a"></b></span>'
    )
    return page.replace(number, blot)


def bar_strip(seed: str) -> str:
    """Decorative bars only: they do not encode the bag number."""
    source = random.Random(seed)
    bars, left = [], 0
    while left < 560:
        width = source.choice([3, 5, 8])
        bars.append(f'<rect x="{left}" y="0" width="{width}" height="70"/>')
        left += width + source.choice([4, 6, 9])
    return f'<svg width="560" height="70">{"".join(bars)}</svg>'


def infection_rows(bag: dict[str, Any]) -> list[tuple[str, str]]:
    missing, reactive = bag.get("missing_tests", []), bag.get("reactive_tests", [])
    if not missing and not reactive:
        return list(SHARED_INFECTION_ROWS)
    return infection_results(bag)


def infection_results(bag: dict[str, Any]) -> list[tuple[str, str]]:
    """One line for each test printed on the label."""
    missing, reactive = bag.get("missing_tests", []), bag.get("reactive_tests", [])
    return [(label, "Reactive" if test in reactive else result) for test, label, result in INFECTION_ROWS if test not in missing]


def cover_last_digit(page: str, number: str) -> str:
    """Put a bright patch of glare over the last digit of the bag number."""
    glare = (
        f'{number[:-1]}<span style="position:relative">{number[-1]}<b style="position:absolute;left:-3px;top:-16px;'
        'width:62px;height:62px;border-radius:50%;background:#fff;box-shadow:0 0 16px 12px #fff"></b></span>'
    )
    return page.replace(number, glare)


def label_style(colour: str) -> str:
    return f"""
    body{{background:{colour}}}
    .page{{border:4px solid #222;padding:42px 54px}}
    td,td:first-child{{background:transparent;border-color:#333;padding:9px 14px}}
    .group{{font-size:200px;line-height:1;font-weight:bold}}
    .big{{display:flex;align-items:center;justify-content:center;gap:50px;margin:16px 0}}
    .smear{{position:relative;display:inline-block;width:170px;height:190px;vertical-align:bottom}}
    .smear i{{font-style:normal;filter:blur(17px);opacity:.6}}
    .smear b{{position:absolute;left:-14px;top:34px;width:215px;height:92px;border-radius:50%;
      background:#3b3b3b;filter:blur(13px);opacity:.78;transform:rotate(-14deg)}}
    .smear b.two{{top:92px;left:4px;width:235px;height:70px;opacity:.62;transform:rotate(-9deg)}}
    .smear b.three{{top:22px;left:40px;width:120px;height:140px;opacity:.5}}
    """


def bag_label(case: Case) -> str:
    bag = case["bag"]
    product = bag.get("product", DEFAULT_PRODUCT)
    contents, storage = PRODUCT_DETAILS[product]
    colour = LABEL_COLOURS[bag.get("label_colour_group", bag["group"])]
    extra = label_style(colour)
    pairs = [
        ("Unit number", bag["unit_number"]),
        ("Collected on", bag["collected"]),
        ("Expires on", bag["expires"]),
        *infection_rows(bag),
        ("Store at", storage),
    ]
    head = (
        f'<h1>{product.upper()}</h1><div style="text-align:center;font-size:22px">'
        f"{HOSPITAL} Blood Centre, Licence No. SAMPLE-0000<br>{contents}</div>"
    )
    mark = f'<div class="big">{group_mark(bag)}<span style="font-size:54px">Rh {escape(bag["rh"])}</span></div>'
    strip = f'<div style="text-align:center">{bar_strip(case["id"])}</div>'
    table = rows(pairs)
    if bag.get("glare_on_number"):
        table = cover_last_digit(table, bag["unit_number"])
    return wrap(f"{head}{mark}{strip}{table}", extra)


def wristband(case: Case) -> str:
    patient = {**case["patient"], **case.get("wristband", {})}
    extra = ".page{padding:40px 70px;border:10px solid #b9d7ea;border-radius:36px}.name{font-size:52px;font-weight:bold}"
    id_line = f'<div style="font-size:42px">ID: {escape(patient["id"])}</div>'
    if patient.get("blot_on_id"):
        id_line = blot_last_digit(id_line, patient["id"])
    body = (
        f'<div>{HOSPITAL}</div><div class="name">{escape(patient["name"])}</div>'
        f'{id_line}'
        f'<div style="font-size:32px">Age / Sex: {escape(patient["age_sex"])} &nbsp; {escape(patient["ward"])}</div>'
    )
    return wrap(body, extra)


def build_pages(case: Case) -> dict[str, str]:
    pages = draw_layout(case)
    if case["request"].get("replaced_by_report"):
        return {**pages, "request-form": pages["matching-report"]}
    if case.get("wristband", {}).get("replaced_by_form"):
        return {**pages, "wristband": pages["request-form"]}
    return pages


def draw_layout(case: Case) -> dict[str, str]:
    if case.get("layout", 1) != 1:
        import layout2  # imported here because the layouts use this module
        import layout3
        import layout_real

        return {2: layout2, 3: layout3}.get(case["layout"], layout_real).build_pages(case)
    return {
        "request-form": request_form(case),
        "matching-report": matching_report(case),
        "bag-label": bag_label(case),
        "wristband": wristband(case),
    }


def take_picture(page: str, size: tuple[int, int], work_folder: Path) -> Image.Image:
    """Turn one page into a clean picture with Chrome."""
    source, target = work_folder / "page.html", work_folder / "page.png"
    source.write_text(page, encoding="utf-8")
    command = [
        CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars",
        f"--user-data-dir={work_folder / 'profile'}",
        f"--window-size={size[0]},{size[1]}", f"--screenshot={target}", source.as_uri(),
    ]
    subprocess.run(command, check=True, capture_output=True, timeout=CHROME_TIMEOUT_SECONDS)
    with Image.open(target) as picture:
        return picture.convert("RGB")


def paper_size(case: Case, name: str) -> tuple[int, int]:
    is_form = name == "wristband" and case.get("wristband", {}).get("replaced_by_form")
    return PAPERS["request-form" if is_form else name]


def look_scanned(picture: Image.Image, seed: int, dim: bool = False) -> Image.Image:
    """Add a small tilt and light grain, the same way every time. A dim photo tilts more and is darker."""
    source = np.random.default_rng(seed)
    tilt = float(source.uniform(-0.9, 0.9))
    if dim:
        tilt += 3.5 if tilt > 0 else -3.5
    tilted = picture.rotate(tilt, resample=Image.Resampling.BICUBIC, expand=True, fillcolor=(214, 212, 206))
    grain = source.normal(0, 5, (tilted.height, tilted.width, 1))
    light = np.linspace(DIM_LIGHT + 0.12, DIM_LIGHT - 0.12, tilted.width)[None, :, None] if dim else 1
    return Image.fromarray(np.clip(np.asarray(tilted) * light + grain, 0, 255).astype(np.uint8))


def look_photographed(picture: Image.Image, seed: int) -> Image.Image:
    """Make a scan look like a phone photo: seen at an angle, uneven light, slightly soft, small file."""
    source = np.random.default_rng(seed + 7)
    width, height = picture.size
    lean = [float(source.uniform(0.01, 0.055)) for _ in range(4)]
    corners = (
        -width * lean[0], -height * lean[1], -width * lean[2], height * (1 + lean[3]),
        width * (1 + lean[3]), height * (1 + lean[2]), width * (1 + lean[1]), -height * lean[0],
    )
    seen = picture.transform(picture.size, Image.Transform.QUAD, corners, Image.Resampling.BICUBIC, fillcolor=(120, 98, 78))
    across = np.linspace(1.03, 0.70, width)[None, :, None]
    down = np.linspace(1.0, 0.86, height)[:, None, None]
    warm = np.array([1.0, 0.975, 0.92])
    lit = Image.fromarray(np.clip(np.asarray(seen) * across * down * warm, 0, 255).astype(np.uint8))
    small_file = BytesIO()
    lit.filter(ImageFilter.GaussianBlur(0.9)).save(small_file, "JPEG", quality=45)
    with Image.open(small_file) as photo:
        return photo.convert("RGB")


def use_picture(case: Case) -> Image.Image:
    """Page 1 is a ready picture of a handwritten form (see handwritten/README.md for which are real)."""
    with Image.open(HERE / case["request"]["picture"]) as picture:
        page = picture.convert("RGB")
    folder = OUTPUT / case["id"]
    folder.mkdir(parents=True, exist_ok=True)
    page.save(folder / "request-form.png")
    return page


def look_copied(picture: Image.Image, seed: int) -> Image.Image:
    """Make a scan look like a black and white photocopy: no colour, light greys washed out, a few specks."""
    source = np.random.default_rng(seed + 11)
    grey = np.asarray(picture.convert("L"), dtype=float)
    specks = source.random(grey.shape) < 0.0004
    copied = np.clip((grey - 60) * 1.45, 0, 255)
    return Image.fromarray(np.where(specks, 60, copied).astype(np.uint8)).convert("RGB")


def draw_paper(case: Case, name: str, page: str, seed: int) -> Image.Image:
    if name == "request-form" and "picture" in case["request"]:
        return use_picture(case)
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as work_folder:
        clean = take_picture(page, paper_size(case, name), Path(work_folder))
    scanned = look_scanned(clean, seed, dim=case.get("photo") == "dim")
    if case.get("photo") == "phone":
        scanned = look_photographed(scanned, seed)
    if case.get("photo") == "copy":
        scanned = look_copied(scanned, seed)
    folder = OUTPUT / case["id"]
    folder.mkdir(parents=True, exist_ok=True)
    scanned.save(folder / f"{name}.png")
    return scanned


def join(pictures: list[Image.Image], across: bool) -> Image.Image:
    """Put papers on one page, side by side or one above the other."""
    widths, heights = zip(*(picture.size for picture in pictures))
    gaps = PAGE_GAP * (len(pictures) - 1)
    size = (sum(widths) + gaps, max(heights)) if across else (max(widths), sum(heights) + gaps)
    page, offset = Image.new("RGB", size, "white"), 0
    for picture in pictures:
        page.paste(picture, (offset, 0) if across else (0, offset))
        offset += (picture.width if across else picture.height) + PAGE_GAP
    return page


def save_pdf(pages: list[Image.Image], target: Path) -> None:
    first, *others = pages
    first.save(target, save_all=True, append_images=others, resolution=130)
    LOG.info("drew %s", target.relative_to(HERE))


def main() -> None:
    logging.basicConfig(level=logging.INFO, format="%(message)s")
    cases = [case for name in CASE_FILES for case in json.loads((HERE / name).read_text(encoding="utf-8"))]
    wanted = set(sys.argv[1:]) or {case["id"] for case in cases}
    unknown = wanted - {case["id"] for case in cases}
    if unknown:
        raise SystemExit(f"No such case: {', '.join(sorted(unknown))}")
    with ThreadPoolExecutor(WORKERS) as pool:
        jobs = {
            case["id"]: [
                pool.submit(draw_paper, case, name, page, 100 * number + place)
                for place, (name, page) in enumerate(build_pages(case).items())
            ]
            for number, case in enumerate(cases, start=1)
            if case["id"] in wanted
        }
        for case_id, papers in jobs.items():
            drawn = [paper.result() for paper in papers]
            save_pdf(drawn, OUTPUT / case_id / f"{case_id}.pdf")
            request, report, bag, band = drawn
            chat_pages = [join([request, report], across=True), join([bag, band], across=False)]
            save_pdf(chat_pages, OUTPUT / case_id / f"{case_id}-chat.pdf")
            one_page = join(chat_pages, across=False)
            one_page.save(OUTPUT / case_id / f"{case_id}-one-page.png")


if __name__ == "__main__":
    main()
