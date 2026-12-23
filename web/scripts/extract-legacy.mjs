// Copies the 8 complete questions from ../sample_test.json (truncated at p5-009)
// into data/legacy/part5-sample.json. The original file is only read, never written.
import fs from "node:fs";

const text = fs.readFileSync("../sample_test.json", "utf8");
const cut = text.indexOf('"id": "p5-009"');
const start = text.lastIndexOf("{", cut);
const head = text.slice(0, start).replace(/,\s*$/, "");
const items = JSON.parse(`${head}\n]`);
fs.mkdirSync("data/legacy", { recursive: true });
fs.writeFileSync("data/legacy/part5-sample.json", `${JSON.stringify(items, null, 2)}\n`);
console.log(`extracted ${items.length} questions`);
