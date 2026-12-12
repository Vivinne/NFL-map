/**
 * Project rule checks (SPEC 7, test plan layer 0):
 * - no .js / .cjs / .mjs / .jsx files in the repository
 * - no Chinese characters except in src/data/i18n/zh-Hant.json (SPEC E3)
 * - no hex colors or px values in CSS outside the S1 tokens file
 * - English and Chinese message files have the same keys
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";

const root = process.cwd();
const skipDirs = new Set(["node_modules", ".next", "out", ".git", "coverage", "test-results", "playwright-report"]);
const textExt = /\.(ts|tsx|css|json|md|html|yml|yaml)$/;
const chineseAllowed = new Set(["src/data/i18n/zh-Hant.json"]);
const ranges: [number, number][] = [
  [0x3400, 0x9fff],
  [0xf900, 0xfaff],
  [0x3000, 0x303f],
  [0xff00, 0xffef],
];
const hasHan = (line: string) =>
  [...line].some((ch) => {
    const code = ch.codePointAt(0) ?? 0;
    return ranges.some(([lo, hi]) => code >= lo && code <= hi);
  });

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    if (skipDirs.has(name)) continue;
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out);
    else out.push(relative(root, full).split(sep).join("/"));
  }
  return out;
}

const files = walk(root);
const problems: string[] = [];

for (const file of files) {
  if (/\.(js|cjs|mjs|jsx)$/.test(file)) problems.push(`${file}: JavaScript file not allowed`);
  if (!textExt.test(file) || file === "package-lock.json") continue;
  const text = readFileSync(join(root, file), "utf8");
  if (!chineseAllowed.has(file)) {
    text.split("\n").forEach((line, i) => {
      if (hasHan(line)) problems.push(`${file}:${i + 1}: Chinese text outside zh-Hant.json`);
    });
  }
  if (file.endsWith(".css") && file.startsWith("src/")) {
    text.split("\n").forEach((line, i) => {
      if (/#[0-9a-fA-F]{3,8}\b/.test(line)) problems.push(`${file}:${i + 1}: hex color outside tokens`);
      if (/\d+(\.\d+)?px\b/.test(line)) problems.push(`${file}:${i + 1}: px value outside tokens`);
    });
  }
}

const en = Object.keys(JSON.parse(readFileSync(join(root, "src/data/i18n/en.json"), "utf8"))).sort();
const zh = Object.keys(JSON.parse(readFileSync(join(root, "src/data/i18n/zh-Hant.json"), "utf8"))).sort();
for (const k of en) if (!zh.includes(k)) problems.push(`zh-Hant.json: missing key ${k}`);
for (const k of zh) if (!en.includes(k)) problems.push(`en.json: missing key ${k}`);

if (problems.length) {
  console.error(problems.join("\n"));
  console.error(`\n${problems.length} rule problem(s).`);
  process.exit(1);
}
console.log(`Rule checks passed (${files.length} files).`);
