// The sketched people. Each one stands for the paper they hold.
(function () {
  "use strict";

  const INK = "#1f2a33";
  const line = (d, more = "") => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="3" ${more}/>`;
  const shape = (d, fill) => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="3"/>`;

  const MOUTHS = {
    calm: line("M72 62 Q80 68 88 62"),
    happy: shape("M70 60 Q80 74 90 60 Z", "#fff"),
    worried: line("M72 67 Q80 59 88 67") + line("M65 45 L73 41") + line("M95 45 L87 41"),
    unsure: line("M73 65 L87 62") + line("M87 42 L94 40"),
  };

  const HAIR = {
    braid: shape("M56 54 Q50 22 80 23 Q110 22 104 54 Q98 38 80 37 Q62 38 56 54 Z", "#2d2320") +
      shape("M101 46 Q113 58 108 74 Q115 88 109 102 Q103 92 104 76 Q99 62 98 50 Z", "#2d2320"),
    neat: shape("M56 50 Q52 24 82 23 Q110 25 104 50 Q100 36 88 37 Q72 40 60 37 Q57 42 56 50 Z", "#2a2a2e"),
    turban: shape("M53 45 Q50 17 81 14 Q112 17 107 45 Q95 31 80 30 Q65 31 53 45 Z", "#e4a72c") + line("M58 34 Q78 20 101 24"),
    messy: shape("M56 48 L54 34 L63 35 L64 23 L74 29 L82 19 L88 28 L98 23 L98 34 L107 36 L104 48 Q96 37 80 37 Q64 37 56 48 Z", "#4a3a31"),
    bun: `<circle cx="80" cy="18" r="11" fill="#33241f" stroke="${INK}" stroke-width="3"/>` +
      shape("M56 53 Q51 24 80 24 Q109 24 104 53 Q98 38 80 37 Q62 38 56 53 Z", "#33241f"),
  };

  const FACE_EXTRAS = {
    glasses: `<g fill="none" stroke="${INK}" stroke-width="2.5"><circle cx="71" cy="51" r="7"/><circle cx="89" cy="51" r="7"/><path d="M78 51h4"/></g>` +
      line("M71 60 Q80 55 89 60", 'stroke-width="4"'),
    beard: shape("M57 55 Q58 84 80 87 Q102 84 103 55 Q96 60 80 58 Q64 60 57 55 Z", "#3a3030"),
  };

  const PROPS = {
    form: `<g transform="rotate(6 132 104)">${shape("M114 84 h36 v44 h-36 Z", "#fff")}${line("M120 96h24M120 105h24M120 114h15", 'stroke-width="2"')}${shape("M125 79h14v9h-14Z", "#c9d1d6")}</g>`,
    tube: `${shape("M126 76 h14 v36 q-7 11 -14 0 Z", "#fff")}<path d="M127.500 94h11v18q-5.500 8-11 0Z" fill="#c62f35"/>${line("M122 76h22")}`,
    bag: `${shape("M115 82 h36 q4 26 -2 40 h-32 q-6 -14 -2 -40 Z", "#c62f35")}${shape("M121 93h24v17h-24Z", "#fff")}${line("M133 82v-10M127 122v9M139 122v9")}`,
    band: `<g transform="rotate(-28 124 92)">${shape("M114 86 h20 v11 h-20 Z", "#8cc8ee")}</g>`,
    none: "",
    stop: `${line("M136 96V72")}${shape("M125 30h22l15 15v22l-15 15h-22l-15-15v-22Z", "#c62f35")}<text x="136" y="62" text-anchor="middle" font-size="16" font-weight="800" fill="#fff" stroke="none">STOP</text>`,
    glass: `<circle cx="138" cy="66" r="18" fill="#e9f5fd" stroke="${INK}" stroke-width="4"/>${line("M130 83 L124 98", 'stroke-width="6"')}`,
    tick: `<circle cx="138" cy="66" r="20" fill="#1c7c5c" stroke="${INK}" stroke-width="3"/><path d="M128 66l8 8 13-16" fill="none" stroke="#fff" stroke-width="5"/>`,
  };

  const PEOPLE = {
    doctor: { hair: "braid", skin: "#d9a273", coat: "#ffffff", prop: "form", more: line("M68 86 Q70 108 80 108 Q90 108 92 86") + `<circle cx="80" cy="111" r="5" fill="#8b98a1" stroke="${INK}" stroke-width="2"/>` },
    technician: { hair: "neat", skin: "#c78d5e", coat: "#bfe0f5", prop: "tube", face: "glasses", more: line("M80 86v44") },
    keeper: { hair: "turban", skin: "#cf9767", coat: "#f6c9d6", prop: "bag", face: "beard", more: line("M66 112h28") },
    patient: { hair: "messy", skin: "#dfac80", coat: "#dcecdf", prop: "band", more: `<g fill="#5f9b80"><circle cx="70" cy="102" r="3"/><circle cx="88" cy="112" r="3"/><circle cx="72" cy="124" r="3"/><circle cx="90" cy="94" r="3"/></g>` },
    nurse: { hair: "bun", skin: "#cb9264", coat: "#58b3a4", prop: "none", more: line("M70 86 L80 98 L90 86") },
  };

  function drawPerson(name, mood = "calm", prop = PEOPLE[name].prop) {
    const { hair, skin, coat, face, more } = PEOPLE[name];
    const mouth = face === "beard" && mood === "calm" ? line("M73 68 Q80 73 87 68", 'style="stroke:#fff"')
      : face === "beard" ? `<g style="--ink:#fff">${MOUTHS[mood].replaceAll(INK, "#fff")}</g>` : MOUTHS[mood];
    return `<svg viewBox="0 0 172 190" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">
      <ellipse cx="80" cy="178" rx="54" ry="9" fill="#eef1f1" stroke="#aeb8bb" stroke-width="2" stroke-dasharray="6 6"/>
      <g class="sketch">${line("M70 136 L66 174 h-9 M90 136 L94 174 h9")}
      ${line("M58 96 L42 124")}${line(prop === "none" ? "M102 96 L118 124" : "M102 97 L122 104")}
      ${shape("M58 88 Q80 76 102 88 L107 140 H53 Z", coat)}${more}
      <circle cx="80" cy="52" r="26" fill="${skin}" stroke="${INK}" stroke-width="3"/>
      ${face === "beard" ? FACE_EXTRAS.beard : ""}${HAIR[hair]}
      <circle cx="71" cy="51" r="2.800" fill="${INK}"/><circle cx="89" cy="51" r="2.800" fill="${INK}"/>
      ${face === "glasses" ? FACE_EXTRAS.glasses : ""}${mouth}${PROPS[prop]}
      <circle cx="${prop === "none" ? 118 : 122}" cy="${prop === "none" ? 125 : 104}" r="5" fill="${skin}" stroke="${INK}" stroke-width="2.500"/></g></svg>`;
  }

  window.drawPerson = drawPerson;
})();
