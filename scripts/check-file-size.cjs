#!/usr/bin/env node

const fs = require("fs");
const path = require("path");

const MAX = 350;
const ROOT = path.join(__dirname, "..");
const SRC = path.join(ROOT, "src");
const EXTS = new Set([".js", ".jsx", ".ts", ".tsx", ".mjs", ".cjs"]);
const strict = process.argv.includes("--strict");
const changedOnly = process.argv.includes("--changed");

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === "dist") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (EXTS.has(path.extname(entry.name))) out.push(full);
  }
  return out;
}

function changedFiles() {
  const { execSync } = require("child_process");
  try {
    const base = process.env.BASE_REF || "origin/development";
    const out = execSync(`git diff --name-only --diff-filter=ACMR ${base}...HEAD`, {
      cwd: ROOT,
      encoding: "utf8",
    });
    return out
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean)
      .filter((f) => f.startsWith("src/") && EXTS.has(path.extname(f)))
      .map((f) => path.join(ROOT, f))
      .filter((f) => fs.existsSync(f));
  } catch {
    return walk(SRC);
  }
}

const files = changedOnly ? changedFiles() : walk(SRC);
const offenders = [];

for (const file of files) {
  const lines = fs.readFileSync(file, "utf8").split(/\r?\n/).length;
  if (lines > MAX) {
    offenders.push({ file: path.relative(ROOT, file), lines });
  }
}

offenders.sort((a, b) => b.lines - a.lines);

if (offenders.length === 0) {
  console.log(`OK: no ${changedOnly ? "changed " : ""}src files over ${MAX} lines.`);
  process.exit(0);
}

console.log(
  `${changedOnly ? "Changed files" : "Files"} over ${MAX} lines (${offenders.length}):`,
);
for (const { file, lines } of offenders) {
  console.log(`  ${lines}\t${file}`);
}

if (strict) {
  console.error(
    `\nFailing (--strict): split files to ≤ ${MAX} lines before merging.`,
  );
  process.exit(1);
}

console.log(
  `\nWarn only (pass --strict to fail). Prefer splitting these in Phase D.`,
);
process.exit(0);
