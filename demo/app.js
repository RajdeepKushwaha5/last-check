(function () {
  "use strict";

  const { runChecks, verdict } = window.LastCheck;
  const CASES = window.CASES;
  const PAPERS = [
    ["e1", "request-form", "Request form", "doctor", "Doctor", "I asked for the blood."],
    ["e2", "matching-report", "Cross-match report", "technician", "Lab technician", "I tested it with the patient's blood."],
    ["e3", "bag-label", "Bag label", "keeper", "Blood bank", "I handed over this bag."],
    ["e4", "wristband", "Wristband", "patient", "Patient", "This is from my wrist."],
  ];
  const NURSE = { "PAPERS MATCH": ["happy", "tick"], STOP: ["worried", "stop"], "CANNOT READ": ["unsure", "glass"] };
  const SAID = {
    1: "My paper is a", 2: "Hospital ID", "2b": "Name", 3: "Bag number", 4: "Patient's group", "4b": "Bag's group",
    5: "On the label", "5b": "The group letters", 6: "Blood group", 7: "Cross-match result", 8: "Date", 9: "Infection test", 10: "Blood product",
  };
  const MUST_BE_SAME = ["2", "2b", "3", "4", "4b"];
  const TAGS = { pass: "Agrees", stop: "Stop", look: "Look" };
  const SAY = { "PAPERS MATCH": "Papers match", STOP: "Stop", "CANNOT READ": "Can't read" };
  const FIRST_PACK = 1; // case-02: the wrong bag number
  const byId = (id) => document.getElementById(id);

  let current = FIRST_PACK;
  let guesses = {};
  let facts = CASES[current].facts;

  function make(tag, props = {}, ...children) {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children);
    return node;
  }

  const looksRight = (index) => guesses[index] === CASES[index].expected.verdict;

  function drawPacks() {
    byId("packs").replaceChildren(...CASES.map((item, index) => {
      const button = make("button", { type: "button", textContent: String(index + 1), onclick: () => open(index) });
      const state = guesses[index] ? (looksRight(index) ? "right" : "wrong") : "";
      button.className = state;
      button.setAttribute("aria-label", `Pack ${index + 1}${state && `, your answer was ${state}`}`);
      if (index === current) button.setAttribute("aria-current", "true");
      return button;
    }));
    const done = Object.keys(guesses).map(Number);
    const count = (test) => done.filter(test).length;
    const rows = [
      ["You", looksRight],
      ["Plain Patram", (index) => CASES[index].plain.answer === CASES[index].expected.verdict],
      ["Last Check", (index) => CASES[index].saved === CASES[index].expected.verdict],
    ];
    byId("score").replaceChildren(...(done.length === 0 ? [] : rows.map(([who, test]) =>
      make("p", {}, who, make("b", { textContent: `${count(test)} of ${done.length}` })))));
  }

  // One bubble for each person: their job at first, then what their own paper says about the problem.
  function bubbleFor(key, problems, checked, job) {
    if (!checked) return [job];
    const problem = problems.find((check) => check.values.some(({ paper }) => paper === key));
    if (!problem) return ["My paper agrees."];
    const said = shownValues(problem).filter((_, index) => problem.values[index].paper === key);
    return [make("small", { textContent: SAID[problem.id] }), ...said.map((parts) => make("span", {}, ...parts))];
  }

  function drawLinks(problems, checked) {
    const spots = { e1: 50, e2: 150, e3: 250, e4: 350 };
    const keys = Object.keys(spots);
    const bad = new Set(problems.flatMap((check) => {
      const apart = (a, b) => a.paper !== b.paper && !(MUST_BE_SAME.includes(check.id) && a.value === b.value);
      return check.values.flatMap((a, index) => check.values.slice(index + 1).filter((b) => apart(a, b)).map((b) => a.paper + b.paper));
    }));
    const arcs = keys.flatMap((from, index) => keys.slice(index + 1).map((to) => {
      const state = !checked ? "" : bad.has(from + to) ? "bad" : problems.length ? "" : "good";
      const depth = 14 + (spots[to] - spots[from]) / 8;
      return `<path class="${state}" d="M${spots[from]} 4 Q${(spots[from] + spots[to]) / 2} ${depth} ${spots[to]} 4"/>`;
    }));
    const holder = make("div", { className: "links" });
    holder.setAttribute("aria-hidden", "true");
    holder.innerHTML = `<svg viewBox="0 0 400 36" preserveAspectRatio="none">${arcs.join("")}</svg>`;
    return holder;
  }

  function drawDesk(checks = null) {
    const problems = ["stop", "look"].flatMap((status) => (checks || []).filter((check) => check.status === status));
    const mood = (involved) => (!checks ? "calm" : involved ? "worried" : problems.length ? "unsure" : "happy");
    const stations = PAPERS.map(([key, file, name, person, role, job]) => {
      const involved = problems.some((check) => check.values.some(({ paper }) => paper === key));
      const figure = make("div", { className: "figure" });
      figure.innerHTML = window.drawPerson(person, mood(involved));
      const who = make("div", { className: `person${involved ? " involved" : ""}` },
        make("p", { className: "bubble" }, ...bubbleFor(key, problems, Boolean(checks), job)),
        figure, make("p", { className: "role", textContent: role }));
      const image = make("img", { src: `img/${CASES[current].id}-${file}.webp`, alt: `${name}, pack ${current + 1}` });
      const sheet = make("button", { type: "button", className: `sheet${involved ? " problem" : ""}`, onclick: () => zoom(image) },
        make("span", { textContent: name }), image);
      return make("div", { className: "station" }, who, sheet);
    });
    byId("desk").replaceChildren(...stations, drawLinks(problems, Boolean(checks)));
  }

  function zoom(image) {
    Object.assign(byId("zoom-image"), { src: image.src, alt: image.alt });
    byId("zoom").showModal();
  }

  // Mark the characters that differ, when two values have the same length.
  function markDifference(value, other) {
    if (!other || value.length !== other.length || value === other) return [value];
    return [...value].map((char, index) => (char === other[index] ? char : make("mark", { textContent: char })));
  }

  function shownValues(check) {
    return check.values.map(({ value }, index) => {
      if (value === null) return ["not read"];
      const other = check.values[index === 0 ? 1 : 0];
      const compare = check.status === "stop" && ["2", "3"].includes(check.id) && other;
      return compare ? markDifference(value, other.value) : [value];
    });
  }

  function drawCheck(check) {
    const shown = shownValues(check);
    const values = check.values.map(({ name }, index) => make("span", {}, make("em", { textContent: name }), ...shown[index]));
    return make("li", { className: check.status }, make("span", { className: "tag", textContent: TAGS[check.status] }),
      make("strong", { textContent: check.title }), make("div", { className: "values" }, ...values));
  }

  function drawChecks() {
    const order = { stop: 0, look: 1, pass: 2 };
    const checks = runChecks(facts);
    byId("checks").replaceChildren(...[...checks].sort((a, b) => order[a.status] - order[b.status]).map(drawCheck));
    const answer = verdict(checks);
    byId("live").textContent = `Last Check says: ${SAY[answer]}`;
    byId("live").dataset.answer = answer;
    return checks;
  }

  function drawFields() {
    const groups = [...PAPERS.map(([key, , name]) => [key, name]), ["e5", "Second look at the label"]];
    byId("fields").replaceChildren(...groups.map(([key, name]) => make("fieldset", {}, make("legend", { textContent: name }),
      ...Object.entries(facts[key]).map(([field, value]) => {
        const input = make("input", { value: value === null ? "" : String(value) });
        input.addEventListener("input", () => {
          const text = input.value.trim();
          const typed = field === "group_smudged" ? { true: true, false: false }[text.toLowerCase()] ?? null : text || null;
          facts = { ...facts, [key]: { ...facts[key], [field]: typed } };
          drawChecks();
        });
        return make("label", {}, field.replaceAll("_", " "), input);
      }))));
  }

  function answerBox(who, answer, right, note = "") {
    const box = make("div", {}, make("dt", { textContent: who }), make("dd", {}, SAY[answer] || answer,
      make("small", { textContent: (answer === right ? "✓ Right" : "✗ Wrong") + note })));
    box.className = answer === right ? "right" : "wrong";
    return box;
  }

  function reveal(moveFocus) {
    const item = CASES[current];
    const right = item.expected.verdict;
    byId("result-title").textContent = looksRight(current) ? "You got it right." : `The right answer is: ${SAY[right]}.`;
    byId("why").textContent = item.expected.reason;
    byId("answers").replaceChildren(answerBox("You", guesses[current], right),
      answerBox("Plain Patram, one simple question", item.plain.answer, right),
      answerBox("Last Check", item.saved, right, item.building ? ". This pack was used while building it." : ""));
    byId("plain-reason").textContent = `“${item.plain.reason}”`;
    const checks = drawChecks();
    drawDesk(checks);
    byId("nurse-says").innerHTML = window.drawPerson("nurse", ...NURSE[right]);
    drawFields();
    byId("next").textContent = Object.keys(guesses).length === CASES.length ? "Start again" : "Next pack";
    byId("decide").hidden = true;
    byId("result").hidden = false;
    byId("proof").hidden = false;
    if (moveFocus) byId("result-title").focus();
  }

  function open(index) {
    current = index;
    facts = CASES[index].facts;
    byId("edit").open = false;
    drawPacks();
    if (guesses[index]) return reveal(false);
    drawDesk();
    byId("decide").hidden = false;
    byId("result").hidden = true;
    byId("proof").hidden = true;
  }

  function next() {
    if (Object.keys(guesses).length === CASES.length) guesses = {};
    const waiting = CASES.map((_, step) => (current + 1 + step) % CASES.length).find((index) => !guesses[index]);
    open(waiting);
    window.scrollTo(0, 0);
    byId("desk").querySelector("button").focus({ preventScroll: true });
  }

  document.querySelectorAll("[data-guess]").forEach((button) => button.addEventListener("click", () => {
    guesses = { ...guesses, [current]: button.dataset.guess };
    drawPacks();
    reveal(true);
  }));
  byId("next").addEventListener("click", next);
  byId("close").addEventListener("click", () => byId("zoom").close());
  byId("reset").addEventListener("click", () => { facts = CASES[current].facts; drawChecks(); drawFields(); });
  byId("nurse-ask").innerHTML = window.drawPerson("nurse", "unsure", "glass");
  open(FIRST_PACK);
})();
