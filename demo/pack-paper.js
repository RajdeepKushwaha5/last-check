// Draws the four papers on canvases, in the style of real hospital forms.
(function (root) {
  const { letters, rh } = root.PackLogic;
  const PRINT = "Arial, Helvetica, sans-serif", PEN = '"Segoe Print", "Bradley Hand", "Comic Sans MS", cursive';
  const INK = "#1b1b1b", PEN_INK = "#1f2f7a", LINE = "#555";
  const LABEL_COLOURS = { O: "#6fb4ea", A: "#f7da55", B: "#f4a6bd", AB: "#ffffff" };
  const HOSPITAL = "Your Test Hospital", MADE_UP = "Made-up sample for software testing. Not a real patient.";
  const WIDTH = 1240, EDGE = 90;
  const DAY = 86400000;
  const dateText = (days) => {
    const date = new Date(Date.now() + days * DAY);
    return [date.getDate(), date.getMonth() + 1, date.getFullYear()].map((part) => String(part).padStart(2, "0")).join("/");
  };

  function paper(height, colour = "#fdfdfb") {
    const canvas = Object.assign(document.createElement("canvas"), { width: WIDTH, height });
    const pen = canvas.getContext("2d");
    pen.fillStyle = colour;
    pen.fillRect(0, 0, WIDTH, height);
    return { canvas, pen };
  }
  function write(pen, text, x, y, { size = 30, font = PRINT, weight = 400, colour = INK, align = "left", room = 0 } = {}) {
    pen.fillStyle = colour;
    pen.textAlign = align;
    pen.font = `${weight} ${size}px ${font}`;
    const wide = pen.measureText(text).width;
    if (room && wide > room) pen.font = `${weight} ${Math.floor((size * room) / wide)}px ${font}`;
    pen.fillText(text, x, y);
  }
  function table(pen, top, widths, rows, { height = 62, handwritten = false } = {}) {
    rows.forEach((row, line) => row.reduce((x, text, column) => {
      const y = top + line * height;
      pen.strokeStyle = LINE;
      pen.lineWidth = 2;
      pen.strokeRect(x, y, widths[column], height);
      const byHand = handwritten && column === 1;
      write(pen, text, x + 18, y + height * 0.66, { size: byHand ? 32 : 28, room: widths[column] - 34, font: byHand ? PEN : PRINT, colour: byHand ? PEN_INK : INK, weight: column === 0 && !byHand ? 700 : 400 });
      return x + widths[column];
    }, EDGE));
    return top + rows.length * height;
  }
  function heading(pen, title) {
    write(pen, HOSPITAL, WIDTH / 2, 100, { size: 44, weight: 700, align: "center" });
    write(pen, title, WIDTH / 2, 156, { size: 32, weight: 700, align: "center" });
  }

  function requestForm(pack) {
    const { canvas, pen } = paper(1500);
    heading(pen, "BLOOD REQUISITION FORM");
    const end = table(pen, 210, [380, 680], [["Patient's Name", pack.name], ["UHID No.", pack.id], ["Age / Sex", `${pack.age} / ${pack.sex}`], ["Ward", "Surgical Ward"],
      ["Blood Group", pack.formGroup], ["Component needed", "Packed Red Blood Cells"], ["No. of units", "1"], ["Date needed", dateText(0)], ["Reason", "Low haemoglobin"]], { height: 82, handwritten: true });
    write(pen, "Dr. K. Menon", EDGE, end + 100, { size: 34, font: PEN, colour: PEN_INK });
    write(pen, "Name and signature of Medical Officer", EDGE, end + 146, { size: 26 });
    write(pen, MADE_UP, WIDTH / 2, 1450, { size: 22, align: "center", colour: "#666" });
    return canvas;
  }
  function matchingReport(pack) {
    const { canvas, pen } = paper(1500);
    heading(pen, "CROSS MATCH REPORT");
    const patientEnd = table(pen, 210, [420, 640], [["Name of the Patient", pack.name], ["UHID No.", pack.reportId], ["Ward", "Surgical Ward"], ["Patient's Blood Group", pack.group]], { height: 72 });
    const unitEnd = table(pen, patientEnd + 50, [420, 640], [["Blood Unit No.", pack.unit], ["Component", "Packed Red Blood Cells"], ["Donor Blood Group", pack.bagGroup],
      ["Method", "Saline and AHG"], ["Cross match result", pack.result]], { height: 72 });
    write(pen, `Tested on: ${dateText(0)}      Signature of Technologist: R. Pillai`, EDGE, unitEnd + 80, { size: 28 });
    write(pen, MADE_UP, WIDTH / 2, 1450, { size: 22, align: "center", colour: "#666" });
    return canvas;
  }
  function bars(pen, top) {
    pen.fillStyle = "#000";
    for (let x = 360, step = 0; x < 880; step += 1) {
      const wide = 2 + ((step * 7) % 5);
      pen.fillRect(x, top, wide, 80);
      x += wide + 3 + ((step * 5) % 6);
    }
  }
  function smudge(pen, x, y) {
    pen.save();
    pen.fillStyle = "rgba(70, 55, 45, .55)";
    pen.filter = "blur(7px)";
    for (let step = 0; step < 7; step += 1) {
      pen.beginPath();
      pen.ellipse(x - 120 + step * 40, y + (step % 3) * 26 - 30, 74, 46, -0.35, 0, Math.PI * 2);
      pen.fill();
    }
    pen.restore();
  }
  function bagLabel(pack) {
    const { canvas, pen } = paper(1300, LABEL_COLOURS[pack.labelColour]);
    pen.lineWidth = 8;
    pen.strokeStyle = INK;
    pen.strokeRect(4, 4, WIDTH - 8, 1292);
    write(pen, "Packed Red Blood Cells", WIDTH / 2, 90, { size: 46, weight: 700, align: "center" });
    write(pen, `${HOSPITAL}, Blood Centre`, WIDTH / 2, 136, { size: 26, align: "center" });
    write(pen, letters(pack.bagGroup), 430, 360, { size: 240, weight: 800, align: "center" });
    write(pen, `Rh (D) ${rh(pack.bagGroup)}`, 640, 300, { size: 54 });
    if (pack.smudged) smudge(pen, 430, 280);
    write(pen, `Unit No.: ${pack.unit}`, EDGE, 460, { size: 42, weight: 700 });
    bars(pen, 490);
    write(pen, `Date of collection: ${dateText(pack.daysLeft - 42)}`, EDGE, 630, { size: 28 });
    write(pen, `Date of expiry: ${dateText(pack.daysLeft)}`, 640, 630, { size: 28, weight: 700 });
    const tests = [["HIV I & II", pack.hiv], ["HBsAg", "Non-reactive"], ["HCV", "Non-reactive"], ["VDRL", "Non-reactive"], ["Malaria (M.P.)", "Not seen"]];
    const end = table(pen, 670, [530, 530], [["Test", "Result"], ...tests.filter(([, result]) => result)]);
    write(pen, "Store at 2 to 6 °C.", EDGE, end + 60, { size: 28 });
    write(pen, MADE_UP, WIDTH / 2, 1262, { size: 22, align: "center", colour: "#444" });
    return canvas;
  }
  function wristband(pack) {
    const { canvas, pen } = paper(420);
    pen.fillStyle = "#6a93c9";
    pen.fillRect(0, 0, 60, 420);
    write(pen, pack.bandName, 130, 110, { size: 54, weight: 700 });
    write(pen, `UHID No.: ${pack.bandId}`, 130, 190, { size: 44, weight: 700 });
    write(pen, `Age/Sex: ${pack.age} / ${pack.sex}     Surgical Ward`, 130, 260, { size: 34 });
    write(pen, HOSPITAL, 130, 316, { size: 28 });
    write(pen, MADE_UP, 130, 376, { size: 22, colour: "#666" });
    return canvas;
  }

  // Makes a drawn paper look like a phone photo: a table behind it, a small tilt and uneven light.
  function photograph(sheet, turn) {
    const margin = 60, canvas = Object.assign(document.createElement("canvas"), { width: sheet.width + margin * 2, height: sheet.height + margin * 2 });
    const pen = canvas.getContext("2d");
    pen.fillStyle = "#7a5c43";
    pen.fillRect(0, 0, canvas.width, canvas.height);
    pen.save();
    pen.translate(canvas.width / 2, canvas.height / 2);
    pen.rotate((turn * Math.PI) / 180);
    pen.shadowColor = "rgba(0, 0, 0, .45)";
    pen.shadowBlur = 24;
    pen.drawImage(sheet, -sheet.width / 2, -sheet.height / 2);
    pen.restore();
    const light = pen.createLinearGradient(0, 0, canvas.width, canvas.height);
    light.addColorStop(0, "rgba(255, 244, 220, .10)");
    light.addColorStop(1, "rgba(30, 20, 10, .28)");
    pen.fillStyle = light;
    pen.fillRect(0, 0, canvas.width, canvas.height);
    return canvas;
  }

  const TURNS = [1.4, -1.1, 0.9, -0.8];
  root.PackPaper = {
    drawPack: (pack, asPhoto) => {
      const sheets = [requestForm, matchingReport, bagLabel, wristband].map((draw) => draw(pack));
      return asPhoto ? sheets.map((sheet, index) => photograph(sheet, TURNS[index])) : sheets;
    },
  };
})(globalThis);
