// The demo's checks must agree with the Playground on every saved pack. Run: node --test demo/test_checks.js
const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const path = require("node:path");
const { runChecks, verdict } = require("./checks.js");

const text = readFileSync(path.join(__dirname, "data.js"), "utf8");
const cases = JSON.parse(text.slice(text.indexOf("["), text.lastIndexOf("]") + 1));
const clean = cases.find((item) => item.id === "case-04").facts;
const judge = (edits) =>
  verdict(runChecks(Object.fromEntries(Object.entries(clean).map(([key, value]) => [key, { ...value, ...edits[key] }]))));

test("gives the Playground's answer on all 24 saved packs", () => {
  assert.equal(cases.length, 24);
  for (const item of cases) assert.equal(verdict(runChecks(item.facts)), item.saved, item.id);
});

const changes = [
  ["nothing changed", {}, "PAPERS MATCH"],
  ["one digit wrong", { e3: { unit_number: "EDH26048403" } }, "STOP"],
  ["a digit missing", { e3: { unit_number: "EDH2604840" } }, "CANNOT READ"],
  ["wrong label colour", { e5: { label_colour: "blue" } }, "STOP"],
  ["unknown label colour", { e5: { label_colour: "other" } }, "CANNOT READ"],
  ["smudge, right colour", { e5: { group_smudged: true } }, "CANNOT READ"],
  ["empty letters, wrong colour", { e3: { unit_group: null }, e5: { label_colour: "white" } }, "STOP"],
  ["syphilis reactive on a shared line", { e3: { syphilis: "Reactive / Not seen" } }, "STOP"],
  ["test not done", { e3: { hiv: "Not tested" } }, "CANNOT READ"],
  ["incompatible", { e2: { result: "INCOMPATIBLE" } }, "STOP"],
  ["expires on the day", { e3: { expires: "26/12/2026" } }, "PAPERS MATCH"],
  ["expired the day before", { e3: { expires: "2026-12-25" } }, "STOP"],
  ["impossible date", { e3: { expires: "31/02/2027" } }, "CANNOT READ"],
  ["negative patient, positive bag", { e1: { patient_rh: "Negative" }, e2: { patient_rh: "Negative" } }, "STOP"],
  ["wristband not read", { e4: { paper: null, name: null, hospital_id: null } }, "CANNOT READ"],
];
for (const [name, edits, wanted] of changes) test(name, () => assert.equal(judge(edits), wanted));
