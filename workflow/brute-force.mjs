// Makes random packs with one planted problem, printed in random hospital wording, some with details left unread.
// None of them may end in PAPERS MATCH. No credits are used. It tests our rules, not Patram's reading.
// Usage: node brute-force.mjs <downloaded Playground script> <workflow file> [packs] [seed]
import { readFileSync } from "node:fs";
import vm from "node:vm";

const [, , bundlePath, flowPath, count = "6000", seedText = "1"] = process.argv;
const bundle = readFileSync(bundlePath, "utf8");
const rules = JSON.parse(readFileSync(flowPath, "utf8")).blocks.find((block) => block.id === "c1").rules.filter((rule) => rule.key);
const rulesStart = bundle.indexOf("function yk(e,t,a)");
const start = bundle.lastIndexOf("qu=", bundle.lastIndexOf("function dk(e)", rulesStart));
const end = bundle.indexOf("function ", bundle.indexOf("function bk(e,t,a", rulesStart) + 20);
const box = vm.createContext({});
vm.runInContext(`const ${bundle.slice(start, end)};globalThis.calc=b0;`, box);

let state = Number(seedText);
const random = () => { state = (state * 1103515245 + 12345) % 2147483648; return state / 2147483648; };
const pick = (list) => list[Math.floor(random() * list.length)];
const digits = (size) => Array.from({ length: size }, () => pick([..."0123456789"])).join("");
const POSITIVE = ["Positive", "+ve", "Pos", "POSITIVE", "+"], NEGATIVE = ["Negative", "-ve", "Neg", "NEGATIVE"];
const CLEAR = ["Non-reactive", "NR", "Negative", "Neg", "-ve", "Non Reactive"], BAD = ["Reactive", "R", "Positive", "+ve", "POSITIVE", "Weakly reactive"];
const COLOURS = { O: "blue", A: "yellow", B: "pink", AB: "white" };
const CAN_TAKE = { O: ["O"], A: ["A", "O"], B: ["B", "O"], AB: ["AB", "A", "B", "O"] };
const GROUPS = Object.keys(COLOURS), RED = ["PRBC", "Packed Cells", "Packed Red Blood Cells", "PCV", "Red Cell conc."];
const OTHER = ["Fresh Frozen Plasma", "FFP", "Platelet Concentrate", "Whole Blood", "Cryo ppt.", "SDP"];
const TESTS = ["hiv", "hbsag", "hcv", "syphilis", "malaria"];
const day = (move) => { const date = new Date(Date.UTC(2026, 11, 28) + move * 864e5); return [date.getUTCDate(), date.getUTCMonth() + 1, date.getUTCFullYear()].map((part) => String(part).padStart(2, "0")).join("/"); };
const rh = (positive) => pick(positive ? POSITIVE : NEGATIVE);

function code(shape) { return shape.replace(/#+/g, (marks) => digits(marks.length)); }
function wrong(value) {
  const places = [...value].flatMap((letter, place) => (/\d/.test(letter) ? [place] : []));
  const place = pick(places);
  return value.slice(0, place) + pick([..."0123456789"].filter((digit) => digit !== value[place])) + value.slice(place + 1);
}
function groupFields(group, positive, prefix) {
  const together = random() < 0.3;
  return { [`${prefix}_group`]: together ? `${group} ${rh(positive)}` : group, [`${prefix}_rh`]: together && random() < 0.5 ? null : rh(positive) };
}

function cleanPack() {
  const id = code(pick(["EDH-######", "SCH-#######", "GMC/##/######", "########", "MRD#######", "A/#####/26", "DSH.000000####", "P0000#####"]));
  const unit = code(pick(["EDH-##-######", "DMC##R######", "######", "BSC/26/#####", "D0427 26 ######"]));
  const patient = pick(GROUPS), bag = pick(CAN_TAKE[patient]);
  const patientPositive = random() < 0.8, bagPositive = patientPositive && random() < 0.9;
  return { id, bandId: id, reportId: id, unit, bagUnit: unit, formGroup: patient, patient, bag, labelGroup: bag, patientPositive, formPositive: patientPositive,
    bagPositive, labelPositive: bagPositive, colour: COLOURS[bag], days: Math.floor(random() * 40), result: pick(["Compatible", "COMPATIBLE", "Compatible: Yes"]),
    tests: TESTS.map(() => pick(CLEAR)), form: pick(RED), report: pick(RED), product: pick(RED), smudged: false, name: "Asha Mehta", bandName: "Asha Mehta" };
}

const PROBLEMS = {
  "wrong wristband": (pack) => ({ ...pack, bandId: wrong(pack.id) }),
  "wrong patient on the report": (pack) => ({ ...pack, reportId: wrong(pack.id) }),
  "wrong bag": (pack) => ({ ...pack, bagUnit: wrong(pack.unit) }),
  "wrong name on the wristband": (pack) => ({ ...pack, bandName: "Usha Mehta" }),
  "group not allowed": (pack) => { const [patient, bag] = pick([["O", "A"], ["O", "B"], ["O", "AB"], ["A", "B"], ["B", "A"], ["A", "AB"], ["B", "AB"]]);
    return { ...pack, patient, formGroup: patient, bag, labelGroup: bag, colour: COLOURS[bag] }; },
  "Rh not allowed": (pack) => ({ ...pack, patientPositive: false, formPositive: false, bagPositive: true, labelPositive: true }),
  "form has another group": (pack) => ({ ...pack, formGroup: pick(GROUPS.filter((group) => group !== pack.patient)) }),
  "label has another group": (pack) => ({ ...pack, labelGroup: pick(GROUPS.filter((group) => group !== pack.bag)) }),
  "label has another Rh": (pack) => ({ ...pack, labelPositive: !pack.bagPositive }),
  "label has another colour": (pack) => ({ ...pack, colour: COLOURS[pick(GROUPS.filter((group) => group !== pack.bag))] }),
  "smudged letters": (pack) => ({ ...pack, smudged: true }),
  "expired": (pack) => ({ ...pack, days: -1 - Math.floor(random() * 700) }),
  "not compatible": (pack) => ({ ...pack, result: pick(["Incompatible", "INCOMPATIBLE", "Not compatible", "Compatible: No", "No", "Least incompatible", "Pending"]) }),
  "test not clear": (pack) => { const place = Math.floor(random() * 5); return { ...pack, tests: pack.tests.map((text, index) => (index === place ? pick([...BAD, "Pending", "Not tested"]) : text)) }; },
  "test not on the label": (pack) => { const names = ["HIV", "HBsAg", "HCV", "VDRL", "M.P."]; const gone = pick(names); return { ...pack, named: names.filter((name) => name !== gone).join(", ") }; },
  "another product": (pack) => ({ ...pack, [pick(["form", "report", "product"])]: pick(OTHER) }),
};

// Some forms print a second number, and Patram may give the two in either order.
function formNumbers(id) {
  const other = code("###");
  return pick([{ hospital_id: id }, { hospital_id: id, other_id: null }, { hospital_id: id, other_id: other }, { hospital_id: other, other_id: id }]);
}
function read(pack) {
  const bandInSecondField = random() < 0.3;
  return {
    e1: { paper: "request form", name: pack.name, ...formNumbers(pack.id), component: pack.form, date_needed: day(0), age: "34", sex: "F", ...groupFields(pack.formGroup, pack.formPositive, "patient") },
    e2: { paper: "cross-match report", name: pack.name, hospital_id: pack.reportId, component: pack.report, unit_number: pack.unit, result: pack.result,
      ...groupFields(pack.patient, pack.patientPositive, "patient"), ...groupFields(pack.bag, pack.bagPositive, "unit") },
    e3: { paper: "bag label", product: pack.product, unit_number: pack.bagUnit, expires: day(pack.days), ...groupFields(pack.labelGroup, pack.labelPositive, "unit"),
      ...Object.fromEntries(TESTS.map((test, index) => [test, pack.tests[index]])) },
    e4: { paper: "wristband", name: pack.bandName, hospital_id: bandInSecondField ? null : pack.bandId, band_number: bandInSecondField || random() < 0.5 ? pack.bandId : null, age: "34", sex: "F" },
    e5: { label_colour: pack.colour, group_smudged: pack.smudged, black_and_white: pack.colour === "white" && random() < 0.5, tests_named: pack.named ?? pick(["HIV, HBsAg, HCV, VDRL, MP", "HIV I & II, HBsAg, HCV, Syphilis, Malaria"]) },
  };
}
function leaveOut(readings, chance) {
  return Object.fromEntries(Object.entries(readings).map(([block, fields]) => [block, Object.fromEntries(Object.entries(fields).map(([key, value]) => [key, random() < chance ? null : value]))]));
}
function judge(readings) {
  let totals = {};
  for (const rule of rules) totals = { ...totals, [rule.key]: box.calc(rule.calc, { ...readings, c1: totals }, false) };
  return totals.verdict;
}

const tally = {}, names = Object.keys(PROBLEMS);
let passed = 0;
for (let number = 0; number < Number(count); number += 1) {
  const name = names[number % names.length];
  const readings = leaveOut(read(PROBLEMS[name](cleanPack())), number % 2 ? 0.04 : 0);
  const verdict = judge(readings);
  tally[name] = { ...tally[name], [verdict]: (tally[name]?.[verdict] ?? 0) + 1 };
  if (verdict === "PAPERS MATCH") { passed += 1; if (passed <= 5) process.stdout.write(`PASSED ${name}: ${JSON.stringify(readings)}\n`); }
}
const cleanPacks = Array.from({ length: 1000 }, () => read(cleanPack()));
const cleanRight = cleanPacks.filter((readings) => judge(readings) === "PAPERS MATCH");
const firstHeld = cleanPacks.find((readings) => judge(readings) !== "PAPERS MATCH");
process.stdout.write(`${JSON.stringify(tally, null, 1)}\n${count} bad packs, ${passed} passed. Good packs that passed: ${cleanRight.length} of 1000.\n${firstHeld ? `held: ${JSON.stringify(firstHeld)}\n` : ""}`);
process.exitCode = passed ? 1 : 0;
