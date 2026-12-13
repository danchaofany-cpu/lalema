import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = process.cwd();
const appConfig = JSON.parse(readFileSync(resolve(root, "apps/mobile/app.json"), "utf8"));
const easConfig = JSON.parse(readFileSync(resolve(root, "apps/mobile/eas.json"), "utf8"));
const packageConfig = JSON.parse(readFileSync(resolve(root, "apps/mobile/package.json"), "utf8"));

const projectId = appConfig.expo?.extra?.eas?.projectId;
const failures = [];

if (!packageConfig.dependencies?.["expo-updates"]) {
  failures.push("apps/mobile must depend on expo-updates before preview builds can receive OTA updates.");
}

if (!packageConfig.dependencies?.["expo-splash-screen"]) {
  failures.push("apps/mobile must depend on expo-splash-screen so native splash resources are generated.");
}

if (appConfig.expo?.updates?.url !== `https://u.expo.dev/${projectId}`) {
  failures.push("app.json must point expo.updates.url at this EAS project.");
}

if (appConfig.expo?.runtimeVersion?.policy !== "fingerprint") {
  failures.push('app.json must use runtimeVersion policy "fingerprint" to avoid incompatible OTA updates.');
}

for (const [profile, channel] of [
  ["development", "development"],
  ["preview", "preview"],
  ["production", "production"],
]) {
  if (easConfig.build?.[profile]?.channel !== channel) {
    failures.push(`eas.json build.${profile}.channel must be "${channel}".`);
  }
}

if (failures.length > 0) {
  console.error(failures.join("\n"));
  process.exit(1);
}

console.log("EAS update readiness check passed");
