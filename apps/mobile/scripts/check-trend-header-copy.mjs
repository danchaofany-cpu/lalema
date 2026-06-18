import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = process.cwd();
const trendsSource = readFileSync(resolve(root, "apps/mobile/app/trends.tsx"), "utf8");
const failures = [];

for (const snippet of [
  'const warmTrendSubtitle = "陪你看看最近的小信号";',
  '"你的趋势"',
  '"你的肠道趋势"',
  "blandTrendSubtitles.has(apiTrendSubtitle)",
  "warmTrendSubtitle",
]) {
  if (!trendsSource.includes(snippet)) {
    failures.push(`apps/mobile/app/trends.tsx missing: ${snippet}`);
  }
}

if (failures.length > 0) {
  console.error(failures.join("\n"));
  process.exit(1);
}

console.log("Trend header copy check passed");
