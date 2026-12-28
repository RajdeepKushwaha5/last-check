"""A third hospital: Hindi and English headings, a registration number, dates with slashes. Used by "layout": 3."""
from html import escape
from typing import Any

import render

Case = dict[str, Any]
HOSPITAL = "Demo Medical College Hospital"
STYLE = """
.page{padding:44px 50px;font-family:'Nirmala UI',Arial,sans-serif;font-size:25px}
.head{border:3px solid #333;padding:14px;text-align:center}.head b{display:block;font-size:34px}
.line{display:flex;gap:18px;padding:12px 4px;border-bottom:1.5px solid #888}.line span{flex:0 0 47%;color:#333}
.line em{font-style:normal;font-weight:600}
"""


def slashed(date: str) -> str:
    return date.replace("-", "/")


def head(hindi: str, english: str) -> str:
    return f'<div class="head"><b>{HOSPITAL}</b>{hindi} / {english}</div><div style="height:22px"></div>'


def lines(pairs: list[tuple[str, str]], css: str = "") -> str:
    return "".join(
        f'<div class="line"><span>{escape(name)}</span><em class="{css}">{escape(value)}</em></div>' for name, value in pairs
    )


def request_form(case: Case) -> str:
    patient, request = case["patient"], case["request"]
    return render.wrap(head("रक्त माँग पत्र", "Blood requisition") + lines([
        ("पंजीकरण सं. / Hospital Reg. No.", patient["id"]),
        ("रोगी का नाम / Patient name", request.get("name", patient["name"])),
        ("आयु, लिंग / Age, Sex", patient["age_sex"]), ("वार्ड / Ward", patient["ward"]),
        ("रक्त समूह / Blood group", f"{request.get('group', patient['group'])} {request.get('rh', patient['rh'])}"),
        ("आवश्यक घटक / Component", request["component"]), ("मात्रा / Units", request["units"]),
        ("कारण / Reason", request["reason"]), ("आवश्यक तिथि / Date needed", slashed(request["date"])),
        ("चिकित्सक / Doctor", "Dr. N. Mishra"),
    ], "pen"), STYLE)


def matching_report(case: Case) -> str:
    patient, report = case["patient"], case["report"]
    return render.wrap(head("क्रॉस-मैच रिपोर्ट", "Cross-match report") + lines([
        ("रोगी का नाम / Patient name", patient["name"]),
        ("पंजीकरण सं. / Hospital Reg. No.", report.get("patient_id", patient["id"])),
        ("रोगी का रक्त समूह / Patient's group", f"{patient['group']} {patient['rh']}"),
        ("घटक / Component", case["request"]["component"]),
        ("बैग सं. / Bag No.", report["unit_number"]),
        ("बैग का रक्त समूह / Bag's group", f"{report['unit_group']} {report['unit_rh']}"),
        ("जाँच तिथि / Tested on", slashed(report["tested_on"])),
        ("परिणाम / Result", report["result"]), ("तकनीशियन / Technician", "S. Verma"),
    ]), STYLE)


def bag_label(case: Case) -> str:
    bag = case["bag"]
    product = bag.get("product", render.DEFAULT_PRODUCT)
    contents, storage = render.PRODUCT_DETAILS[product]
    colour = render.LABEL_COLOURS[bag.get("label_colour_group", bag["group"])]
    number = lines([("बैग सं. / Bag No.", bag["unit_number"])])
    if bag.get("glare_on_number"):
        number = render.cover_last_digit(number, bag["unit_number"])
    tests = lines([(name, result) for name, result in render.infection_results(bag)])
    body = (
        f'<div style="display:flex;justify-content:space-between;align-items:center">{render.group_mark(bag)}'
        f'<div style="text-align:right;font-size:44px;font-weight:bold">Rh {escape(bag["rh"])}'
        f'<div style="font-size:30px">{product}</div><div style="font-size:21px;font-weight:normal">{contents}, {storage}</div></div></div>'
        + number + lines([("संग्रह तिथि / Collected", slashed(bag["collected"])), ("समाप्ति तिथि / Expiry", slashed(bag["expires"]))])
        + tests + f'<div style="margin-top:14px">{render.bar_strip(case["id"])}</div>'
        f'<div style="font-size:20px">{HOSPITAL} Blood Centre, Licence No. SAMPLE-0002</div>'
    )
    return render.wrap(body, render.label_style(colour) + STYLE + ".page{padding:30px 46px}.line{padding:7px 4px;border-color:#333}")


def wristband(case: Case) -> str:
    band = {**case["patient"], **case.get("wristband", {})}
    number = f'<div style="font-size:38px">Reg. No.: <b>{escape(band["id"])}</b></div>'
    if band.get("blot_on_id"):
        number = render.blot_last_digit(number, band["id"])
    body = (
        f'<div style="font-size:50px;font-weight:bold">{escape(band["name"])}</div>{number}'
        f'<div style="font-size:30px;margin-top:8px">{escape(band["age_sex"])}, {escape(band["ward"])}</div>'
        f'<div style="font-size:24px">{HOSPITAL}</div>'
    )
    return render.wrap(body, STYLE + ".page{padding:40px 70px 40px 130px;border-left:70px solid #e0a34a}")


def build_pages(case: Case) -> dict[str, str]:
    return {
        "request-form": request_form(case), "matching-report": matching_report(case),
        "bag-label": bag_label(case), "wristband": wristband(case),
    }
