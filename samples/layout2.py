"""A second hospital's papers: other words, order, date style and look. Used by cases with "layout": 2."""
from datetime import datetime
from html import escape
from typing import Any

import render

Case = dict[str, Any]
HOSPITAL = "Sample City Hospital"
TEST_LABELS = {
    "HIV": "HIV 1 and 2", "HBsAg": "HBsAg", "HCV": "Anti-HCV", "Syphilis": "Syphilis (VDRL)", "Malaria": "Malaria (MP)",
}
STYLE = """
.page{padding:48px 56px;font-family:Georgia,'Times New Roman',serif}
.top{display:flex;justify-content:space-between;align-items:end;border-bottom:6px double #444;padding-bottom:14px}
.top b{font-size:36px}.top span{font-size:26px;letter-spacing:.04em}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:30px 40px;margin-top:34px}
.grid p{border-bottom:1.5px dotted #555;padding-bottom:8px;font-size:30px;min-height:84px}
.grid small{display:block;font:20px Arial,sans-serif;color:#555}
"""


def short_date(text: str) -> str:
    return datetime.strptime(text, "%d-%m-%Y").strftime("%d-%b-%Y")


def fields(pairs: list[tuple[str, str]], css: str = "") -> str:
    cells = "".join(f'<p><small>{escape(name)}</small><span class="{css}">{escape(value)}</span></p>' for name, value in pairs)
    return f'<div class="grid">{cells}</div>'


def heading(title: str) -> str:
    return f'<div class="top"><b>{HOSPITAL}</b><span>{title}</span></div>'


def request_form(case: Case) -> str:
    patient, request = case["patient"], case["request"]
    group = f"{request.get('group', patient['group'])} {request.get('rh', patient['rh'])}"
    body = fields([
        ("UHID", patient["id"]), ("Name of patient", request.get("name", patient["name"])),
        ("Age / Sex", patient["age_sex"]), ("Ward / Bed", patient["ward"]),
        ("ABO and Rh group", group), ("Indication", request["reason"]),
        ("Product required", request["component"]), ("No. of units", request["units"]),
        ("Required on", short_date(request["date"])), ("Requested by", "Dr. A. Fernandes"),
    ], "pen")
    return render.wrap(heading("REQUEST FOR BLOOD") + body, STYLE)


def matching_report(case: Case) -> str:
    patient, report = case["patient"], case["report"]
    body = fields([
        ("Unit no.", report["unit_number"]), ("Unit ABO / Rh", f"{report['unit_group']} {report['unit_rh']}"),
        ("Product", case["request"]["component"]), ("Method", "Tube, AHG phase"),
        ("Name of patient", patient["name"]), ("UHID", report.get("patient_id", patient["id"])),
        ("Patient ABO / Rh", f"{patient['group']} {patient['rh']}"), ("Date of test", short_date(report["tested_on"])),
    ])
    result = f'<p style="margin-top:44px;font-size:30px">Result of cross-match: <b>{escape(report["result"].capitalize())}</b></p>'
    return render.wrap(f'{heading("COMPATIBILITY / CROSS-MATCH REPORT")}{body}{result}<p style="margin-top:60px">Technologist: R. Bose</p>', STYLE)


def infection_results(bag: dict[str, Any]) -> list[tuple[str, str]]:
    missing, reactive = bag.get("missing_tests", []), bag.get("reactive_tests", [])
    return [
        (label, "Reactive" if test in reactive else "Negative" if test == "Malaria" else "Non-reactive")
        for test, label in TEST_LABELS.items() if test not in missing
    ]


def bag_label(case: Case) -> str:
    bag = case["bag"]
    product = bag.get("product", render.DEFAULT_PRODUCT)
    contents, storage = render.PRODUCT_DETAILS[product]
    colour = render.LABEL_COLOURS[bag.get("label_colour_group", bag["group"])]
    tests = " &nbsp;|&nbsp; ".join(f"{escape(name)}: {escape(result)}" for name, result in infection_results(bag))
    number = bag["unit_number"]
    top = (
        f'<div style="font-size:26px">Unit no.<br><b style="font-size:40px">{number}</b></div>'
        f'<div style="margin:14px 0">{render.bar_strip(case["id"])}</div>'
        f'<div style="font-size:27px">Collected: {short_date(bag["collected"])}<br><b>Use before: {short_date(bag["expires"])}</b></div>'
    )
    if bag.get("glare_on_number"):
        top = render.cover_last_digit(top, number)
    group = (
        f'<div style="display:flex;justify-content:flex-end;align-items:center;gap:40px;margin-top:30px">{render.group_mark(bag)}'
        f'<span style="font-size:46px">Rh (D)<br>{escape(bag["rh"])}</span></div>'
    )
    foot = f'<div style="font-size:25px;line-height:1.7;margin-top:26px;border-top:2px solid #333;padding-top:16px">{tests}</div>'
    title = f'<div style="font-size:23px;margin-top:16px">{HOSPITAL} Blood Bank, Licence No. SAMPLE-0001. {contents}. Store at {storage}</div>'
    return render.wrap(f"{top}{group}<h1 style='text-align:left'>{product}</h1>{title}{foot}", render.label_style(colour))


def wristband(case: Case) -> str:
    band = {**case["patient"], **case.get("wristband", {})}
    number = f'<div style="font-size:44px;font-weight:bold">UHID: {escape(band["id"])}</div>'
    if band.get("blot_on_id"):
        number = render.blot_last_digit(number, band["id"])
    body = (
        f'{number}<div style="font-size:42px;margin:8px 0">{escape(band["name"])}</div>'
        f'<div style="font-size:28px">{escape(band["age_sex"])} &nbsp;|&nbsp; {escape(band["ward"])} &nbsp;|&nbsp; {HOSPITAL}</div>'
    )
    return render.wrap(body, ".page{padding:52px 70px;border-top:26px solid #7fb89a;border-bottom:26px solid #7fb89a}")


def build_pages(case: Case) -> dict[str, str]:
    return {
        "request-form": request_form(case), "matching-report": matching_report(case),
        "bag-label": bag_label(case), "wristband": wristband(case),
    }
