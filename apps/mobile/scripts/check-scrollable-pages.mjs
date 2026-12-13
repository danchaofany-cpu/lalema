import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const appDir = resolve(process.cwd(), "apps/mobile/app");
const srcDir = resolve(process.cwd(), "apps/mobile/src");
const pages = ["index.tsx", "trends.tsx", "knowledge.tsx", "profile.tsx", "export.tsx", "privacy.tsx", "ai-info.tsx", "about.tsx", "reminder-info.tsx", "support.tsx"];
const visibleTabs = ['title: "今日"', 'title: "趋势"', 'title: "我的"'];
const hiddenRoutes = [
  '"knowledge"',
  '"export"',
  '"privacy"',
  '"ai-info"',
  '"about"',
  '"reminder-info"',
  '"support"',
];
const failures = [];

for (const page of pages) {
  const source = readFileSync(resolve(appDir, page), "utf8");
  if (!source.includes("ScrollView") && !source.includes("InfoPage") && !source.includes("SecondaryPage")) {
    failures.push(`${page} does not import/use ScrollView, InfoPage, or SecondaryPage`);
  }
}

const layoutSource = readFileSync(resolve(appDir, "_layout.tsx"), "utf8");
const mainTabBarSource = readFileSync(resolve(srcDir, "components/MainTabBar.tsx"), "utf8");
for (const title of visibleTabs) {
  if (!mainTabBarSource.includes(title)) {
    failures.push(`MainTabBar.tsx missing visible tab ${title}`);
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
