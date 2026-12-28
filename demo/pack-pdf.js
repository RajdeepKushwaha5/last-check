// Puts JPEG pictures into one PDF, one picture per page. Runs in the browser, nothing is uploaded.
(function (root) {
  const PAGE_WIDTH = 595;
  const bytes = (text) => Uint8Array.from(text, (letter) => letter.charCodeAt(0));
  const joinBytes = (parts) => {
    const whole = new Uint8Array(parts.reduce((total, part) => total + part.length, 0));
    parts.reduce((place, part) => { whole.set(part, place); return place + part.length; }, 0);
    return whole;
  };

  // pictures: [{ jpeg: Uint8Array, width, height }]
  function makePdf(pictures) {
    const pageIds = pictures.map((_, index) => 3 + index * 3);
    const objects = [
      [bytes("<< /Type /Catalog /Pages 2 0 R >>")],
      [bytes(`<< /Type /Pages /Count ${pictures.length} /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] >>`)],
      ...pictures.flatMap(({ jpeg, width, height }, index) => {
        const id = pageIds[index], tall = Math.round((PAGE_WIDTH * height) / width);
        const draw = `q ${PAGE_WIDTH} 0 0 ${tall} 0 0 cm /P Do Q`;
        return [
          [bytes(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_WIDTH} ${tall}] /Resources << /XObject << /P ${id + 2} 0 R >> >> /Contents ${id + 1} 0 R >>`)],
          [bytes(`<< /Length ${draw.length} >>\nstream\n${draw}\nendstream`)],
          [bytes(`<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`),
            jpeg, bytes("\nendstream")],
        ];
      }),
    ];
    const blocks = [bytes("%PDF-1.4\n"), ...objects.map((parts, index) => joinBytes([bytes(`${index + 1} 0 obj\n`), ...parts, bytes("\nendobj\n")]))];
    const starts = blocks.reduce((places, block) => [...places, places.at(-1) + block.length], [0]);
    const table = starts.slice(1, -1).map((place) => `${String(place).padStart(10, "0")} 00000 n \n`).join("");
    const end = `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${table}trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${starts.at(-1)}\n%%EOF\n`;
    return joinBytes([...blocks, bytes(end)]);
  }

  root.PackPdf = { makePdf };
  if (typeof module !== "undefined") module.exports = { makePdf };
})(globalThis);
