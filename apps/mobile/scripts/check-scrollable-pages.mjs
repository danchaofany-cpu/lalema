import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const appDir = resolve(process.cwd(), "apps/mobile/app");
const pages = ["index.tsx", "trends.tsx", "knowledge.tsx", "profile.tsx", "privacy.tsx", "ai-info.tsx", "about.tsx", "reminder-info.tsx"];
const visibleTabs = ['title: "今日"', 'title: "趋势"', 'title: "我的"'];
const hiddenRoutes = [
  'name="knowledge" options={{ href: null }}',
  'name="privacy" options={{ href: null }}',
  'name="ai-info" options={{ href: null }}',
  'name="about" options={{ href: null }}',
  'name="reminder-info" options={{ href: null }}',
];
const failures = [];

for (const page of pages) {
  const source = readFileSync(resolve(appDir, page), "utf8");
  if (!source.includes("ScrollView") && !source.includes("InfoPage")) {
    failures.push(`${page} does not import/use ScrollView or InfoPage`);
  }
}

const layoutSource = readFileSync(resolve(appDir, "_layout.tsx"), "utf8");
for (const title of visibleTabs) {
  if (!layoutSource.includes(title)) {
    failures.push(`_layout.tsx missing visible tab ${title}`);
  }
}

for (const route of hiddenRoutes) {
  if (!layoutSource.includes(route)) {
    failures.push(`_layout.tsx missing hidden route ${route}`);
  }
}

if (failures.length > 0) {
  console.error(failures.join("\n"));
  process.exit(1);
}

console.log("Scrollable page and tab structure check passed");
