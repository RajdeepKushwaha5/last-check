// Run: node --test demo/test_pack.js
const test = require("node:test");
const assert = require("node:assert/strict");
const { GROUPS, MISTAKES, canReceive, makePack, problemWith } = require("./pack-logic.js");
const { makePdf } = require("./pack-pdf.js");

const typed = { name: "Asha Mehta", id: "UH-2026-0481", unit: "BB26-07315", group: "B Positive", age: "42", sex: "F", mistake: "none" };
const FACTS = ["formGroup", "bagGroup", "labelColour", "reportId", "bandId", "bandName", "bagUnit", "daysLeft", "result", "hiv", "smudged"];

test("a pack with no mistake has the same details everywhere", () => {
  const pack = makePack(typed);
  assert.equal(pack.answer, "PAPERS MATCH");
  assert.deepEqual([pack.reportId, pack.bandId, pack.bagUnit, pack.bandName, pack.bagGroup], [typed.id, typed.id, typed.unit, typed.name, typed.group]);
});

test("every mistake changes only what it says", () => {
  const right = makePack(typed);
  const changed = Object.fromEntries(Object.keys(MISTAKES).map((mistake) => {
    const pack = makePack({ ...typed, mistake });
    return [mistake, FACTS.filter((fact) => pack[fact] !== right[fact]).join(" ")];
  }));
  assert.deepEqual(changed, { none: "", band: "bandId", report: "reportId", bag: "bagUnit", group: "bagGroup labelColour", form: "formGroup", colour: "labelColour",
    expired: "daysLeft", result: "result", reactive: "hiv", missing: "hiv", smudge: "smudged", name: "bandName" });
});

test("a changed number keeps its length and its letters", () => {
  const { bandId } = makePack({ ...typed, mistake: "band" });
  assert.equal(bandId, "UH-2026-0411");
});

test("the forbidden group is really forbidden, for every patient who has one", () => {
  for (const group of GROUPS.filter((name) => name !== "AB Positive")) assert.equal(canReceive(group, makePack({ ...typed, group, mistake: "group" }).bagGroup), false, group);
  assert.match(problemWith({ ...typed, group: "AB Positive", mistake: "group" }), /every group/);
});

test("odd input is refused with a message", () => {
  for (const edit of [{ name: "" }, { name: "<b>x</b>" }, { id: "AB" }, { id: "ID NUMBER 12345" }, { unit: "12" }, { group: "C" }, { mistake: "toString" }]) {
    assert.notEqual(problemWith({ ...typed, ...edit }), "", JSON.stringify(edit));
    assert.throws(() => makePack({ ...typed, ...edit }));
  }
});

test("the PDF has one page per picture and its table points at the objects", () => {
  const pdf = Buffer.from(makePdf([1, 2, 3, 4].map((size) => ({ jpeg: new Uint8Array(size * 10), width: 100, height: 140 })))).toString("latin1");
  assert.match(pdf, /\/Count 4 /);
  const places = [...pdf.matchAll(/^(\d{10}) 00000 n/gm)].map((match) => Number(match[1]));
  assert.equal(places.length, 14);
  places.forEach((place, index) => assert.ok(pdf.startsWith(`${index + 1} 0 obj`, place)));
});
