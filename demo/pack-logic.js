// Turns the form on make.html into the facts printed on four papers, and says what the right answer is.
(function (root) {
  const GROUPS = ["O Positive", "A Positive", "B Positive", "AB Positive", "O Negative", "A Negative", "B Negative", "AB Negative"];
  const DIGITS_NEEDED = 3;
  const MATCH = "PAPERS MATCH", STOP = "STOP", LOOK = "CANNOT READ";
  const letters = (group) => group.split(" ")[0];
  const rh = (group) => group.split(" ")[1];
  const canReceive = (patient, bag) =>
    (letters(bag) === "O" || letters(bag) === letters(patient) || letters(patient) === "AB") && (rh(bag) === "Negative" || rh(patient) === "Positive");
  const digits = (text) => text.replace(/\D/g, "");

  // Changes one digit in the middle of the number, so the two numbers look alike.
  function changeDigit(text) {
    const places = [...text].flatMap((letter, index) => (/\d/.test(letter) ? [index] : []));
    const place = places[Math.max(0, places.length - 2)];
    return text.slice(0, place) + ((Number(text[place]) + 3) % 10) + text.slice(place + 1);
  }
  const another = (group) => `${{ O: "A", A: "B", B: "A", AB: "B" }[letters(group)]} ${rh(group)}`;
  const forbidden = (patient) => GROUPS.find((bag) => !canReceive(patient, bag) && rh(bag) === rh(patient)) ?? GROUPS.find((bag) => !canReceive(patient, bag));

  const MISTAKES = {
    none: { label: "No mistake", answer: MATCH, why: "Every paper agrees.", apply: (pack) => pack },
    band: { label: "Wristband has another patient number", answer: STOP, why: "One digit of the patient number on the wristband is different.",
      apply: (pack) => ({ ...pack, bandId: changeDigit(pack.id) }) },
    report: { label: "Report has another patient number", answer: STOP, why: "One digit of the patient number on the report is different.",
      apply: (pack) => ({ ...pack, reportId: changeDigit(pack.id) }) },
    bag: { label: "Wrong bag", answer: STOP, why: "The bag number on the label is not the one on the report.",
      apply: (pack) => ({ ...pack, bagUnit: changeDigit(pack.unit) }) },
    group: { label: "Blood group the patient cannot receive", answer: STOP, why: "This patient cannot receive this blood group.",
      apply: (pack) => { const bagGroup = forbidden(pack.group); return { ...pack, bagGroup, labelColour: letters(bagGroup) }; } },
    form: { label: "Form has another blood group", answer: STOP, why: "The patient's blood group on the form is not the one on the report.",
      apply: (pack) => ({ ...pack, formGroup: another(pack.group) }) },
    colour: { label: "Wrong label colour", answer: STOP, why: "The label colour belongs to another blood group.",
      apply: (pack) => ({ ...pack, labelColour: letters(another(pack.bagGroup)) }) },
    expired: { label: "Bag is out of date", answer: STOP, why: "The bag expired before the day the blood is needed.",
      apply: (pack) => ({ ...pack, daysLeft: -4 }) },
    result: { label: "Cross-match says incompatible", answer: STOP, why: "The cross-match result is Incompatible.",
      apply: (pack) => ({ ...pack, result: "Incompatible" }) },
    reactive: { label: "HIV test is reactive", answer: STOP, why: "The HIV result on the label is Reactive.",
      apply: (pack) => ({ ...pack, hiv: "Reactive" }) },
    missing: { label: "HIV test is not on the label", answer: LOOK, why: "The label shows no HIV result, so a person must check.",
      apply: (pack) => ({ ...pack, hiv: null }) },
    smudge: { label: "Blood group is smudged", answer: LOOK, why: "A smudge touches the blood group on the label, so a person must look.",
      apply: (pack) => ({ ...pack, smudged: true }) },
    name: { label: "Wristband has another name", answer: LOOK, why: "The number agrees but the name does not, so a person must check who this is.",
      apply: (pack) => ({ ...pack, bandName: pack.name === "Meena Kulkarni" ? "Farida Sheikh" : "Meena Kulkarni" }) },
  };

  // Returns the first problem with what was typed, or an empty text.
  function problemWith({ name, id, unit, group, mistake }) {
    if (!/^[A-Za-z][A-Za-z .']{2,27}$/.test(name)) return "Type a made-up name with 3 to 28 letters.";
    if (!/^[A-Za-z0-9/.-]{3,16}$/.test(id) || digits(id).length < DIGITS_NEEDED) return "Type a patient number with at least 3 digits, 16 characters at most.";
    if (!/^[A-Za-z0-9/-]{3,16}$/.test(unit) || digits(unit).length < DIGITS_NEEDED) return "Type a bag number with at least 3 digits, 16 characters at most.";
    if (!GROUPS.includes(group) || !Object.hasOwn(MISTAKES, mistake)) return "Choose a blood group and a mistake from the lists.";
    if (mistake === "group" && !forbidden(group)) return "An AB Positive patient can receive every group. Choose another blood group for this mistake.";
    return "";
  }

  function makePack(typed) {
    const problem = problemWith(typed);
    if (problem) throw new Error(problem);
    const { name, id, unit, group, age, sex, mistake } = typed;
    const right = { name, id, unit, group, age, sex, formGroup: group, bagGroup: group, labelColour: letters(group), reportId: id, bandId: id, bandName: name,
      bagUnit: unit, daysLeft: 21, result: "Compatible", hiv: "Non-reactive", smudged: false };
    const { answer, why, apply } = MISTAKES[mistake];
    return { ...apply(right), answer, why };
  }

  const api = { GROUPS, MISTAKES, canReceive, letters, rh, problemWith, makePack };
  root.PackLogic = api;
  if (typeof module !== "undefined") module.exports = api;
})(globalThis);
