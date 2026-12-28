// Runs the workflow's rules with the Playground's own rule code, using made-up readings.
// No credits are used. Usage: node test-rules.mjs <downloaded Playground script>
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const bundle = readFileSync(process.argv[2], "utf8");
const flow = JSON.parse(readFileSync(new URL("./last-check.workflow.json", import.meta.url), "utf8"));
const rules = flow.blocks.find((block) => block.id === "c1").rules;

const rulesStart = bundle.indexOf("function yk(e,t,a)");
const start = bundle.lastIndexOf("qu=", bundle.lastIndexOf("function dk(e)", rulesStart));
const end = bundle.indexOf("function ", bundle.indexOf("function bk(e,t,a", rulesStart) + 20);
assert.ok(rulesStart > 0 && start > 0 && end > rulesStart, "rule code not found");
const box = vm.createContext({});
vm.runInContext(`const ${bundle.slice(start, end)};globalThis.runRule=yk;globalThis.calc=b0;`, box, { timeout: 5000 });

const clean = {
  e1: { paper: "request form", name: "Farhan Qureshi", hospital_id: "EDH-260931", patient_group: "B", patient_rh: "Positive", component: "Packed Red Blood Cells", date_needed: "26-12-2026" },
  e2: { paper: "cross-match report", name: "Farhan Qureshi", hospital_id: "EDH-260931", patient_group: "B", patient_rh: "Positive", component: "Packed Red Blood Cells", unit_number: "EDH26048317", unit_group: "B", unit_rh: "Positive", result: "COMPATIBLE" },
  e3: { paper: "bag label", product: "PACKED RED BLOOD CELLS", unit_number: "EDH26048317", unit_group: "B", unit_rh: "Positive", expires: "23-01-2027", hiv: "Non-reactive", hbsag: "Non-reactive", hcv: "Non-reactive", syphilis: "Non-reactive", malaria: "Not seen" },
  e4: { paper: "wristband", name: "Farhan Qureshi", hospital_id: "EDH-260931", band_number: null },
  e5: { label_colour: "pink", group_smudged: false, black_and_white: false, tests_named: "HIV I & II, HBsAg, HCV, VDRL, M.P." },
  s1: {}, s2: {}, s3: {}, s4: {}, s5: {},
};
const change = (edits) => Object.fromEntries(Object.entries(clean).map(([id, block]) => [id, { ...block, ...edits[id] }]));
const patientA = { e1: { patient_group: "A" }, e2: { patient_group: "A", unit_group: "A" }, e3: { unit_group: "A" }, e5: { label_colour: "yellow" } };

function judge(readings) {
  let found = {};
  const lines = rules.map((rule) => {
    const values = { ...readings, c1: found };
    const [status, text] = box.runRule(rule, values, false);
    if (rule.key) found = { ...found, [rule.key]: box.calc(rule.calc, values, false) };
    return { id: rule.id, status, text };
  });
  return { verdict: found.verdict, next: found.next, lines };
}

const cases = [
  ["clean pack", {}, "PAPERS MATCH"],
  ["O bag for an A patient", { ...patientA, e2: { patient_group: "A", unit_group: "O" }, e3: { unit_group: "O" }, e5: { label_colour: "blue" } }, "PAPERS MATCH"],
  ["B bag for an AB patient", { e1: { patient_group: "AB" }, e2: { patient_group: "AB" } }, "PAPERS MATCH"],
  ["Rh-negative bag, positive patient", { e2: { unit_rh: "Negative" }, e3: { unit_rh: "Negative" } }, "PAPERS MATCH"],
  ["expires the same day", { e3: { expires: "26-12-2026" } }, "PAPERS MATCH"],
  ["dates written year first", { e1: { date_needed: "2026-12-26" }, e3: { expires: "2027-01-23" } }, "PAPERS MATCH"],
  ["one digit wrong", { e3: { unit_number: "EDH26048311" } }, "STOP"],
  ["two digits swapped", { e3: { unit_number: "EDH26048371" } }, "STOP"],
  ["wristband ID one character short", { e4: { hospital_id: "EDH-26093" } }, "CANNOT READ"],
  ["report ID read without its slash", { e1: { hospital_id: "GMC/26/005817" }, e2: { hospital_id: "GMC26/005817" }, e4: { hospital_id: "GMC/26/005817" } }, "PAPERS MATCH"],
  ["wrong report ID, read without its slash", { e1: { hospital_id: "GMC/26/005817" }, e2: { hospital_id: "GMC26/005871" }, e4: { hospital_id: "GMC/26/005817" } }, "STOP"],
  ["wristband ID without its slash and one digit short", { e1: { hospital_id: "GMC/26/005817" }, e2: { hospital_id: "GMC/26/005817" }, e4: { hospital_id: "GMC26/00581" } }, "CANNOT READ"],
  ["report ID cut off", { e2: { hospital_id: "EDH" } }, "CANNOT READ"],
  ["wristband ID not read", { e4: { hospital_id: null } }, "CANNOT READ"],
  ["report ID cut off, wrong wristband", { e2: { hospital_id: "EDH" }, e4: { hospital_id: "EDH-260913" } }, "STOP"],
  ["different hospital ID on the report", { e2: { hospital_id: "EDH-260913" } }, "STOP"],
  ["different hospital ID", { e4: { hospital_id: "EDH-260913" } }, "STOP"],
  ["smudge read as A, white label", { ...patientA, e5: { label_colour: "white", group_smudged: true } }, "STOP"],
  ["smudge left empty, white label", { ...patientA, e3: { unit_group: null }, e5: { label_colour: "white", group_smudged: true } }, "STOP"],
  ["smudge, colour agrees", { e5: { group_smudged: true } }, "CANNOT READ"],
  ["A bag for an O patient", { ...patientA, e1: { patient_group: "O" }, e2: { patient_group: "O", unit_group: "A" } }, "STOP"],
  ["Rh-positive bag, negative patient", { e1: { patient_rh: "Negative" }, e2: { patient_rh: "Negative" } }, "STOP"],
  ["expired yesterday", { e3: { expires: "25-12-2026" } }, "STOP"],
  ["incompatible", { e2: { result: "INCOMPATIBLE" } }, "STOP"],
  ["reactive test", { e3: { hcv: "Reactive" } }, "STOP"],
  ["hepatitis C line missing", { e3: { hcv: null } }, "CANNOT READ"],
  ["shared line, both clear", { e3: { syphilis: "Non-reactive / Not seen", malaria: "Non-reactive / Not seen" } }, "PAPERS MATCH"],
  ["shared line, syphilis reactive", { e3: { syphilis: "Reactive / Not seen", malaria: "Reactive / Not seen" } }, "STOP"],
  ["shared line, malaria seen", { e3: { syphilis: "Non-reactive / Seen", malaria: "Non-reactive / Seen" } }, "STOP"],
  ["test result positive", { e3: { hiv: "Positive" } }, "STOP"],
  ["test not done", { e3: { hiv: "Not tested" } }, "CANNOT READ"],
  ["wristband not recognised", { e4: { paper: "other" } }, "CANNOT READ"],
  ["bag number read one digit short", { e3: { unit_number: "EDH2604831" } }, "CANNOT READ"],
  ["bag number wrong, no dashes", { e2: { unit_number: "EDH26048317" }, e3: { unit_number: "EDH26048311" } }, "STOP"],
  ["bag number unreadable", { e3: { unit_number: null } }, "CANNOT READ"],
  ["short name, same ID", { e2: { name: "F. Qureshi" } }, "CANNOT READ"],
  ["wrong paper for the wristband", { e4: { paper: "request form" } }, "STOP"],
  ["wristband missing", { e4: { paper: null, name: null, hospital_id: null } }, "CANNOT READ"],
  ["plasma bag", { e3: { product: "FRESH FROZEN PLASMA" } }, "STOP"],
  ["letters A, pink label", { ...patientA, e5: { label_colour: "pink" } }, "STOP"],
  ["colour not known", { e5: { label_colour: "other" } }, "CANNOT READ"],
  ["form says PRBC", { e1: { component: "PRBC" } }, "PAPERS MATCH"],
  ["form says Packed Cells", { e1: { component: "Packed Cells" } }, "PAPERS MATCH"],
  ["form says PCV", { e1: { component: "PCV" } }, "PAPERS MATCH"],
  ["form says RBC", { e1: { component: "RBC" } }, "PAPERS MATCH"],
  ["form says Red Cell Conc.", { e1: { component: "Red Cell Conc." } }, "PAPERS MATCH"],
  ["form says Whole Blood", { e1: { component: "Whole Blood" } }, "STOP"],
  ["form says FFP", { e1: { component: "FFP" } }, "STOP"],
  ["form says Platelet conc.", { e1: { component: "Platelet conc." } }, "STOP"],
  ["form says SDP", { e1: { component: "SDP" } }, "STOP"],
  ["form says Cryo-reduced plasma", { e1: { component: "Cryo-reduced plasma" } }, "STOP"],
  ["form names an unknown product", { e1: { component: "Component" } }, "CANNOT READ"],
  ["HIV printed as NR", { e3: { hiv: "NR" } }, "PAPERS MATCH"],
  ["HIV printed as N.R.", { e3: { hiv: "N.R." } }, "PAPERS MATCH"],
  ["HIV printed as Neg", { e3: { hiv: "Neg" } }, "PAPERS MATCH"],
  ["HIV printed as -ve", { e3: { hiv: "-ve" } }, "PAPERS MATCH"],
  ["HIV printed as Not Reactive", { e3: { hiv: "Not Reactive" } }, "PAPERS MATCH"],
  ["HIV printed as +ve", { e3: { hiv: "+ve" } }, "STOP"],
  ["HIV printed as R", { e3: { hiv: "R" } }, "STOP"],
  ["HIV printed as RR", { e3: { hiv: "RR" } }, "STOP"],
  ["HIV printed as Pos", { e3: { hiv: "Pos" } }, "STOP"],
  ["malaria printed as Not Found", { e3: { malaria: "Not Found" } }, "PAPERS MATCH"],
  ["malaria printed as No MP seen", { e3: { malaria: "No MP seen" } }, "PAPERS MATCH"],
  ["malaria printed as MP not seen", { e3: { malaria: "MP not seen" } }, "PAPERS MATCH"],
  ["malaria printed as Found", { e3: { malaria: "Found" } }, "STOP"],
  ["malaria printed as MP seen", { e3: { malaria: "MP seen" } }, "STOP"],
  ["result Compatible: No", { e2: { result: "Compatible: No" } }, "STOP"],
  ["result Compatible No", { e2: { result: "Compatible No" } }, "STOP"],
  ["result Compatible - No", { e2: { result: "Compatible - No" } }, "STOP"],
  ["result No", { e2: { result: "No" } }, "STOP"],
  ["result Compatible: Yes", { e2: { result: "Compatible: Yes" } }, "PAPERS MATCH"],
  ["result COMPATIBLE (AHG)", { e2: { result: "COMPATIBLE (AHG)" } }, "PAPERS MATCH"],
  ["result Compatible", { e2: { result: "Compatible" } }, "PAPERS MATCH"],
  ["result has no clear word", { e2: { result: "No agglutination" } }, "CANNOT READ"],
  ["result says both", { e2: { result: "Compatible Yes / No" } }, "CANNOT READ"],
  ["form Rh printed as +ve", { e1: { patient_rh: "+ve" } }, "PAPERS MATCH"],
  ["form Rh printed as Pos", { e1: { patient_rh: "Pos" } }, "PAPERS MATCH"],
  ["form Rh printed as +", { e1: { patient_rh: "+" } }, "PAPERS MATCH"],
  ["form Rh printed as Rh +ve", { e1: { patient_rh: "Rh +ve" } }, "PAPERS MATCH"],
  ["form Rh printed as -ve", { e1: { patient_rh: "-ve" } }, "STOP"],
  ["form Rh printed as Neg", { e1: { patient_rh: "Neg" } }, "STOP"],
  ["bag Rh -ve, report Rh positive", { e3: { unit_rh: "-ve" } }, "STOP"],
  ["bag Rh +ve, patient -ve on both papers", { e1: { patient_rh: "-ve" }, e2: { patient_rh: "-ve" }, e3: { unit_rh: "+ve" } }, "STOP"],
  ["form leaves the blood group empty", { e1: { patient_group: null, patient_rh: null } }, "CANNOT READ"],
  ["report bag group holds the Rh too", { e2: { unit_group: "B Positive", unit_rh: null } }, "PAPERS MATCH"],
  ["all groups hold the Rh, +ve", { e1: { patient_group: "B +ve", patient_rh: "Positive" }, e2: { patient_group: "B +ve", patient_rh: null, unit_group: "B+", unit_rh: null } }, "PAPERS MATCH"],
  ["AB with Rh(D)", { e1: { patient_group: "AB" }, e2: { patient_group: "AB Rh(D) Positive", patient_rh: null } }, "PAPERS MATCH"],
  ["report bag group A Positive, bag B", { e2: { unit_group: "A Positive", unit_rh: null } }, "STOP"],
  ["report bag group B Neg, bag Rh positive", { e2: { unit_group: "B Neg", unit_rh: null } }, "STOP"],
  ["Rh missing everywhere on the report", { e2: { unit_rh: null } }, "CANNOT READ"],
  ["group field holds other words", { e2: { unit_group: "Blood group" } }, "CANNOT READ"],
  ["group AB+ on the bag, patient B", { e2: { unit_group: "AB+" }, e3: { unit_group: "AB+" }, e5: { label_colour: "white" } }, "STOP"],
  ["wristband number only in the second field", { e4: { hospital_id: null, band_number: "EDH-260931" } }, "PAPERS MATCH"],
  ["wrong wristband number in the second field", { e4: { hospital_id: null, band_number: "EDH-260913" } }, "STOP"],
  ["two wristband readings do not agree", { e4: { hospital_id: "EDH-260931", band_number: "EDH-260913" } }, "CANNOT READ"],
  ["no colour, white label, letters B", { e5: { label_colour: "white", black_and_white: true } }, "CANNOT READ"],
  ["no colour, white label, letters AB", { e1: { patient_group: "AB" }, e2: { patient_group: "AB", unit_group: "AB" }, e3: { unit_group: "AB" }, e5: { label_colour: "white", black_and_white: true } }, "PAPERS MATCH"],
  ["no colour, white label, bag AB, report B", { e3: { unit_group: "AB" }, e5: { label_colour: "white", black_and_white: true } }, "STOP"],
  ["black and white copy, grey label", { e5: { label_colour: "grey", black_and_white: true } }, "PAPERS MATCH"],
  ["black and white copy, letters differ from the report", { e2: { unit_group: "O" }, e5: { label_colour: "grey", black_and_white: true } }, "STOP"],
  ["black and white copy, smudged letters", { e5: { label_colour: "grey", black_and_white: true, group_smudged: true } }, "CANNOT READ"],
  ["black and white copy, letters not read", { e3: { unit_group: null }, e5: { label_colour: "grey", black_and_white: true } }, "CANNOT READ"],
  ["colour picture, white label, letters B", { e5: { label_colour: "white", black_and_white: false } }, "STOP"],
  ["called black and white, but the label is blue", { e5: { label_colour: "blue", black_and_white: true } }, "STOP"],
  ["black and white was not answered", { e5: { black_and_white: null } }, "PAPERS MATCH"],
  ["patient ID is N/A on every paper", { e1: { hospital_id: "N/A" }, e2: { hospital_id: "N/A" }, e4: { hospital_id: "N/A" } }, "CANNOT READ"],
  ["patient ID is - on every paper", { e1: { hospital_id: "-" }, e2: { hospital_id: "-" }, e4: { hospital_id: "-" } }, "CANNOT READ"],
  ["patient ID is null on every paper", { e1: { hospital_id: "null" }, e2: { hospital_id: "null" }, e4: { hospital_id: "null" } }, "CANNOT READ"],
  ["patient ID is 1 on every paper", { e1: { hospital_id: "1" }, e2: { hospital_id: "1" }, e4: { hospital_id: "1" } }, "CANNOT READ"],
  ["patient ID is Not given on every paper", { e1: { hospital_id: "Not given" }, e2: { hospital_id: "Not given" }, e4: { hospital_id: "Not given" } }, "CANNOT READ"],
  ["patient ID is Farhan Qureshi on every paper", { e1: { hospital_id: "Farhan Qureshi" }, e2: { hospital_id: "Farhan Qureshi" }, e4: { hospital_id: "Farhan Qureshi" } }, "CANNOT READ"],
  ["bag number is N/A on both papers", { e2: { unit_number: "N/A" }, e3: { unit_number: "N/A" } }, "CANNOT READ"],
  ["bag number is - on both papers", { e2: { unit_number: "-" }, e3: { unit_number: "-" } }, "CANNOT READ"],
  ["bag number is 1 on both papers", { e2: { unit_number: "1" }, e3: { unit_number: "1" } }, "CANNOT READ"],
  ["bag number is Not visible on both papers", { e2: { unit_number: "Not visible" }, e3: { unit_number: "Not visible" } }, "CANNOT READ"],
  ["ID without its first zeros", { e1: { hospital_id: "0012345" }, e2: { hospital_id: "0012345" }, e4: { hospital_id: "12345" } }, "CANNOT READ"],
  ["wristband has only the digits of the ID", { e1: { hospital_id: "EDH-260931" }, e2: { hospital_id: "EDH-260931" }, e4: { hospital_id: "260931" } }, "CANNOT READ"],
  ["same digits, other hospital code", { e1: { hospital_id: "EDH-260931" }, e2: { hospital_id: "EDH-260931" }, e4: { hospital_id: "SCH-260931" } }, "STOP"],
  ["no names on any paper", { e1: { name: "N/A" }, e2: { name: "N/A" }, e4: { name: "N/A" } }, "CANNOT READ"],
  ["result Compatible (pending AHG)", { e2: { result: "Compatible (pending AHG)" } }, "CANNOT READ"],
  ["result Compatible by saline only", { e2: { result: "Compatible by saline only" } }, "CANNOT READ"],
  ["result compatible (No)", { e2: { result: "compatible (No)" } }, "CANNOT READ"],
  ["result Compatible with caution", { e2: { result: "Compatible with caution" } }, "CANNOT READ"],
  ["result Pending", { e2: { result: "Pending" } }, "CANNOT READ"],
  ["HIV printed as Non-reactive.", { e3: { hiv: "Non-reactive." } }, "PAPERS MATCH"],
  ["HIV printed as Neg.", { e3: { hiv: "Neg." } }, "PAPERS MATCH"],
  ["HIV printed as Negative.", { e3: { hiv: "Negative." } }, "PAPERS MATCH"],
  ["HIV printed as Weakly reactive", { e3: { hiv: "Weakly reactive" } }, "CANNOT READ"],
  ["HIV printed as Indeterminate", { e3: { hiv: "Indeterminate" } }, "CANNOT READ"],
  ["HIV printed as Pending", { e3: { hiv: "Pending" } }, "CANNOT READ"],
  ["malaria printed as MP Negative", { e3: { malaria: "MP Negative" } }, "PAPERS MATCH"],
  ["malaria printed as No parasite seen", { e3: { malaria: "No parasite seen" } }, "PAPERS MATCH"],
  ["malaria printed as Not seen (thin smear)", { e3: { malaria: "Not seen (thin smear)" } }, "PAPERS MATCH"],
  ["expiry date not understood", { e3: { expires: "01/2027" } }, "CANNOT READ"],
  ["expiry year misread", { e3: { expires: "23-01-2037" } }, "CANNOT READ"],
  ["expired a year ago", { e3: { expires: "23-12-2025" } }, "STOP"],
  ["expired three years ago", { e3: { expires: "23-12-2023" } }, "STOP"],
  ["papers in another order", { e1: { paper: "cross-match report" }, e2: { paper: "request form" } }, "CANNOT READ"],
  ["two request forms, no report", { e2: { paper: "request form" } }, "STOP"],
  ["wristband age differs", { e1: { age: "34" }, e4: { age: "43" } }, "CANNOT READ"],
  ["wristband sex differs", { e1: { sex: "M" }, e4: { sex: "F" } }, "CANNOT READ"],
  ["age and sex agree", { e1: { age: "34 years", sex: "M" }, e4: { age: "34", sex: "M" } }, "PAPERS MATCH"],
  ["wristband has no age", { e1: { age: "34" }, e4: { age: null } }, "PAPERS MATCH"],
  // The plus sign can be lost, as in "ve". The whole group, copied as printed, still has it.
  ["Rh read as ve, whole group A +ve", { e1: { patient_rh: "ve", patient_group_full: "B +ve" } }, "PAPERS MATCH"],
  ["Rh read as ve, whole group B -ve", { e1: { patient_rh: "ve", patient_group_full: "B -ve" } }, "STOP"],
  ["Rh read as ve, nothing else", { e1: { patient_rh: "ve" } }, "CANNOT READ"],
  ["Rh and whole group disagree", { e1: { patient_rh: "Positive", patient_group_full: "B Neg" } }, "CANNOT READ"],
  ["letters and whole group disagree", { e1: { patient_group_full: "O Pos" } }, "CANNOT READ"],
  ["report Rh only in the whole groups", { e2: { patient_rh: null, unit_rh: null, patient_group_full: "B Pos", unit_group_full: "B Pos" } }, "PAPERS MATCH"],
  ["white label, letters A, coloured ink on the form", { ...patientA, e1: { patient_group: "A", colour_ink: true }, e5: { label_colour: "white", black_and_white: true, group_smudged: true } }, "STOP"],
  // The second look, for a digit too many in the middle.
  ["one digit too many, second look agrees", { e1: { hospital_id: "DSH.4471118804" }, e2: { hospital_id: "DSH.447118804" }, e4: { hospital_id: "DSH.447118804" }, s1: { hospital_id: "DSH.447118804" }, s2: { hospital_id: "DSH.447118804" }, s4: { hospital_id: "DSH.447118804" } }, "PAPERS MATCH"],
  ["one digit too many, no second look", { e1: { hospital_id: "DSH.4471118804" }, e2: { hospital_id: "DSH.447118804" }, e4: { hospital_id: "DSH.447118804" } }, "CANNOT READ"],
  ["one digit too many, second look differs too", { e1: { hospital_id: "DSH.4471118804" }, e2: { hospital_id: "DSH.447118804" }, e4: { hospital_id: "DSH.447118804" }, s1: { hospital_id: "DSH.4471118804" }, s2: { hospital_id: "DSH.447118804" }, s4: { hospital_id: "DSH.447118804" } }, "CANNOT READ"],
  ["second look finds two new numbers", { e1: { hospital_id: "DSH.4471118804" }, e2: { hospital_id: "DSH.447118804" }, e4: { hospital_id: "DSH.447118804" }, s1: { hospital_id: "DSH.449118804" }, s2: { hospital_id: "DSH.449118804" }, s4: { hospital_id: "DSH.449118804" } }, "CANNOT READ"],
  // Patram miscounts long rows of zeros.
  ["one zero too many on the form", { e1: { hospital_id: "DSH.00000008804" }, e2: { hospital_id: "DSH.0000008804" }, e4: { hospital_id: "DSH.0000008804" } }, "PAPERS MATCH"],
  ["one zero too many on the wristband", { e1: { hospital_id: "DSH.0000008804" }, e2: { hospital_id: "DSH.0000008804" }, e4: { hospital_id: "DSH.00000008804" } }, "CANNOT READ"],
  ["two zeros too many on the form", { e1: { hospital_id: "DSH.000000008804" }, e2: { hospital_id: "DSH.0000008804" }, e4: { hospital_id: "DSH.0000008804" } }, "CANNOT READ"],
  ["zero too many and another digit wrong", { e1: { hospital_id: "DSH.00000008904" }, e2: { hospital_id: "DSH.0000008804" }, e4: { hospital_id: "DSH.0000008804" } }, "CANNOT READ"],
  ["many zeros, another patient", { e1: { hospital_id: "DSH.0000008804" }, e2: { hospital_id: "DSH.0000008804" }, e4: { hospital_id: "DSH.0000008840" } }, "STOP"],
  ["ten times the number is another patient", { e1: { hospital_id: "DSH.00000088040" }, e2: { hospital_id: "DSH.0000008804" }, e4: { hospital_id: "DSH.0000008804" } }, "CANNOT READ"],
  // Some forms print two numbers for one patient.
  ["form has two numbers, the second is on the report", { e1: { hospital_id: "440", other_id: "EDH-260931" } }, "PAPERS MATCH"],
  ["form has two numbers, neither is on the report", { e1: { hospital_id: "EDH-260913", other_id: "440" } }, "STOP"],
  ["second number fits the report, wristband is another patient", { e1: { hospital_id: "440", other_id: "EDH-260931" }, e4: { hospital_id: "EDH-260913" } }, "STOP"],
  ["zero read as the letter O on the form", { e1: { hospital_id: "MRO00005633" }, e2: { hospital_id: "MR00005633" }, e4: { hospital_id: "MR00005633" } }, "PAPERS MATCH"],
  ["zero read as the letter O, one zero lost", { e1: { hospital_id: "MRO0003522" }, e2: { hospital_id: "MR00003522" }, e4: { hospital_id: "MR00003522" } }, "PAPERS MATCH"],
  ["zero read as the letter O, another number", { e1: { hospital_id: "MRO00005633" }, e2: { hospital_id: "MR00005623" }, e4: { hospital_id: "MR00005623" } }, "STOP"],
  ["zero read as the letter O, wristband is another patient", { e1: { hospital_id: "MRO00005633" }, e2: { hospital_id: "MR00005633" }, e4: { hospital_id: "MR00005663" } }, "STOP"],
  // Patram can fill in a test that is not on the label.
  ["HIV result given, but HIV is not on the label", { e5: { tests_named: "HBsAg, HCV, VDRL, M.P." } }, "CANNOT READ"],
  ["HBsAg is not on the label", { e5: { tests_named: "HIV, HCV, VDRL, Malaria" } }, "CANNOT READ"],
  ["HCV is not on the label", { e5: { tests_named: "HIV, HBsAg, VDRL, MP" } }, "CANNOT READ"],
  ["syphilis is not on the label", { e5: { tests_named: "HIV, HBsAg, HCV, MP" } }, "CANNOT READ"],
  ["malaria is not on the label", { e3: { malaria: null }, e5: { tests_named: "HIV, HBsAg, HCV, VDRL" } }, "CANNOT READ"],
  ["malaria result given, but malaria is not on the label", { e5: { tests_named: "HIV, HBsAg, HCV, VDRL" }, s5: { tests_named: "HIV, HBsAg, HCV, VDRL", last_test: "VDRL" } }, "CANNOT READ"],
  ["last name left out, second look not run", { e5: { tests_named: "HIV, HBsAg, HCV, VDRL" } }, "CANNOT READ"],
  ["last name left out, second look lists it", { e5: { tests_named: "HIV, HBsAg, HCV, VDRL" }, s5: { tests_named: "HIV, HBsAg, HCV, VDRL, M.P." } }, "PAPERS MATCH"],
  ["last name left out, second look finds it in the last row", { e5: { tests_named: "HIV, HBsAg, HCV, VDRL" }, s5: { tests_named: "HIV, HBsAg, HCV, VDRL", last_test: "M.P." } }, "PAPERS MATCH"],
  ["malaria found, name left out of the list", { e3: { malaria: "Seen" }, e5: { tests_named: "HIV, HBsAg, HCV, VDRL" } }, "STOP"],
  ["test names found by the second look", { e5: { tests_named: null }, s5: { tests_named: "HIV I & II, HBsAg, HCV, VDRL, M.P." } }, "PAPERS MATCH"],
  ["test names on the second look, HIV is missing", { e5: { tests_named: null }, s5: { tests_named: "HBsAg, HCV, VDRL, M.P." } }, "CANNOT READ"],
  ["second look cannot add a name to a list that was read", { e5: { tests_named: "HBsAg, HCV, VDRL, M.P." }, s5: { tests_named: "HIV, HBsAg, HCV, VDRL, M.P." } }, "CANNOT READ"],
  // The tick is read one row off on a tilted form.
  ["tick read one row off, second look finds the row", { e1: { component: "FFP" }, s1: { ticked: "PRBC", not_ticked: "Whole Blood, FFP, Platelet conc., Cryo ppt." } }, "PAPERS MATCH"],
  ["form really asks for plasma", { e1: { component: "FFP" }, s1: { ticked: "FFP", not_ticked: "Whole Blood, PRBC, Platelet conc." } }, "STOP"],
  ["tick unclear, both rows named as ticked", { e1: { component: "FFP" }, s1: { ticked: "PRBC, FFP", not_ticked: "Whole Blood, FFP" } }, "STOP"],
  ["second look does not call the first row empty", { e1: { component: "FFP" }, s1: { ticked: "PRBC", not_ticked: "Whole Blood, Platelet conc." } }, "STOP"],
  ["second look calls the red cell row empty too", { e1: { component: "FFP" }, s1: { ticked: "PRBC", not_ticked: "Whole Blood, PRBC, FFP" } }, "STOP"],
  ["tick not looked at again", { e1: { component: "Whole Blood" } }, "STOP"],
  ["second look at the tick cannot clear a plasma bag", { e1: { component: "FFP" }, e3: { product: "FRESH FROZEN PLASMA" }, s1: { ticked: "PRBC", not_ticked: "FFP" } }, "STOP"],
  // The licence number is read as the patient's number.
  ["licence number read on the report, second look finds the number", { e2: { hospital_id: "SAMPLE26" }, s2: { hospital_id: "EDH-260931" } }, "PAPERS MATCH"],
  ["licence number read twice", { e2: { hospital_id: "SAMPLE26" }, s2: { hospital_id: "SAMPLE26" } }, "CANNOT READ"],
  ["licence number read, then another patient's number", { e2: { hospital_id: "SAMPLE26" }, s2: { hospital_id: "EDH-260913" } }, "CANNOT READ"],
  ["licence number read, wristband is another patient", { e2: { hospital_id: "SAMPLE26" }, s2: { hospital_id: "EDH-260931" }, e4: { hospital_id: "EDH-260913" } }, "STOP"],
  ["covered number on the report is not filled by the second look", { e2: { hospital_id: "EDH-26" }, s2: { hospital_id: "EDH-260931" } }, "CANNOT READ"],
  ["empty number on the report is not filled by the second look", { e2: { hospital_id: null }, s2: { hospital_id: "EDH-260931" } }, "CANNOT READ"],
  ["test names not read", { e5: { tests_named: null } }, "CANNOT READ"],
  ["test names not read, HIV reactive", { e3: { hiv: "Reactive" }, e5: { tests_named: null } }, "STOP"],
  ["test names in long words", { e5: { tests_named: "Anti-HIV 1/2, Hepatitis B, Hepatitis C, Syphilis (RPR), Malarial parasite" } }, "PAPERS MATCH"],
  // Handwritten names.
  ["handwritten name misread, second look agrees", { e1: { name: "Farhan Quraishi" }, s1: { name: "Farhan Qureshi" } }, "PAPERS MATCH"],
  ["handwritten name misread twice", { e1: { name: "Farhan Quraishi" }, s1: { name: "Farhan Quraishi" } }, "CANNOT READ"],
  ["another name on the wristband, second look at the form", { e4: { name: "Farida Qureshi" }, s1: { name: "Farida Qureshi" } }, "CANNOT READ"],
  ["name fits on the second look, wristband number does not", { e1: { name: "Farhan Quraishi" }, s1: { name: "Farhan Qureshi" }, e4: { hospital_id: "EDH-260913" } }, "STOP"],
  ["hidden last digit is never guessed", { e3: { unit_number: "EDH2604831" }, s2: { unit_number: "EDH26048317" }, s3: { unit_number: "EDH26048317" } }, "CANNOT READ"],
  ["second look cannot undo a STOP on the bag", { e3: { unit_number: "EDH26048311" }, s2: { unit_number: "EDH26048317" }, s3: { unit_number: "EDH26048317" } }, "STOP"],
  ["second look cannot undo a STOP on the wristband", { e4: { hospital_id: "EDH-260913" }, s1: { hospital_id: "EDH-260931" }, s4: { hospital_id: "EDH-260931" } }, "STOP"],
  ["sign found by the second look", { e1: { patient_rh: "ve" }, s1: { patient_group_full: "B +ve" } }, "PAPERS MATCH"],
  ["second look finds a minus sign", { e1: { patient_rh: "ve" }, s1: { patient_group_full: "B -ve" } }, "STOP"],
  ["empty group is never filled by the second look", { e1: { patient_group: null, patient_rh: null }, s1: { patient_group_full: "B +ve" } }, "CANNOT READ"],
  ["nothing was read", Object.fromEntries(Object.entries(clean).map(([id, block]) => [id, Object.fromEntries(Object.keys(block).map((key) => [key, null]))])), "CANNOT READ"],
];

let failed = 0;
for (const [name, edits, wanted] of cases) {
  const { verdict, next, lines } = judge(change(edits));
  // 2c, 2d and 3b show the first readings side by side. After a second look they may still show the first misreading.
  const lookedAgain = [edits.s1, edits.s2, edits.s3, edits.s4].some(Boolean);
  const bad = lines.filter((line) => line.status !== "pass" && !(lookedAgain && ["2c", "2d", "3b"].includes(line.id)));
  const nextFits = Boolean(next) && next.startsWith("Papers agree") === (wanted === "PAPERS MATCH");
  const listed = wanted === "PAPERS MATCH" ? bad.length === 0 : bad.length > 0;
  const ok = verdict === wanted && listed && nextFits;
  if (!ok) failed += 1;
  process.stdout.write(`${ok ? "ok  " : "FAIL"} ${name}: ${verdict} (wanted ${wanted})\n`);
  if (!ok) for (const line of bad) process.stdout.write(`       ${line.id} ${line.status}: ${line.text}\n`);
}
process.stdout.write(`${cases.length - failed} of ${cases.length} passed\n`);
process.exitCode = failed ? 1 : 0;
