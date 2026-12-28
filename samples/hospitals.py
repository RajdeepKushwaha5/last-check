"""Sixteen made-up hospitals. Their words and page designs come from real blank Indian forms (see FORMS.md).

"layout" 11 to 16 are for practice. 21 to 30 are kept for the final test.
"""
from typing import NamedTuple


class Hospital(NamedTuple):
    name: str
    id_words: tuple[str, str, str]  # what the form, the report and the wristband call the patient's number
    id_shape: str
    unit_words: tuple[str, str]  # what the report and the bag label call the bag number
    unit_shape: str
    component: str  # red cells as the form, report and label name them
    report_component: str
    label_product: str
    form: str = "table"  # table, dotted or boxes
    choice: str = "text"  # how the component is chosen: text, tick or units
    report: str = "list"  # list or grid
    result: str = "word"  # word, yesno or stamp
    group: str = "{g} {rh}"  # how group and Rh are printed together, or "split" for two boxes
    rh: tuple[str, str] = ("Positive", "Negative")
    tests: str = "rows"  # rows, line or columns
    clear: tuple[str, str] = ("Non-reactive", "Not seen")  # four infection tests, then malaria
    bad: str = "Reactive"
    date: str = "%d-%m-%Y"
    date_words: str = "Date required"
    title: str = "BLOOD REQUISITION FORM"
    report_title: str = "CROSS MATCH REPORT"
    local: tuple[str, str, str] = ("", "", "")  # form title, patient name, blood group in the local language
    second_number: str = ""  # another patient number printed beside the first
    capitals: bool = False
    pen: str = ""
    band: str = "wide"  # wide, sticker or plain


PRACTICE = {
    11: Hospital("Sample Institute of Medical Sciences", ("Hospital No.", "Hospital No.", "Hosp. No."), "7{:05}",
                 ("Unit No.", "Unit No."), "26-{:06}", "Red Cell conc.", "Red Cell conc.", "Red Cell Concentrate", form="boxes", choice="units",
                 report="grid", group="{g} {rh}", rh=("Pos", "Neg"), tests="columns", clear=("NR", "Not seen"), bad="R",
                 date="%d/%m/%Y", date_words="Preferred transfusion date", title="FORM FOR BLOOD COMPONENTS AT BLOOD BANK",
                 report_title="STATEMENT OF COMPATIBILITY", local=("இரத்த கோரிக்கை படிவம்", "நோயாளியின் பெயர்", "இரத்த வகை")),
    12: Hospital("Example Blood Storage Centre, City Institute", ("CR No.", "CR No.", "CR No."), "2026{:08}",
                 ("Blood Unit No", "Blood Unit No."), "BSC/26/{:05}", "PRBC", "PRBC", "Packed Red Blood Cells", form="dotted", choice="tick",
                 report="grid", result="yesno", group="split", tests="line", clear=("Non Reactive", "Negative"), date_words="Date",
                 title="Requisition Form: Whole Blood / Packed Red Blood Cell / Component", report_title="CROSS MATCH RECORD",
                 local=("रक्त माँग पत्र", "रोगी का नाम", "रक्त समूह"), pen="Segoe Print", band="plain"),
    13: Hospital("Demo Charitable Blood Centre", ("Registration No./ID No.", "Patient ID", "ID No."), "RG-{:06}",
                 ("Donor Unit ID", "Unit ID"), "DCB26{:06}", "PRBC", "Packed Cells", "PACKED RED CELLS", form="dotted", choice="units",
                 result="word", group="{g} {rh}", rh=("+ve", "-ve"), clear=("Negative", "Negative"), bad="Positive",
                 date="%d.%m.%Y", date_words="Required on", capitals=True, band="sticker"),
    14: Hospital("Sample Red Shield Blood Bank", ("Patient's Regd. / Admn. No.", "Admn. No.", "Admn. No."), "A/{:05}/26",
                 ("Donor's Bag No.", "Bag No."), "{:06}", "Packed Cells", "Packed Cells", "Packed Red Cells", form="dotted", choice="tick",
                 report="grid", result="yesno", group="split", rh=("+ve", "-ve"), tests="line", clear=("Non-reactive", "Not found"),
                 date="%d/%m/%y", date_words="Units required on", capitals=True, second_number="Issue No.", pen="Ink Free"),
    15: Hospital("Example Government Medical College", ("MRD No.", "MRD No.", "MRD No."), "MRD{:07}",
                 ("Bag Number", "Bag Number"), "GMC-{:06}/26", "Packed Red Cells", "Packed Red Cells", "Packed Red Blood Cells I.P.",
                 report="list", result="stamp", group="{g} Rh(D) {rh}", clear=("Negative", "Not seen"), bad="Positive", date="%d-%b-%Y",
                 date_words="Date and time needed", title="BLOOD AND COMPONENT REQUEST",
                 local=("రక్త అభ్యర్థన పత్రం", "రోగి పేరు", "రక్త గ్రూపు"), second_number="Lab No.", band="sticker"),
    16: Hospital("Demo Super Speciality Hospital", ("UHID", "UHID", "UHID"), "DSH.{:010}", ("Unit No. (ISBT)", "Unit No."),
                 "D0427 26 {:06}", "PRBC (Packed Red Blood Cells)", "PRBC", "RED BLOOD CELLS, LEUCOREDUCED", form="boxes", group="{g} {rh}",
                 rh=("POSITIVE", "NEGATIVE"), tests="columns", clear=("Non-Reactive", "Negative"), date="%d %b %Y", capitals=True,
                 second_number="IP No.", band="sticker"),
}
FINAL = {
    21: Hospital("Example Civil Hospital", ("Indoor No.", "Indoor No.", "Indoor No."), "26/{:06}", ("Blood Bag No.", "Bag No."), "CH{:06}",
                 "Packed Cell", "Packed Cell", "Packed Red Cells", form="dotted", choice="tick", result="word", group="{g} {rh}",
                 rh=("Positive", "Negative"), tests="line", clear=("Non-reactive", "Not seen"), date="%d/%m/%Y", date_words="Date of requirement",
                 local=("રક્ત માંગણી પત્રક", "દર્દીનું નામ", "બ્લડ ગ્રુપ"), pen="Segoe Print"),
    22: Hospital("Sample Mission Hospital", ("Hosp. No.", "Hospital Number", "Hosp. No."), "{:06}D", ("Pack No.", "Pack No."), "V26 {:06}",
                 "Red Blood Cells", "Red Blood Cells", "RED BLOOD CELLS IN SAGM", form="boxes", choice="units", report="grid",
                 group="{g} {rh}", rh=("Pos", "Neg"), tests="columns", clear=("Neg", "Neg"), bad="Pos", date="%d-%m-%y",
                 date_words="Required for", report_title="COMPATIBILITY REPORT", local=("രക്ത അപേക്ഷാ ഫോം", "രോഗിയുടെ പേര്", "രക്തഗ്രൂപ്പ്"),
                 band="plain"),
    23: Hospital("Demo Railway Hospital", ("IP No.", "I.P. No.", "IP No."), "IP{:06}", ("Unit Number", "Unit Number"), "RH/{:05}/2026",
                 "PCV", "PCV", "Packed Red Blood Cells", result="yesno", report="grid", group="{g} {rh}", rh=("+ve", "-ve"),
                 clear=("NR", "Negative"), bad="R", date="%d.%m.%Y", date_words="Required date", title="INDENT FOR BLOOD",
                 report_title="GROUPING AND CROSS MATCHING REPORT", second_number="Railway Med. ID", pen="Ink Free"),
    24: Hospital("Example Women and Child Hospital", ("Patient ID", "Patient ID", "Patient ID"), "WCH-26-{:05}", ("Donor Unit No.", "Donor Unit No."),
                 "WB{:06}", "Packed RBC", "Packed RBC", "Packed Red Blood Cells", form="dotted", choice="units", group="split",
                 tests="rows", clear=("Non reactive", "Not detected"), date="%d-%b-%Y", date_words="To be given on",
                 local=("রক্তের চাহিদাপত্র", "রোগীর নাম", "রক্তের গ্রুপ"), second_number="Bed No.", band="sticker"),
    25: Hospital("Sample Cancer Institute", ("Case No.", "Case No.", "Case No."), "CA/{:06}", ("Component Unit No", "Unit No."), "26C{:06}",
                 "Packed Red Blood Cells (PRBC)", "PRBC", "PRBC, LEUCODEPLETED", form="boxes", choice="tick", report="grid", result="yesno",
                 group="{g} Rh {rh}", tests="columns", clear=("Non-Reactive", "Not Seen"), date="%d/%m/%Y", date_words="Date of transfusion",
                 report_title="COMPATIBILITY TEST REPORT", capitals=True, band="wide"),
    26: Hospital("Demo District Headquarters Hospital", ("Regn. No.", "Regn. No.", "Regn. No."), "{:05}/2026", ("Bag Sl. No.", "Sl. No."),
                 "DHH{:06}", "Packed Red Cells", "Packed Red Cells", "PACKED RED CELLS", form="dotted", group="{g} {rh}", rh=("+ve", "-ve"),
                 tests="line", clear=("Negative", "Negative"), bad="Positive", date="%d-%m-%Y", date_words="Date", title="REQUISITION FOR BLOOD",
                 local=("ರಕ್ತ ಕೋರಿಕೆ ನಮೂನೆ", "ರೋಗಿಯ ಹೆಸರು", "ರಕ್ತದ ಗುಂಪು"), pen="Segoe Print", band="plain"),
    27: Hospital("Example Trust Hospital", ("MR No.", "MR No.", "MR No."), "MR{:08}", ("Blood Unit ID", "Unit ID"), "ETH-26-{:06}",
                 "PRBC", "Packed Red Blood Cells", "Packed Red Blood Cells", choice="tick", result="stamp", group="{g} {rh}",
                 rh=("POSITIVE", "NEGATIVE"), clear=("NON REACTIVE", "NEGATIVE"), bad="REACTIVE", date="%d %b %Y", date_words="Needed on",
                 title="BLOOD COMPONENT ORDER", report_title="CROSSMATCH CERTIFICATE", second_number="Visit No.", capitals=True, band="sticker"),
    28: Hospital("Sample Municipal Hospital", ("OPD/IPD No.", "IPD No.", "IPD No."), "IPD-{:06}", ("Bottle/Bag No.", "Bag No."), "M{:06}",
                 "Packed Cells", "Packed Cells", "Packed Cells", form="dotted", choice="tick", report="grid", result="word", group="split",
                 tests="columns", clear=("-ve", "-ve"), bad="+ve", rh=("+ve", "-ve"), date="%d/%m/%y", date_words="Blood required on",
                 local=("रक्त मागणी पत्र", "रुग्णाचे नाव", "रक्तगट"), pen="Ink Free"),
    29: Hospital("Demo Garrison Hospital", ("A&D No.", "A&D No.", "A&D No."), "AD{:07}", ("Unit Serial No.", "Serial No."), "S-{:07}",
                 "Red Cell Concentrate", "Red Cell Concentrate", "RED CELL CONCENTRATE", form="table", report="list", result="yesno",
                 group="{g} Rh(D) {rh}", tests="rows", clear=("Non-reactive", "No MP seen"), date="%d %b %Y", date_words="Required by",
                 title="DEMAND FOR BLOOD", report_title="CROSS MATCHING REPORT", second_number="Service No.", capitals=True, band="plain"),
    30: Hospital("Example Corporate Hospital", ("UHID No.", "UHID No.", "UHID"), "EC01.{:07}", ("DIN", "Unit No. (DIN)"), "C1026 26 {:06}",
                 "Packed Red Blood Cells", "Packed Red Blood Cells", "PACKED RED BLOOD CELLS", form="boxes", choice="units", report="grid",
                 result="stamp", group="{g} {rh}", tests="line", clear=("Non-Reactive", "Not Detected"), date="%d-%b-%Y",
                 date_words="Transfusion date", report_title="COMPATIBILITY REPORT", local=("ਖੂਨ ਮੰਗ ਫਾਰਮ", "ਮਰੀਜ਼ ਦਾ ਨਾਮ", "ਬਲੱਡ ਗਰੁੱਪ"),
                 second_number="IP No.", band="sticker"),
}
HOSPITALS = {**PRACTICE, **FINAL}
