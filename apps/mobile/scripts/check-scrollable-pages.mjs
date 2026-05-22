import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const appDir = resolve(process.cwd(), "apps/mobile/app");
const pages = ["index.tsx", "trends.tsx", "profile.tsx"];
const failures = [];

for (const page of pages) {
  const source = readFileSync(resolve(appDir, page), "utf8");
  if (!source.includes("ScrollView")) {
    failures.push(`${page} does not import/use ScrollView`);
  }
}

const layoutSource = readFileSync(resolve(appDir, "_layout.tsx"), "utf8");
for (const title of ['title: "今日"', 'title: "趋势"', 'title: "我的"']) {
  if (!layoutSource.includes(title)) {
    failures.push(`_layout.tsx missing visible tab ${title}`);
  }
}

if (layoutSource.includes('title: "知识"')) {
  failures.push("_layout.tsx should not expose the knowledge tab");
}

if (failures.length > 0) {
  console.error(failures.join("\n"));
  process.exit(1);
}

console.log("Scrollable page and tab structure check passed");
