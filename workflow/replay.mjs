// Runs the current rules on readings Patram already gave, so a rule change costs no credits.
// New questions have no saved answer here. Usage: node replay.mjs <Playground script> <workflow file> <results file>...
import { readFileSync } from "node:fs";
import vm from "node:vm";

const [, , bundlePath, flowPath, ...files] = process.argv;
const bundle = readFileSync(bundlePath, "utf8");
const rules = JSON.parse(readFileSync(flowPath, "utf8")).blocks.filter((block) => block.type === "check")
  .flatMap((block) => block.rules.filter((rule) => rule.key).map((rule) => ({ ...rule, block: block.id })));
const rulesStart = bundle.indexOf("function yk(e,t,a)");
const start = bundle.lastIndexOf("qu=", bundle.lastIndexOf("function dk(e)", rulesStart));
const end = bundle.indexOf("function ", bundle.indexOf("function bk(e,t,a", rulesStart) + 20);
const box = vm.createContext({});
vm.runInContext(`const ${bundle.slice(start, end)};globalThis.calc=b0;`, box);

for (const run of files.flatMap((file) => JSON.parse(readFileSync(file, "utf8")))) {
  if (!run.facts?.e1) continue;
  let values = { ...run.facts, c0: {}, c1: {} };
  for (const rule of rules) values = { ...values, [rule.block]: { ...values[rule.block], [rule.key]: box.calc(rule.calc, values, false) } };
  const again = Object.entries(values.c0).filter(([, answer]) => answer === "yes").map(([name]) => name);
  process.stdout.write(`${run.file} before: ${run.facts.c1?.verdict} | now: ${values.c1.verdict} | second look: ${again.join(", ") || "no"} | ${values.c1.next}\n`);
}
