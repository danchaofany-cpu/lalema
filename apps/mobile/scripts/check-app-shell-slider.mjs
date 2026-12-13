import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = process.cwd();
const layoutSource = readFileSync(resolve(root, "apps/mobile/app/_layout.tsx"), "utf8");
const mainTabSource = readFileSync(resolve(root, "apps/mobile/src/components/MainTabBar.tsx"), "utf8");
const homeSource = readFileSync(resolve(root, "apps/mobile/app/index.tsx"), "utf8");
const profileSource = readFileSync(resolve(root, "apps/mobile/app/profile.tsx"), "utf8");
const trendsSource = readFileSync(resolve(root, "apps/mobile/app/trends.tsx"), "utf8");
const failures = [];

const requireLayout = (snippet) => {
  if (!layoutSource.includes(snippet)) {
    failures.push(`apps/mobile/app/_layout.tsx missing: ${snippet}`);
  }
};

const requireMainTab = (snippet) => {
  if (!mainTabSource.includes(snippet)) {
    failures.push(`apps/mobile/src/components/MainTabBar.tsx missing: ${snippet}`);
  }
};

const requireHome = (snippet) => {
  if (!homeSource.includes(snippet)) {
    failures.push(`apps/mobile/app/index.tsx missing: ${snippet}`);
  }
};

const requireProfile = (snippet) => {
  if (!profileSource.includes(snippet)) {
    failures.push(`apps/mobile/app/profile.tsx missing: ${snippet}`);
  }
};

const requireTrends = (snippet) => {
  if (!trendsSource.includes(snippet)) {
    failures.push(`apps/mobile/app/trends.tsx missing: ${snippet}`);
  }
};

for (const snippet of [
  '<Stack screenOptions={{ animation: "none", headerShown: false }}>',
  "stackRoutes.map",
  '"profile"',
  "ProcessingOverlay",
]) {
  requireLayout(snippet);
}

for (const forbidden of [
  "AppShell",
  "isMainPath(pathname)",
  "mainSlider",
  "width * mainRoutes.length",
]) {
  if (layoutSource.includes(forbidden)) {
    failures.push(`apps/mobile/app/_layout.tsx should not include: ${forbidden}`);
  }
}

for (const snippet of [
  "tabShell",
  "navIndicator",
  "mainRoutes",
  "Easing.bezier(0.2, 0.9, 0.3, 1.12)",
  "scale: navPressScales[index]",
  "route.path !== activePath",
  "router.replace(route.path as Href)",
]) {
  requireMainTab(snippet);
}

requireHome('<MainTabBar activePath="/" />');
requireProfile('<MainTabBar activePath="/profile" />');
requireTrends('<MainTabBar activePath="/trends" />');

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
