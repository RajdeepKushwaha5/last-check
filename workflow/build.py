"""Write the Last Check workflow file for the BharatGen Playground.

Run: python build.py
"""
import json
import re
from pathlib import Path
from typing import Any

TARGET = Path(__file__).parent / "last-check.workflow.json"
RETRIES = 3
UNREADABLE = "null if any part of it is unreadable, never a guess"

CODE_DIGITS = 3
TOO_MANY = 6  # unclear facts, out of 17
MAX_DAYS_LEFT, MAX_DAYS_OLD = 60, 3650  # red cells keep for 42 days, so a date far outside this was misread
NO_NAME = ("N/A", "NA", "-", "null", "none", "unknown", "not given", "not visible")
PAPER_WORDS = ("request", "match", "label", "wrist")
CLEAR_RESULTS = (
    "Non-reactive", "Non reactive", "Nonreactive", "Negative", "Not seen", "Not detected", "Nil", "Absent",
    "Non-reactive / Not seen", "Non-reactive / Non-reactive", "Negative / Negative", "Negative / Not seen",
    "Not reactive", "NR", "N.R.", "Neg", "-ve", "Not found", "No MP seen", "MP not seen", "Non-reactive.", "Neg.", "Negative.",
    "MP Negative", "No parasite seen", "Not seen (thin smear)",
)
BAD_RESULTS = ("R", "RR", "Pos", "+ve", "Found", "MP seen")
RED_CELLS = ("red", "prbc", "rbc", "pcv", "packed")
OTHER_PRODUCTS = ("whole", "plasma", "ffp", "platelet", "sdp", "rdp", "cryo")

Field = tuple[str, str, str]
Block = dict[str, Any]


def extract(block_id: str, title: str, page: str, fields: list[Field], after: tuple[str, ...] = (), when: Block | None = None) -> Block:
    return {
        "id": block_id, "title": title, "after": ["d1", *after], "type": "extract", "doc": "d1",
        "pages": {"mode": "choose", "list": page},
        "fields": [{"key": key, "kind": kind, "hint": hint} for key, kind, hint in fields],
        "tables": [], "onError": {"mode": "continue", "retries": RETRIES}, "when": when,
    }


def is_paper(field: str, word: str) -> str:
    """True for the right paper, false for a different known paper, else not read."""
    others = ",".join(f'"{other}"' for other in PAPER_WORDS if other != word)
    return f'if(has({field},"{word}"),true,if(has({field},{others}),false,null))'


def clear_result(field: str) -> str:
    """True only for a known clear result, false for a bad one, else not read."""
    clear = ",".join(f'"{text}"' for text in CLEAR_RESULTS)
    bad = f'has({field},"/ reactive","/ positive","/ seen","/ detected")||in(mid({field},1,5),"react","posit","seen","detec")'
    bad_words = ",".join(f'"{text}"' for text in BAD_RESULTS)
    return f"if({bad}||in({field},{bad_words}),false,if(in({field},{clear}),true,null))"


# Asked for five results, Patram can fill in a test that is not on the label. So it also copies the names it sees.
# It often leaves the last name, malaria, out of that list. Then it looks at the label once more, at the last row too.
NAMES_SEEN = "first(e5.tests_named,s5.tests_named)"
TEST_NAMES = {
    "hiv": ("hiv", "h.i.v"), "hbsag": ("hbs", "hbv", "hepatitis b", "hep b"), "hcv": ("hcv", "hepatitis c", "hep c"),
    "syphilis": ("syph", "vdrl", "rpr", "tpha"),
    "malaria": ("malaria", "mp", "m.p", "m p"),
}


def test_is_clear(test: str) -> str:
    """False for a bad result. True for a clear one, but only when the test's name is printed on the label."""
    seen = has_word(NAMES_SEEN, TEST_NAMES[test])
    named = f"any({seen},{has_word('s5.tests_named', TEST_NAMES[test])},{has_word('s5.last_test', TEST_NAMES[test])})" if test == "malaria" else seen
    return f"if(first({named},false),{clear_result(f'e3.{test}')},if(first(not({clear_result(f'e3.{test}')}),false),false,null))"


def has_word(field: str, words: tuple[str, ...]) -> str:
    return f"has({field},{','.join(f'{chr(34)}{word}{chr(34)}' for word in words)})"


def red_cells(field: str) -> str:
    """Hospitals write PRBC, Packed Cells, PCV or Red Cell Conc. A name we do not know goes to a person."""
    return f"if({has_word(field, OTHER_PRODUCTS)},false,if({has_word(field, RED_CELLS)},true,null))"


def rh_positive(field: str) -> str:
    """True for Positive, Pos or +ve, false for Negative, Neg or -ve, else not read."""
    return f'if({has_word(field, ("neg", "-ve"))}||mid({field},1,1)=="-",false,if({has_word(field, ("pos", "+"))},true,null))'


def rh(field: str, group: str) -> str:
    """The Rh type from the Rh field, the group field ("O Positive") or the whole group copied as printed.
    Patram can drop the plus sign and say "ve", which means nothing alone. Two answers that differ are unclear."""
    full = f"{group}_full"
    alone, whole = rh_positive(f"{field}"), rh_positive(full)
    agree = f"first({alone}=={whole},true)&&first({abo(group)}=={abo(full)},true)"
    return f"if({agree},first({alone},{whole},{rh_positive(group)}),null)"


def abo(field: str) -> str:
    """The ABO letters, also when the field holds the Rh too. Other words are not a group."""
    def rest_is_rh(start: int) -> str:
        return f'has(mid({field},{start},3),"pos","neg","+","-","rh","(")'

    letters = f'in({field},"O","A","B","AB")'
    two = f'if(mid({field},1,2)=="AB"&&{rest_is_rh(3)},"AB",null)'
    one = f'if(in(mid({field},1,1),"O","A","B")&&{rest_is_rh(2)},mid({field},1,1),null)'
    return f"if({letters},{field},first({two},{one}))"


def compatible(field: str) -> str:
    """Many forms have a Yes / No column, so "Compatible: No" must never pass."""
    no = f'has({field},"incompat","not compat")||in({field},"no","compatible no","compatible: no","compatible - no")'
    good = ("compatible", "compatible.", "yes", "compatible yes", "compatible: yes", "compatible - yes", "compatible (ahg)",
            "compatible (gel card)", "compatible by ahg")
    yes = f"in({field},{','.join(f'{chr(34)}{word}{chr(34)}' for word in good)})"
    return f"if({no},false,if({yes},true,null))"


PAPER = ("what this page is, one of: request form (also called requisition), cross-match report (also called compatibility "
         "report), bag label, wristband, other")
NAME = f"the patient's name without Mr. or Mrs.; {UNREADABLE}"
HOSPITAL_ID = (
    "the patient's own number at this hospital, whatever it is called (UHID, CR No., MRD No., IP No., Hospital No., Reg. No., "
    "ID). If two are printed, take the UHID or CR No. Not the hospital's own registration or licence number, lab number or "
    f"bag number. Every letter, slash, dash and digit as printed; {UNREADABLE}"
)
GROUP = "the ABO letters only: O, A, B or AB"
RH = ("the Rh type: Positive (also printed Pos, + or +ve) or Negative (also Neg, - or -ve). It is often printed right after the "
      "ABO letters, as in B Pos")
FULL_GROUP = ("copied exactly as printed or written, letters and Rh together, with any + or - sign, such as B Pos, A +ve, O Negative "
              "or AB -ve; null if it is empty or unreadable")
INFECTION = ("the result printed for this test. One result printed after a list of tests counts for every test in that list; "
             "null if this test is not named on the label")

REQUEST = extract("e1", "Read the request form", "1", [
    ("paper", "str", PAPER), ("name", "str", NAME), ("hospital_id", "code", HOSPITAL_ID),
    ("other_id", "code", "a second number for the same patient, if this form prints two (such as an IP No. beside a UHID or a medical ID): the one "
                         "not given above. Not a phone, licence, lab or bag number; null if there is only one"),
    ("patient_group", "str", GROUP), ("patient_rh", "str", RH),
    ("patient_group_full", "str", f"the whole blood group, {FULL_GROUP}"),
    ("component", "str", "the blood component that is ticked, circled, filled in or given a number of units"), ("date_needed", "date", "the date the blood is needed or required; if none is printed, the date on the form"),
    ("age", "str", "the patient's age in years, number only; null if not printed"), ("sex", "str", "M or F; null if not printed"),
    ("colour_ink", "bool", "true if any writing, stamp, logo or line on this page is blue, red, green or another colour, "
                           "false if everything is black, white or grey"),
])
REPORT = extract("e2", "Read the cross-match report", "2", [
    ("paper", "str", PAPER), ("name", "str", NAME), ("hospital_id", "code", HOSPITAL_ID),
    ("patient_group", "str", f"patient blood group, {GROUP}"), ("patient_rh", "str", f"of the patient, {RH}"),
    ("patient_group_full", "str", f"the patient's whole blood group, {FULL_GROUP}"),
    ("component", "str", "the blood component"),
    ("unit_number", "code", f"number of the blood unit or donor bag, not the segment, issue or lab number; every character as printed; {UNREADABLE}"),
    ("unit_group", "str", f"unit blood group, {GROUP}"), ("unit_rh", "str", f"of the unit, {RH}"),
    ("unit_group_full", "str", f"the whole blood group of the unit or bag, {FULL_GROUP}"),
    ("result", "str", "the cross-match result for this bag, one word: Compatible or Incompatible. If there is a Compatible "
                      "column with Yes and No, a mark under No means Incompatible"),
])
BAG = extract("e3", "Read the bag label", "3", [
    ("paper", "str", PAPER), ("product", "str", "the product name in bold at the top"),
    ("unit_number", "code", f"number of the blood unit or bag, not the segment, donor or licence number; every character as printed; {UNREADABLE}"),
    ("unit_group", "str", f"the large letters, {GROUP}; null if any mark hides part of them"),
    ("unit_rh", "str", RH), ("expires", "date", "Expires on"),
    ("hiv", "str", INFECTION), ("hbsag", "str", f"hepatitis B; {INFECTION}"),
    ("hcv", "str", f"hepatitis C; {INFECTION}"), ("syphilis", "str", f"also called VDRL, RPR or TPHA; {INFECTION}"),
    ("malaria", "str", f"also called MP or malarial parasite; {INFECTION}"),
])
WRISTBAND = extract("e4", "Read the wristband", "4", [
    ("paper", "str", "one of: wristband, request form, cross-match report, bag label, other. A wristband is a narrow "
                     "strip with the patient's name, hospital number, age and ward"),
    ("name", "str", NAME),
    ("hospital_id", "code", HOSPITAL_ID),
    ("band_number", "code", "the number printed on the band after words such as ID, ID No., UHID, Reg. No., CR No., MRD No. or "
                            f"IP No.: every letter, slash, dash and digit as printed; {UNREADABLE}"),
    ("age", "str", "the patient's age in years, number only; null if not printed"), ("sex", "str", "M or F; null if not printed"),
])
SECOND_LOOK = extract("e5", "Second look at the bag label", "3", [
    ("label_colour", "str", "the background colour of the whole label, one word: blue, yellow, pink, white, grey or other"),
    ("group_smudged", "bool", "true if a smudge, smear, stain, glare or tear touches the large blood group "
                              "letters or the space right beside them, otherwise false"),
    ("black_and_white", "bool", "true if this picture is a black and white photocopy or a grey scan with no colour anywhere, "
                                "false if any part of the picture has colour"),
    ("tests_named", "str", "only the names of the infection tests printed on this label, copied in the order they are printed, separated by "
                           "commas, without results. Never add a test that is not printed; null if there are none"),
])



def when_any(*doubts: str) -> Block:
    """Run a step only when the first check has one of these doubts."""
    items = [{"block": "c0", "field": doubt, "op": "equals", "value": "yes"} for doubt in doubts]
    return {"block": "", "mode": "any", "items": items}


SLOWLY = ("Copy it one character at a time from left to right and count repeated zeros carefully. Every letter, slash, dash and "
          f"digit as printed; {UNREADABLE}")
AGAIN_ID = ("hospital_id", "code", f"only the patient's own hospital number (UHID, CR No., MRD No., IP No., Hospital No., Reg. No. or ID). {SLOWLY}")
AGAIN_NAME = ("name", "str", f"only the patient's name, without Mr. or Mrs. Read the handwriting one letter at a time; {UNREADABLE}")
AGAIN_UNIT = ("unit_number", "code", f"only the number of the blood unit or bag. {SLOWLY}")
AGAIN_PATIENT = ("patient_group_full", "str", f"the patient's whole blood group, {FULL_GROUP}. Look closely at the sign after the letters")
AGAIN_BAG = ("unit_group_full", "str", f"the whole blood group of the unit or bag, {FULL_GROUP}. Look closely at the sign after the letters")
AGAIN_TICK = ("ticked", "str", "the page may be tilted, so follow the printed lines of the table: the component name in the same row as the tick, "
              "cross or number of units. If the form has no table, the component that is ticked, circled or written")
AGAIN_NOT_TICKED = ("not_ticked", "str", "the names of all other components listed on the form, whose box is empty, separated by commas; "
                    "null if there are none")
AGAIN_TESTS = ("tests_named", "str", "the test names printed in the small table or line of infection tests on this label, in a row or a column, "
               "copied as printed and separated by commas. Never add a test that is not printed; null if there are none")
AGAIN_LAST = ("last_test", "str", "only the name in the very last row of the infection test table on this label, or in the last column if the names "
              "are side by side, copied as printed")
LOOK_AGAIN = [
    extract("s1", "Look again: request form", "1", [AGAIN_NAME, AGAIN_ID, AGAIN_PATIENT, AGAIN_TICK, AGAIN_NOT_TICKED], ("c0",),
            when_any("id_again", "rh_again", "name_again", "tick_again")),
    extract("s2", "Look again: cross-match report", "2", [AGAIN_ID, AGAIN_UNIT, AGAIN_PATIENT, AGAIN_BAG], ("c0",),
            when_any("id_again", "bag_again", "rh_again", "report_id_again")),
    extract("s3", "Look again: bag label", "3", [AGAIN_UNIT], ("c0",), when_any("bag_again")),
    extract("s4", "Look again: wristband", "4", [AGAIN_ID], ("c0",), when_any("id_again")),
    extract("s5", "Look again: infection tests", "3", [AGAIN_TESTS, AGAIN_LAST], ("c0",), when_any("tests_again")),
]

COLOUR_GROUP = (
    'if(has(e5.label_colour,"blue"),"O",if(has(e5.label_colour,"yellow"),"A",'
    'if(has(e5.label_colour,"pink"),"B",if(has(e5.label_colour,"white"),"AB",null))))'
)

# A grey copy has lost the label colour, so the letters are compared instead. Smudged letters still need a person.
# A white label in a picture with no colour may be a faded copy or a wrong label, so a person must look unless it says AB.
# Patram calls every white label "black and white". Blue or red ink on the request form shows that the pack is not a copy.
NO_COLOUR = 'first(e5.black_and_white,false)&&has(e5.label_colour,"grey","gray","black")'
MAYBE_FADED = 'first(e5.black_and_white,false)&&has(e5.label_colour,"white")&&not(first(e1.colour_ink,false))'


def same_code(first: str, second: str) -> str:
    """The Playground ignores slashes and dashes in codes. A code with a digit or its letters missing is unclear, not different.
    "N/A" on both papers is not a match, so a code needs at least three digits."""
    is_code = f"len(digits({first}))>={CODE_DIGITS}&&len(digits({second}))>={CODE_DIGITS}"
    same_length = f"len(digits({first}))==len(digits({second}))"
    part_of = f"has({first},{second})||has({second},{first})"
    return f"if({is_code}&&{same_length},if({first}=={second},true,if({part_of},null,false)),null)"


def middle_differs(first: str, second: str) -> str:
    """True when two numbers start and end the same but one has a digit or two more in the middle, such as a long row of
    zeros. A hidden or missing last digit is not this case, so it always goes to a person."""
    def ends(code: str) -> str:
        return f"mid({code},len({code})-{CODE_DIGITS - 1},{CODE_DIGITS})"

    lengths = f"len(digits({first}))-len(digits({second}))"
    return (f"len(digits({first}))>={CODE_DIGITS}&&len(digits({second}))>={CODE_DIGITS}&&not({lengths}==0)&&{lengths}<=2&&{lengths}>=0-2"
            f"&&mid({first},1,{CODE_DIGITS})==mid({second},1,{CODE_DIGITS})&&{ends(first)}=={ends(second)}")


def only_zeros_differ(first: str, second: str) -> str:
    """Patram miscounts long rows of zeros, also on a second look. DSH.0000008804 and DSH.00000008804 are the same number, 8804,
    behind the same letters. One zero more or less, and only when both have at least four zeros in a row."""
    lengths = f"len(digits({first}))-len(digits({second}))"
    return (f'has({first},"0000")&&has({second},"0000")&&mid({first},1,{CODE_DIGITS})==mid({second},1,{CODE_DIGITS})'
            f"&&{lengths}<=1&&{lengths}>=0-1&&digits({first})-digits({second})==0")


def zero_read_as_letter(first: str, second: str) -> str:
    """MRO00005633 on the handwritten form and MR00005633 in print: the same letters and the same number, 5633."""
    lengths = f"len({first})-len({second})"
    return (f'has({first},"O0")&&has({second},"000")&&mid({first},1,2)==mid({second},1,2)&&len(digits({second}))>={CODE_DIGITS}'
            f"&&{lengths}<=1&&{lengths}>=0-1&&digits({first})-digits({second})==0")


def same_patient(first: str, second: str, again: tuple[str, str]) -> str:
    """Patient numbers on two papers. A miscounted zero, or a handwritten zero read as the letter O, is forgiven only when the
    report and the wristband agree exactly."""
    forgiven = f"(first({only_zeros_differ(first, second)},false)||first({zero_read_as_letter(first, second)},false))&&first({same_code('e2.hospital_id', BAND_ID)},false)"
    return f"if({forgiven},true,{same_code_twice(first, second, again)})"


def same_code_twice(first: str, second: str, again: tuple[str, str]) -> str:
    """The second look counts only for a doubt in the middle of a number. It can clear that doubt, never a STOP: the new
    readings must agree with each other and with one of the first readings."""
    cleared = f"if({same_code(*again)}&&any({again[0]}=={first},{again[1]}=={second}),true,null)"
    return f"if(first({middle_differs(first, second)},false),{cleared},{same_code(first, second)})"


def letters_without_sign(rh_field: str, group: str) -> str:
    """The ABO letters were read but the Rh was not. An empty group is not this case."""
    known = rh(rh_field, group)
    return f"{abo(group)}=={abo(group)}&&not(first({known}=={known},false))"


def rh_twice(rh_field: str, group: str, again: str) -> str:
    """The Rh, or the second look at it when only the letters were read. The letters must agree too."""
    second = f"if({abo(group)}=={abo(again)},{rh_positive(again)},null)"
    return f"first({rh(rh_field, group)},{second})"


def papers_here() -> str:
    """Every kind once, in order: true. All four in another order: a person must look. A kind missing: false."""
    fields = [f"e{number}.paper" for number in range(1, 5)]
    in_order = "&&".join(is_paper(field, word) for field, word in zip(fields, PAPER_WORDS))
    all_kinds = "&&".join("any(" + ",".join(f'has({field},"{word}")' for field in fields) + ")" for word in PAPER_WORDS)
    return f"if({in_order},true,if({all_kinds},null,false))"


# Some forms print two numbers for one patient. The one that is also on the report is the one to compare.
FORM_ID = "if(first(e1.other_id==e2.hospital_id,false),e1.other_id,e1.hospital_id)"

# The wristband number is asked for twice. Two answers that differ are unclear.
BAND_ID = "first(e4.hospital_id,e4.band_number)"
BAND_AGREES = "if(any(e4.hospital_id==e4.band_number)||howmany(e4.hospital_id==e4.hospital_id,e4.band_number==e4.band_number)<2,true,null)"

PATIENT_RH_FORM = rh_twice("e1.patient_rh", "e1.patient_group", "s1.patient_group_full")
PATIENT_RH_REPORT = rh_twice("e2.patient_rh", "e2.patient_group", "s2.patient_group_full")
BAG_RH_REPORT = rh_twice("e2.unit_rh", "e2.unit_group", "s2.unit_group_full")
BAG_RH_LABEL = rh_positive("first(e3.unit_rh,e3.unit_group)")  # the label prints the Rh apart from the letters

A_REAL_NAME = "not(in(e2.name," + ",".join(f'"{word}"' for word in NO_NAME) + "))"
ALL_NAMES = "(e1.name==e2.name&&e1.name==e4.name)"
# Only the form is handwritten. When the report and wristband agree on the name and the number, the form's name is read again.
FORM_NAME_DOUBT = (f"e2.name==e4.name&&not(e1.name==e2.name)&&{A_REAL_NAME}&&first({same_code(FORM_ID, 'e2.hospital_id')},false)"
                   f"&&first({same_code('e2.hospital_id', BAND_ID)},false)")
NAME_AGAIN = f"first({FORM_NAME_DOUBT}&&s1.name==e2.name,false)"

# On a tilted form the tick can be read one row off. The report and the bag say red cells, so the tick is looked at again. It
# counts only when the second look names red cells alone and puts the first answer among the empty rows.
TICK_DOUBT = f"{has_word('e1.component', OTHER_PRODUCTS)}&&{red_cells('e2.component')}&&{red_cells('e3.product')}"
TICK_CLEARED = (f"first({TICK_DOUBT}&&{red_cells('s1.ticked')}&&has(s1.not_ticked,e1.component)"
                f"&&not({has_word('s1.not_ticked', RED_CELLS)}),false)")

# Patram can give the hospital's licence number as the patient's number. An answer with almost no digits that also starts
# differently is not a patient number, so the report is read again. It counts only when it is exactly the form's and the wristband's.
NOT_A_NUMBER = (f"len(digits(e2.hospital_id))<{CODE_DIGITS}&&not(mid(e2.hospital_id,1,2)==mid({BAND_ID},1,2))"
                f"&&{same_code(FORM_ID, BAND_ID)}")
REPORT_ID_CLEARED = f"first({NOT_A_NUMBER}&&{same_code('s2.hospital_id', FORM_ID)}&&{same_code('s2.hospital_id', BAND_ID)},false)"

DAYS_LEFT = "days(e1.date_needed,e3.expires)"

# Each fact is true (pass), false (stop) or null (a person must look). Its line in the check stores it under the same name.
FACTS = {
    "papers": papers_here(),
    "same_id_report": f"if({REPORT_ID_CLEARED},true,{same_patient(FORM_ID, 'e2.hospital_id', ('s1.hospital_id', 's2.hospital_id'))})",
    "same_id_band": f"if({BAND_AGREES},{same_patient(FORM_ID, BAND_ID, ('s1.hospital_id', 's4.hospital_id'))},null)",
    "same_name": f"if(({ALL_NAMES}||{NAME_AGAIN})&&{A_REAL_NAME},true,null)",
    # Age and sex are not on every wristband. They count only when both papers show them.
    "same_person": "if(first(digits(e1.age)==digits(e4.age),true)&&first(e1.sex==e4.sex,true),true,null)",
    "same_bag": same_code_twice("e2.unit_number", "e3.unit_number", ("s2.unit_number", "s3.unit_number")),
    "patient_group": f"{abo('e1.patient_group')}=={abo('e2.patient_group')}&&"
                     f"{PATIENT_RH_FORM}=={PATIENT_RH_REPORT}",
    "bag_letters": f"{abo('e2.unit_group')}=={abo('e3.unit_group')}",
    "bag_rh": f"{BAG_RH_REPORT}=={BAG_RH_LABEL}",
    "colour": f"if({NO_COLOUR},{abo('e3.unit_group')}=={abo('e2.unit_group')},"
              f"if({COLOUR_GROUP}=={abo('e3.unit_group')}&&{COLOUR_GROUP}=={abo('e2.unit_group')},true,if({MAYBE_FADED},null,false)))",
    "clean_letters": "if(e5.group_smudged==e5.group_smudged,if(e5.group_smudged,null,true),null)",
    "allowed": f'({abo("e3.unit_group")}=="O"||{abo("e3.unit_group")}=={abo("e2.patient_group")}||{abo("e2.patient_group")}=="AB")'
               f"&&(not({BAG_RH_LABEL})||{PATIENT_RH_REPORT})",
    "cross_match": compatible("e2.result"),
    "in_date": f"if({DAYS_LEFT}>{MAX_DAYS_LEFT}||{DAYS_LEFT}<0-{MAX_DAYS_OLD},null,{DAYS_LEFT}>=0)",
    "infection_tests": "&&".join(test_is_clear(test) for test in TEST_NAMES),
    "product": "&&".join(red_cells(field) for field in ("e2.component", "e3.product"))
               + f"&&({red_cells('e1.component')}||{TICK_CLEARED})",
}


def rule(rule_id: str, label: str, **parts: str) -> dict[str, str]:
    blank = {"field": "", "op": "present", "value": "", "value2": "", "other": "", "severity": "fail"}
    return {"id": rule_id, "label": label, **blank, **parts}


def fact_rule(rule_id: str, label: str, fact: str) -> dict[str, str]:
    return rule(rule_id, label, calc=FACTS[fact], op="equals", value="true", key=fact)


# What the nurse should do about each fact: first when it is false, then when it is unclear.
NEXT_STEPS = {
    "papers": ("A paper is missing. Find the request form, cross-match report, bag label and wristband.",
               "Put the pages in this order: request form, cross-match report, bag label, wristband."),
    "same_id_band": ("The wristband is for another patient number. Check who the patient is.", "Read the patient number on the wristband and the form."),
    "same_id_report": ("The report is for another patient number. Call the blood bank.", "Read the patient number on the form and the report."),
    "same_name": ("", "Compare the patient's name on the form, report and wristband."),
    "same_person": ("", "Compare the age and sex on the form and the wristband."),
    "same_bag": ("This is not the bag on the report. Send it back to the blood bank.", "Read the bag number on the label and the report."),
    "patient_group": ("The patient's group differs between papers. Test it again.", "Read the patient's blood group on the form and the report."),
    "bag_letters": ("The bag's group differs from the report. Call the blood bank.", "Read the bag's blood group on the label and the report."),
    "bag_rh": ("The bag's Rh differs from the report. Call the blood bank.", "Read the Rh (+ or -) on the label and the report."),
    "colour": ("The label colour is for another blood group. Call the blood bank.", "Look at the real bag: the label colour could not be used."),
    "clean_letters": ("", "Something covers the blood group on the label. Look at the real bag."),
    "allowed": ("The patient cannot receive this group. Call the blood bank.", "Read the blood groups again."),
    "cross_match": ("The cross-match is not compatible. Do not use this bag.", "Read the cross-match result on the report."),
    "in_date": ("The bag is out of date. Send it back.", "Read the expiry date and the date needed."),
    "infection_tests": ("An infection test is not clear. Send the bag back.", "Read the infection tests on the label. HIV, HBsAg, HCV, syphilis and malaria must all be there."),
    "product": ("This is not a red cell bag, or not a red cell request. Call the blood bank.", "Read the product name on each paper."),
}


def next_step() -> str:
    """The first problem in plain words, or the first unclear thing, or nothing to fix."""
    line = '"Papers agree. Do the usual bedside check."'
    for fact, (_, unclear) in reversed(NEXT_STEPS.items()):
        line = f'if(howmany(c1.{fact},not(c1.{fact}))<1,"{unclear}",{line})'
    for fact, (wrong, _) in reversed(NEXT_STEPS.items()):
        line = f'if(howmany(not(c1.{fact}))>0,"{wrong}",{line})' if wrong else line
    return f'if(c1.unsure>={TOO_MANY},"Most of this could not be read. Take clear photos and put them in this order: request form, cross-match report, bag label, wristband.",{line})'


def id_doubt(other: str) -> str:
    """The form's number differs in the middle from another paper, and not only by a miscounted zero."""
    return (f"first({middle_differs(FORM_ID, other)},false)&&not(first({only_zeros_differ(FORM_ID, other)},false))"
            f"&&not(first({zero_read_as_letter(FORM_ID, other)},false))")


def doubts() -> Block:
    """Decides, with no model call, whether Patram should look at some details a second time."""
    tests = {
        "id_again": ("Look at the patient numbers again?", f"any({id_doubt('e2.hospital_id')},{id_doubt(BAND_ID)})"),
        "bag_again": ("Look at the bag numbers again?", middle_differs("e2.unit_number", "e3.unit_number")),
        "rh_again": ("Look at the blood groups again?", "any(" + ",".join((
            letters_without_sign("e1.patient_rh", "e1.patient_group"), letters_without_sign("e2.patient_rh", "e2.patient_group"),
            letters_without_sign("e2.unit_rh", "e2.unit_group"))) + ")"),
    }
    tests["name_again"] = ("Look at the handwritten name again?", FORM_NAME_DOUBT)
    tests["tick_again"] = ("Look at the ticked component again?", TICK_DOUBT)
    tests["report_id_again"] = ("Look at the patient number on the report again?", NOT_A_NUMBER)
    tests["tests_again"] = ("Look at the infection tests again?", f"not(first({has_word('e5.tests_named', TEST_NAMES['malaria'])},false))")
    rules = [rule(key, label, calc=f'if(first({test},false),"yes","no")', key=key) for key, (label, test) in tests.items()]
    return {"id": "c0", "title": "Is a second look needed?", "after": ["e1", "e2", "e3", "e4", "e5"], "type": "check", "rules": rules, "when": None}


def total_rules() -> list[dict[str, str]]:
    facts = [f"c1.{fact}" for fact in FACTS]
    stops = f"howmany({','.join(f'not({fact})' for fact in facts)})"
    unsure = f"{len(facts)}-howmany({','.join(facts)})-c1.stops"
    verdict = 'if(c1.stops>0,"STOP",if(c1.unsure>0,"CANNOT READ","PAPERS MATCH"))'
    return [
        rule("stops", "Problems found", calc=stops, op="at_most", value="0", key="stops"),
        rule("unsure", "Things a person must read", calc=unsure, op="at_most", value="0", severity="flag", key="unsure"),
        rule("verdict", "Last Check says", calc=verdict, key="verdict"),
        rule("next", "What to do next", calc=next_step(), key="next"),
    ]


def checks() -> Block:
    rules = [
        fact_rule("1", "All four papers are here, in order", "papers"),
        fact_rule("2a", "Request and report: same hospital ID", "same_id_report"),
        fact_rule("2b", "Request and wristband: same hospital ID", "same_id_band"),
        rule("2c", "Request and report: name", field="e1.name", op="same_as", other="e2.name", severity="flag"),
        rule("2d", "Request and wristband: name", field="e1.name", op="same_as", other="e4.name", severity="flag"),
        fact_rule("2f", "The name is the same on the form, report and wristband", "same_name"),
        fact_rule("2e", "Request and wristband: age and sex, when both show them", "same_person"),
        fact_rule("3a", "Same bag number on the report and the bag", "same_bag"),
        rule("3b", "Report and bag: unit number", field="e2.unit_number", op="same_as", other="e3.unit_number",
             severity="flag"),
        fact_rule("4a", "Patient's group is the same on the request and report", "patient_group"),
        fact_rule("4b", "Report and bag: blood group", "bag_letters"),
        fact_rule("4c", "Report and bag: Rh", "bag_rh"),
        rule("5a", "Group shown by the label colour", calc=f'if({NO_COLOUR},"No colour in this copy, letters used",{COLOUR_GROUP})', severity="flag"),
        fact_rule("5b", "Label colour fits the group on the bag and the report", "colour"),
        fact_rule("5c", "Blood group letters are not smudged", "clean_letters"),
        fact_rule("6", "This group is allowed for the patient", "allowed"),
        fact_rule("7", "Cross-match is compatible", "cross_match"),
        fact_rule("8", "Bag is in date on the day needed", "in_date"),
        fact_rule("9", "All five infection tests are printed and clear", "infection_tests"),
        fact_rule("10", "Red cells on every paper", "product"),
    ]
    return {
        "id": "c1", "title": "Compare the papers", "after": ["e1", "e2", "e3", "e4", "e5", "c0", "s1", "s2", "s3", "s4", "s5"],
        "type": "check", "rules": rules + total_rules(), "when": None,
    }


def workflow() -> dict[str, Any]:
    pack = {
        "id": "d1", "title": "Transfusion papers", "after": [], "type": "document",
        "expected": "one file: request form, cross-match report, bag label, wristband, in that order",
        "verify": False, "onMismatch": "stop", "sample": None, "fileName": None, "batch": True,
        "onError": {"mode": "stop", "retries": RETRIES},
    }
    review = {
        "id": "r1", "title": "Nurse and doctor decide", "after": ["c1"], "type": "review", "when": None,
        "editable": True, "ports": False,
        "instruction": "This compares papers only. It does not show that the blood is safe. Look at every failed or "
                       "unclear line beside the paper, do the usual bedside check, then approve or reject.",
    }
    return {
        "id": "lastcheck1", "name": "Last Check", "version": 2, "real": [],
        "blocks": [pack, REQUEST, REPORT, BAG, WRISTBAND, SECOND_LOOK, doubts(), *LOOK_AGAIN, checks(), review],
    }


def unknown_details(flow: dict[str, Any]) -> set[str]:
    """Details a formula or condition uses that no earlier step reads. The Playground refuses to run such a workflow."""
    known, unknown = set(), set()
    for block in flow["blocks"]:
        for part in block.get("rules", []):
            used = re.findall(r"\b[a-z]\d\.[a-z_]+", " ".join((part["calc"] if "calc" in part else "", part["field"], part["other"])))
            unknown |= set(used) - known
            known |= {f"{block['id']}.{part['key']}"} if "key" in part else set()
        for item in (block.get("when") or {}).get("items", []):
            unknown |= {f"{item['block']}.{item['field']}"} - known
        known |= {f"{block['id']}.{field['key']}" for field in block.get("fields", [])}
    return unknown


if __name__ == "__main__":
    if missing := unknown_details(workflow()):
        raise SystemExit(f"No step reads: {', '.join(sorted(missing))}")
    TARGET.write_text(json.dumps(workflow(), indent=2) + "\n", encoding="utf-8")
