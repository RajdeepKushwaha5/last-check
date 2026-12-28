// The checks of Last Check, for the demo page and for Node tests.
// Every check answers "pass", "stop" (the papers disagree) or "look" (a person must read it).
(function (root) {
  "use strict";

  const COLOUR_GROUP = { blue: "O", yellow: "A", pink: "B", white: "AB" };
  const CAN_RECEIVE = { O: ["O"], A: ["A", "O"], B: ["B", "O"], AB: ["AB", "A", "B", "O"] };
  const PAPER_WORDS = { e1: "request", e2: "match", e3: "label", e4: "wrist" };
  const PAPER_NAMES = { e1: "Request form", e2: "Cross-match report", e3: "Bag label", e4: "Wristband" };
  const TESTS = { hiv: "HIV", hbsag: "Hepatitis B", hcv: "Hepatitis C", syphilis: "Syphilis", malaria: "Malaria" };
  const CLEAR = [
    "nonreactive", "negative", "notseen", "notdetected", "nil", "absent",
    "nonreactivenotseen", "nonreactivenonreactive", "negativenegative", "negativenotseen",
  ];
  const BAD_RESULT = /^\s*(react|posit|seen|detec)|\/\s*(reactive|positive|seen|detected)/i;
  const DAY = 86400000;

  const isEmpty = (value) => value === null || value === undefined || String(value).trim() === "";
  const plain = (value) => String(value).toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
  const same = (a, b) => (isEmpty(a) || isEmpty(b) ? null : plain(a) === plain(b));
  const has = (value, word) => !isEmpty(value) && String(value).toLowerCase().includes(word);

  // Three-valued "and": one false settles it, otherwise one unknown keeps it unknown.
  const all = (facts) => (facts.includes(false) ? false : facts.includes(null) ? null : true);
  const status = (fact) => (fact === null ? "look" : fact ? "pass" : "stop");

  function toDate(value) {
    if (isEmpty(value)) return null;
    const parts = String(value).trim().split(/[-/.\s]+/).map(Number);
    if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
    const [year, month, day] = parts[0] > 31 ? parts : [parts[2], parts[1], parts[0]];
    const date = new Date(Date.UTC(year, month - 1, day));
    return date.getUTCMonth() === month - 1 && date.getUTCDate() === day ? date : null;
  }

  function isPaper(value, wanted) {
    if (has(value, PAPER_WORDS[wanted])) return true;
    return Object.values(PAPER_WORDS).some((word) => has(value, word)) ? false : null;
  }

  function isClear(value) {
    if (isEmpty(value)) return null;
    if (BAD_RESULT.test(value)) return false;
    return CLEAR.includes(plain(value)) ? true : null;
  }

  function rhAllowed(bag, patient) {
    if (has(bag, "neg") || has(patient, "pos")) return true;
    return isEmpty(bag) || isEmpty(patient) ? null : false;
  }

  function groupAllowed(bag, patient) {
    if (bag === "O" || patient === "AB") return true;
    if (isEmpty(bag) || isEmpty(patient)) return null;
    return (CAN_RECEIVE[patient] || []).includes(bag);
  }

  function crossMatch(value) {
    if (has(value, "incompat") || has(value, "not compat")) return false;
    return has(value, "compat") ? true : null;
  }

  function sameBag(report, bag) {
    if (isEmpty(report) || isEmpty(bag)) return null;
    // A number read with a character missing is unclear, not a different bag.
    return plain(report).length === plain(bag).length ? same(report, bag) : null;
  }

  function inDate(needed, expires) {
    const [from, to] = [toDate(needed), toDate(expires)];
    return from && to ? (to - from) / DAY >= 0 : null;
  }

  const withRh = (group, rh) => [group, rh].filter((part) => !isEmpty(part)).join(" ") || null;

  function runChecks(facts) {
    const { e1: form, e2: report, e3: bag, e4: band, e5: second } = facts;
    const colour = Object.keys(COLOUR_GROUP).find((name) => has(second.label_colour, name));
    const colourGroup = colour ? COLOUR_GROUP[colour] : null;
    const nameMatch = same(form.name, report.name) && same(form.name, band.name);
    const read = (paper, value) => ({ paper, name: PAPER_NAMES[paper], value: isEmpty(value) ? null : String(value) });
    const line = (id, title, fact, values) => ({ id, title, status: status(fact), values });

    return [
      line("1", "All four papers are here", all(Object.keys(PAPER_WORDS).map((key) => isPaper(facts[key].paper, key))),
        Object.keys(PAPER_WORDS).map((key) => read(key, facts[key].paper))),
      line("2", "Same hospital ID", all([same(form.hospital_id, report.hospital_id), same(form.hospital_id, band.hospital_id)]),
        [read("e1", form.hospital_id), read("e2", report.hospital_id), read("e4", band.hospital_id)]),
      line("2b", "Same name", nameMatch ? true : null,
        [read("e1", form.name), read("e2", report.name), read("e4", band.name)]),
      line("3", "Same bag number", sameBag(report.unit_number, bag.unit_number),
        [read("e2", report.unit_number), read("e3", bag.unit_number)]),
      line("4", "Patient's group agrees",
        all([same(form.patient_group, report.patient_group), same(form.patient_rh, report.patient_rh)]),
        [read("e1", withRh(form.patient_group, form.patient_rh)), read("e2", withRh(report.patient_group, report.patient_rh))]),
      line("4b", "Bag's group agrees", all([same(report.unit_group, bag.unit_group), same(report.unit_rh, bag.unit_rh)]),
        [read("e2", withRh(report.unit_group, report.unit_rh)), read("e3", withRh(bag.unit_group, bag.unit_rh))]),
      line("5", "Label colour fits the group", all([same(colourGroup, bag.unit_group), same(colourGroup, report.unit_group)]),
        [read("e3", bag.unit_group && `Letters: ${bag.unit_group}`),
          read("e3", colour && `Colour: ${colour}, which means ${colourGroup}`)]),
      line("5b", "Group letters are not smudged", second.group_smudged === false ? true : null,
        [read("e3", second.group_smudged === null ? null : second.group_smudged ? "Smudge or glare seen" : "Clear")]),
      line("6", "This group is allowed for the patient",
        all([groupAllowed(bag.unit_group, report.patient_group), rhAllowed(bag.unit_rh, report.patient_rh)]),
        [read("e2", withRh(report.patient_group, report.patient_rh) && `Patient: ${withRh(report.patient_group, report.patient_rh)}`),
          read("e3", withRh(bag.unit_group, bag.unit_rh) && `Bag: ${withRh(bag.unit_group, bag.unit_rh)}`)]),
      line("7", "Cross-match is compatible", crossMatch(report.result), [read("e2", report.result)]),
      line("8", "Bag is in date", inDate(form.date_needed, bag.expires),
        [read("e1", form.date_needed && `Needed: ${form.date_needed}`), read("e3", bag.expires && `Expires: ${bag.expires}`)]),
      line("9", "All five infection tests are clear", all(Object.keys(TESTS).map((key) => isClear(bag[key]))),
        Object.entries(TESTS).filter(([key]) => isClear(bag[key]) !== true)
          .map(([key, label]) => read("e3", `${label}: ${isEmpty(bag[key]) ? "not found" : bag[key]}`))),
      line("10", "Red cells on every paper",
        all([form.component, report.component, bag.product].map((item) => (isEmpty(item) ? null : has(item, "red")))),
        [read("e1", form.component), read("e2", report.component), read("e3", bag.product)]),
    ];
  }

  function verdict(checks) {
    if (checks.some((check) => check.status === "stop")) return "STOP";
    return checks.some((check) => check.status === "look") ? "CANNOT READ" : "PAPERS MATCH";
  }

  const api = { runChecks, verdict };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.LastCheck = api;
})(typeof window === "undefined" ? globalThis : window);
