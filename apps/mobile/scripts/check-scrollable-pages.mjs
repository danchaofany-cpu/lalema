import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const appDir = resolve(process.cwd(), "apps/mobile/app");
const pages = ["index.tsx", "trends.tsx", "knowledge.tsx"];
const failures = [];

for (const page of pages) {
  const source = readFileSync(resolve(appDir, page), "utf8");
  if (!source.includes("ScrollView")) {
    failures.push(`${page} does not import/use ScrollView`);
  }
}

if (failures.length > 0) {
  console.error(failures.join("\n"));
  process.exit(1);
}

console.log("Scrollable page check passed");
