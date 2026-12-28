// The "Make your own pack" page.
(function () {
  const { GROUPS, MISTAKES, problemWith, makePack } = globalThis.PackLogic;
  const PAPERS = ["Request form", "Cross-match report", "Bag label", "Wristband"];
  const PEOPLE = [["Asha Mehta", "F"], ["Ravi Shetty", "M"], ["Lakshmi Nair", "F"], ["Imran Khan", "M"], ["Gurpreet Kaur", "F"], ["Joseph Dsouza", "M"], ["Anita Bose", "F"], ["Vikram Rathod", "M"]];
  const JPEG_QUALITY = 0.88, REDRAW_WAIT = 150;
  const find = (id) => document.getElementById(id);
  const form = find("pack-form");
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const number = (length) => Array.from({ length }, () => Math.floor(Math.random() * 10)).join("");
  let hidden = false, waiting = 0;

  const typed = () => Object.fromEntries([...new FormData(form)].map(([key, value]) => [key, value.trim()]));
  const fill = (values) => Object.entries(values).forEach(([key, value]) => { form.elements[key].value = value; });
  const randomPerson = () => {
    const [name, sex] = pick(PEOPLE);
    return { name, sex, age: String(20 + Math.floor(Math.random() * 60)), id: `UH-${number(6)}`, unit: `BB26-${number(5)}`, group: pick(GROUPS.slice(0, 7)) };
  };

  function showAnswer(pack) {
    find("answer").hidden = hidden;
    find("reveal").hidden = !hidden;
    find("mistake-row").hidden = hidden;
    find("answer").dataset.answer = pack.answer;
    find("answer-verdict").textContent = pack.answer;
    find("answer-why").textContent = pack.why;
  }
  function show() {
    const problem = problemWith(typed());
    find("problem").textContent = problem;
    find("download").disabled = Boolean(problem);
    find("result").classList.toggle("old", Boolean(problem));
    if (problem) return null;
    const pack = makePack(typed()), sheets = globalThis.PackPaper.drawPack(pack, form.elements.look.value === "photo");
    find("papers").replaceChildren(...sheets.map((sheet, index) => {
      const figure = document.createElement("figure"), words = document.createElement("figcaption");
      words.textContent = `${index + 1}. ${PAPERS[index]}`;
      sheet.setAttribute("role", "img");
      sheet.setAttribute("aria-label", PAPERS[index]);
      figure.append(words, sheet);
      return figure;
    }));
    showAnswer(pack);
    return sheets;
  }
  const toJpeg = (sheet) => new Promise((resolve, reject) => sheet.toBlob(async (blob) => {
    if (!blob) { reject(new Error("The picture could not be made.")); return; }
    resolve({ jpeg: new Uint8Array(await blob.arrayBuffer()), width: sheet.width, height: sheet.height });
  }, "image/jpeg", JPEG_QUALITY));

  async function download() {
    const sheets = show();
    if (!sheets) return;
    try {
      const pdf = globalThis.PackPdf.makePdf(await Promise.all(sheets.map(toJpeg)));
      const address = URL.createObjectURL(new Blob([pdf], { type: "application/pdf" }));
      Object.assign(document.createElement("a"), { href: address, download: `my-pack-${number(4)}.pdf` }).click();
      setTimeout(() => URL.revokeObjectURL(address), 10000);
      find("saved").textContent = "Saved. Now run this PDF in the Playground.";
    } catch (error) {
      find("problem").textContent = `The PDF could not be made: ${error.message}`;
    }
  }

  find("group").append(...GROUPS.map((group) => new Option(group, group)));
  find("mistake").append(...Object.entries(MISTAKES).map(([key, { label }]) => new Option(label, key)));
  fill({ name: "Asha Mehta", id: "UH-204817", unit: "BB26-07315", group: "B Positive", age: "42", sex: "F", mistake: "band" });
  form.addEventListener("input", () => { find("saved").textContent = ""; clearTimeout(waiting); waiting = setTimeout(show, REDRAW_WAIT); });
  form.addEventListener("submit", (event) => { event.preventDefault(); download(); });
  find("surprise").addEventListener("click", () => { hidden = true; fill({ ...randomPerson(), mistake: pick(Object.keys(MISTAKES)) }); show(); });
  find("reveal").addEventListener("click", () => { hidden = false; show(); find("answer").focus(); });
  show();
})();
