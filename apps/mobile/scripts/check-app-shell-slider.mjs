import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = process.cwd();
const layoutSource = readFileSync(resolve(root, "apps/mobile/app/_layout.tsx"), "utf8");
const trendsSource = readFileSync(resolve(root, "apps/mobile/app/trends.tsx"), "utf8");
const failures = [];

const requireLayout = (snippet) => {
  if (!layoutSource.includes(snippet)) {
    failures.push(`apps/mobile/app/_layout.tsx missing: ${snippet}`);
  }
};

const requireTrends = (snippet) => {
  if (!trendsSource.includes(snippet)) {
    failures.push(`apps/mobile/app/trends.tsx missing: ${snippet}`);
  }
};

for (const snippet of [
  "mainViewport",
  "mainSlider",
  "mainView",
  "width * mainRoutes.length",
  "transform: [{ translateX: mainTranslateX }]",
  "Easing.bezier(0.2, 0.9, 0.3, 1.12)",
  "scale: navPressScales[index]",
  "router.replace(route.path as Href)",
]) {
  requireLayout(snippet);
}

for (const snippet of [
  "rangeViewport",
  "rangeSlider",
  "rangeView",
  "transform: [{ translateX: rangeTranslateX }]",
  "Easing.bezier(0.2, 0.9, 0.3, 1.12)",
]) {
  requireTrends(snippet);
}

if (failures.length > 0) {
  console.error(failures.join("\n"));
  process.exit(1);
}

console.log("App shell slider check passed");
