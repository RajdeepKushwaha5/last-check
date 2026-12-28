"""Draw the papers of the hospitals in hospitals.py. Used by "layout" 11 and above."""
from datetime import datetime
from html import escape
from typing import Any

import render
from hospitals import HOSPITALS, Hospital

Case = dict[str, Any]
Pairs = list[tuple[str, str]]
TICK = "&#10003;"
COMPONENTS = ("Whole Blood", "FFP", "Platelet conc.", "Cryo ppt.")
STYLE = """
.page{padding:40px 48px;font-family:'Nirmala UI',Arial,sans-serif;font-size:24px}
.top{text-align:center;margin-bottom:18px}.top b{display:block;font-size:33px}.top i{font-style:normal;font-size:25px;text-decoration:underline}
.top small{display:block;font-size:18px}.fill{font-weight:600}
.dots{display:flex;flex-wrap:wrap;gap:22px 26px}.dots div{flex:1 1 44%;border-bottom:2.5px dotted #555;padding-bottom:4px}
.dots .long{flex-basis:96%}.dots .fill{margin-left:12px}
table.g{margin:16px 0;width:100%}table.g td,table.g th{border:1.5px solid #444;padding:11px 9px;font-size:21px;text-align:center;background:none;width:auto;font-weight:normal;color:#111}
table.g th{font-size:19px;font-weight:bold}
.boxes{display:grid;grid-template-columns:1fr 1fr;border:2.5px solid #333}.boxes div{border:1px solid #777;padding:13px}
.boxes span{display:block;font-size:18px;color:#444}.note{font-size:18px;margin-top:20px;border:1.5px solid #666;padding:10px}
.ring{border:3px solid #26356b;border-radius:50%;padding:4px 12px}
"""


def shown(date: str, hospital: Hospital) -> str:
    return datetime.strptime(date, "%d-%m-%Y").strftime(hospital.date)


def rh_text(rh: str, hospital: Hospital) -> str:
    return hospital.rh[0 if rh == "Positive" else 1]


def group_pairs(label: str, group: str | None, rh: str | None, hospital: Hospital) -> Pairs:
    if group is None or rh is None:
        return [(label, "")]
    if hospital.group == "split":
        return [(f"{label} (ABO)", group), ("Rh (D)", rh_text(rh, hospital))]
    return [(label, hospital.group.format(g=group, rh=rh_text(rh, hospital)))]


def person(name: str, hospital: Hospital) -> str:
    return name.upper() if hospital.capitals else name


def both(english: str, local: str) -> str:
    return f"{local} / {english}" if local else english


def other_number(case: Case, hospital: Hospital) -> Pairs:
    """A second number near the patient's own number, as on many real forms."""
    if not hospital.second_number:
        return []
    return [(hospital.second_number, str(sum(ord(letter) * place for place, letter in enumerate(case["id"] + "x", start=3)) % 900 + 100))]


def fields(pairs: Pairs, hospital: Hospital, css: str = "fill") -> str:
    """The same details as a table, dotted lines or boxes."""
    if hospital.form == "dotted":
        return '<div class="dots">' + "".join(
            f'<div>{escape(name)} : <span class="{css}">{escape(value)}</span></div>' for name, value in pairs) + "</div>"
    if hospital.form == "boxes":
        return '<div class="boxes">' + "".join(
            f'<div><span>{escape(name)}</span><b class="{css}">{escape(value) or "&nbsp;"}</b></div>' for name, value in pairs) + "</div>"
    return render.rows(pairs, css)


def grid(heads: list[str], rows: list[list[str]], css: str = "") -> str:
    top = "".join(f"<th>{head}</th>" for head in heads)
    body = "".join("<tr>" + "".join(f'<td class="{css}">{cell or "&nbsp;"}</td>' for cell in row) + "</tr>" for row in rows)
    return f'<table class="g"><tr>{top}</tr>{body}</table>'


def top(title: str, hospital: Hospital, local: str = "") -> str:
    return f'<div class="top"><b>{hospital.name}</b><small>Licence No. SAMPLE-26 &nbsp; Phone: 000-0000000</small><i>{both(title, local)}</i></div>'


def chosen_component(case: Case, hospital: Hospital) -> str:
    wanted = case["request"]["component"]
    names = [COMPONENTS[0], hospital.component, *COMPONENTS[1:]]
    if hospital.choice == "tick":
        return grid(["Component required", "Tick"], [[name, TICK if name == wanted else ""] for name in names], "fill")
    if hospital.choice == "units":
        return grid(names, [[case["request"]["units"] if name == wanted else "" for name in names]], "fill")
    return ""


def request_form(case: Case, hospital: Hospital) -> str:
    patient, request = case["patient"], case["request"]
    blank = request.get("group_blank")
    group = None if blank else request.get("group", patient["group"])
    pairs = [
        (both("Patient's Name", hospital.local[1]), person(request.get("name", patient["name"]), hospital)),
        (hospital.id_words[0], patient["id"]), *other_number(case, hospital), ("Age / Sex", patient["age_sex"]), ("Ward", patient["ward"]),
        *group_pairs(both("Blood Group (if known)" if blank else "Blood Group", hospital.local[2]), group, request.get("rh", patient["rh"]), hospital),
        ("Diagnosis", request["reason"]),
        *([("Component required", request["component"]), ("No. of units", request["units"])] if hospital.choice == "text" else []),
        (hospital.date_words, shown(request["date"], hospital)),
    ]
    end = '<div class="note">Send 3 ml blood in a plain vial and 2 ml in an EDTA vial. A form that is not complete will not be accepted.</div>'
    sign = '<p class="fill">Dr. K. Menon <small>(Name and signature of Medical Officer)</small></p>'
    return render.wrap(top(hospital.title, hospital, hospital.local[0]) + fields(pairs, hospital, "fill pen") + chosen_component(case, hospital) + sign + end, page_style(hospital))


def page_style(hospital: Hospital) -> str:
    return STYLE + (f".pen{{font-family:'{hospital.pen}','Segoe Print',cursive;color:#1f2f7a}}" if hospital.pen else "")


def result_cells(result: str, hospital: Hospital) -> tuple[list[str], list[str]]:
    good = result == "COMPATIBLE"
    if hospital.result == "yesno":
        return ["Compatible: Yes", "Compatible: No"], [TICK if good else "", "" if good else TICK]
    return ["Result"], ["Compatible" if good else "Incompatible"]


def matching_report(case: Case, hospital: Hospital) -> str:
    patient, report = case["patient"], case["report"]
    result_heads, result_values = result_cells(report["result"], hospital)
    people = [
        ("Name of the Patient", person(patient["name"], hospital)), (hospital.id_words[1], report.get("patient_id", patient["id"])),
        ("Ward", patient["ward"]), *group_pairs("Patient's Blood Group", patient["group"], patient["rh"], hospital),
    ]
    unit_group = " ".join(value for _, value in group_pairs("", report["unit_group"], report["unit_rh"], hospital))
    stamp = f'<div style="text-align:center"><span class="stamp">{escape(report["result"])}</span></div>' if hospital.result == "stamp" else ""
    if hospital.report == "grid":
        heads = ["Sl.", hospital.unit_words[0], "Component", "Blood Group", "Saline", "AHG"] + ([] if stamp else result_heads)
        row = ["1", report["unit_number"], hospital.report_component, unit_group, "Done", "Done"] + ([] if stamp else result_values)
        middle = grid(heads, [row, [""] * len(heads), [""] * len(heads)])
    else:
        details = [(hospital.unit_words[0], report["unit_number"]), ("Component", hospital.report_component), ("Donor Blood Group", unit_group),
                   ("Method", "Saline and AHG")]
        words = [] if stamp or hospital.result == "yesno" else [("Cross match result", result_values[0])]
        middle = '<div style="height:16px"></div>' + fields(details + words, hospital)
        middle += grid(result_heads, [result_values]) if hospital.result == "yesno" else ""
    end = f'<p>Tested on: {shown(report["tested_on"], hospital)} &nbsp;&nbsp; Signature of Technologist: R. Pillai</p>'
    return render.wrap(top(hospital.report_title, hospital) + fields(people, hospital) + middle + stamp + end, page_style(hospital))


def test_results(bag: dict[str, Any], hospital: Hospital) -> str:
    missing, reactive = bag.get("missing_tests", []), bag.get("reactive_tests", [])
    names = {"HIV": "HIV I &amp; II", "HBsAg": "HBsAg", "HCV": "HCV", "Syphilis": "VDRL", "Malaria": "M.P."}
    results = [
        (label, hospital.bad if test in reactive else hospital.clear[test == "Malaria"]) for test, label in names.items() if test not in missing
    ]
    if hospital.tests == "columns":
        return grid([label for label, _ in results], [[result for _, result in results]])
    if hospital.tests == "line" and not reactive:
        first = ", ".join(label for label, _ in results[:-1])
        return f'<p style="font-size:23px">Tested: {first}: <b>{hospital.clear[0]}</b>. {results[-1][0]}: <b>{hospital.clear[1]}</b>.</p>'
    return grid(["Test", "Result"], [[label, result] for label, result in results])


def bag_label(case: Case, hospital: Hospital) -> str:
    bag = case["bag"]
    contents, storage = render.PRODUCT_DETAILS[bag.get("product", render.DEFAULT_PRODUCT)]
    number = f'<div style="font-size:31px;margin:8px 0">{hospital.unit_words[1]}: <b>{escape(bag["unit_number"])}</b></div>'
    if bag.get("glare_on_number"):
        number = render.cover_last_digit(number, bag["unit_number"])
    body = (
        f'<div class="top"><b>{escape(bag.get("product", hospital.label_product))}</b><small>{hospital.name}, Blood Centre. Lic. No. SAMPLE-26</small></div>'
        f'<div class="big">{render.group_mark(bag)}<span style="font-size:46px">Rh (D) {rh_text(bag["rh"], hospital)}</span></div>{number}'
        f'<div style="text-align:center">{render.bar_strip(case["id"])}</div>'
        f'<p>Date of collection: {shown(bag["collected"], hospital)} &nbsp;&nbsp; <b>Date of expiry: {shown(bag["expires"], hospital)}</b></p>'
        f"{test_results(bag, hospital)}<p>{contents}. Store at {storage}. Segment No. 48{case['id'][-3:]}</p>"
    )
    colour = render.LABEL_COLOURS[bag.get("label_colour_group", bag["group"])]
    return render.wrap(body, render.label_style(colour) + STYLE + ".page{padding:28px 46px}.group{font-size:180px}")


def wristband(case: Case, hospital: Hospital) -> str:
    band = {**case["patient"], **case.get("wristband", {})}
    number = f'{hospital.id_words[2]}: <b>{escape(band["id"])}</b>'
    number = f'<div style="font-size:36px">{render.blot_last_digit(number, band["id"]) if band.get("blot_on_id") else number}</div>'
    name = f'<div style="font-size:42px;font-weight:bold">{escape(person(band["name"], hospital))}</div>'
    rest = f'<div style="font-size:28px">Age/Sex: {escape(band["age_sex"])} &nbsp; {escape(band["ward"])}</div>'
    place = f'<div style="font-size:22px">{hospital.name}</div>'
    if hospital.band == "sticker":
        return render.wrap(f'{render.bar_strip(case["id"])}{number}{name}{rest}{place}', STYLE + ".page{padding:24px 60px;border:6px double #444}")
    if hospital.band == "plain":
        return render.wrap(place + name + number + rest, STYLE + ".page{padding:36px 90px;border-top:18px solid #7a9;border-bottom:18px solid #7a9}")
    return render.wrap(name + number + rest + place, STYLE + ".page{padding:40px 70px 40px 120px;border-left:60px solid #6a93c9}")


def build_pages(case: Case) -> dict[str, str]:
    hospital = HOSPITALS[case["layout"]]
    return {
        "request-form": request_form(case, hospital), "matching-report": matching_report(case, hospital),
        "bag-label": bag_label(case, hospital), "wristband": wristband(case, hospital),
    }
