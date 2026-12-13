import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = process.cwd();
const homeSource = readFileSync(resolve(root, "apps/mobile/app/index.tsx"), "utf8");
const packageSource = readFileSync(resolve(root, "apps/mobile/package.json"), "utf8");
const appConfigSource = readFileSync(resolve(root, "apps/mobile/app.json"), "utf8");
const lockSource = readFileSync(resolve(root, "package-lock.json"), "utf8");
const failures = [];

if (homeSource.includes("MagicCameraOverlay")) {
  failures.push("Home photo camera entry should not mount the custom MagicCameraOverlay.");
}

if (homeSource.includes("EXPO_PUBLIC_ENABLE_CUSTOM_CAMERA")) {
  failures.push("Home photo camera action should not keep the custom camera env gate after removing expo-camera.");
}

if (!homeSource.includes('onPickCamera={() => void choosePhoto("camera")}')) {
  failures.push('Home photo camera action must use choosePhoto("camera") so native devices open the system camera.');
}

if (!homeSource.includes("清晰排便照更准，其他内容会请你确认。")) {
  failures.push("Photo choice sheet should keep the scope hint short enough for mobile width.");
}

if (homeSource.includes("目前只适合识别清晰的排便照片；屏幕、包装、食物等普通物体会要求手动确认。")) {
  failures.push("Photo choice sheet should not use the previous long scope hint.");
}

if (packageSource.includes("expo-camera") || appConfigSource.includes("expo-camera") || lockSource.includes("node_modules/expo-camera")) {
  failures.push("expo-camera must be removed from dependency/config/lockfile to reduce native APK size.");
}

if (existsSync(resolve(root, "apps/mobile/src/components/MagicCameraOverlay.tsx"))) {
  failures.push("MagicCameraOverlay.tsx should be removed after dropping expo-camera.");
}

if (failures.length > 0) {
  console.error(failures.join("\n"));
  process.exit(1);
}

console.log("Photo camera entry check passed");
