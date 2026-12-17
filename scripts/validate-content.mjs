import { readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const patternsDir = join(root, "src/content/patterns");
const pathsFile = join(root, "src/content/paths/index.json");

const ALLOW = [
  "vuejs.org",
  "cn.vuejs.org",
  "react.dev",
  "typescriptlang.org",
  "go.dev",
  "pkg.go.dev",
  "docs.python.org",
  "docs.oracle.com",
  "openjdk.org",
];

function hostOk(url) {
  const host = new URL(url).hostname.replace(/^www\./, "");
  return ALLOW.some((h) => host === h || host.endsWith(`.${h}`));
}

let errors = 0;
const patternIds = new Set();

for (const file of readdirSync(patternsDir).filter((f) => f.endsWith(".json"))) {
  const raw = JSON.parse(readFileSync(join(patternsDir, file), "utf8"));
  const label = file;

  if (!raw.id || !raw.authorities?.length || !raw.claims?.length) {
    console.error(`✖ ${label}: missing id/authorities/claims`);
    errors++;
    continue;
  }
  if (typeof raw.order !== "number" || !raw.stage) {
    console.error(`✖ ${label}: need order + stage for easy→hard ladder`);
    errors++;
  }
  patternIds.add(raw.id);

  raw.authorities.forEach((a, i) => {
    try {
      if (!hostOk(a.url)) {
        console.error(`✖ ${label}: authority[${i}] host not allowlisted: ${a.url}`);
        errors++;
      }
    } catch {
      console.error(`✖ ${label}: authority[${i}] bad url`);
      errors++;
    }
  });

  raw.claims.forEach((c) => {
    for (const ref of c.authority_refs ?? []) {
      if (ref >= raw.authorities.length) {
        console.error(`✖ ${label}: claim ${c.id} bad authority_refs`);
        errors++;
      }
    }
  });

  for (const lang of raw.languages ?? []) {
    if (!raw.snippets?.[lang]) {
      console.error(`✖ ${label}: missing snippet for ${lang}`);
      errors++;
    }
  }

  if (!raw.quizzes?.length) {
    console.error(`✖ ${label}: need quizzes`);
    errors++;
  }

  console.log(`✓ ${label}`);
}

const paths = JSON.parse(readFileSync(pathsFile, "utf8"));
for (const p of paths) {
  for (const id of p.pattern_ids) {
    if (!patternIds.has(id)) {
      console.error(`✖ path ${p.id} missing pattern ${id}`);
      errors++;
    }
  }
}

if (errors) {
  console.error(`\n${errors} error(s)`);
  process.exit(1);
}
console.log("\nAll content OK");
