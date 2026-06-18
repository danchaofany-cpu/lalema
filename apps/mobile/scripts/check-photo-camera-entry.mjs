import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = process.cwd();
const homeSource = readFileSync(resolve(root, "apps/mobile/app/index.tsx"), "utf8");
const cameraSource = readFileSync(resolve(root, "apps/mobile/src/components/MagicCameraOverlay.tsx"), "utf8");
const failures = [];

if (!homeSource.includes("MagicCameraOverlay")) {
  failures.push("Home photo camera entry should use the custom MagicCameraOverlay.");
}

if (!homeSource.includes("EXPO_PUBLIC_ENABLE_CUSTOM_CAMERA")) {
  failures.push("Home custom camera entry must be gated behind EXPO_PUBLIC_ENABLE_CUSTOM_CAMERA.");
}

if (!homeSource.includes('onPickCamera={customCameraEnabled ? openMagicCamera : () => void choosePhoto("camera")}')) {
  failures.push("Home photo camera action must fall back to the system camera when custom camera is disabled.");
}

if (!homeSource.includes("清晰排便照更准，其他内容会请你确认。")) {
  failures.push("Photo choice sheet should keep the scope hint short enough for mobile width.");
}

if (homeSource.includes("目前只适合识别清晰的排便照片；屏幕、包装、食物等普通物体会要求手动确认。")) {
  failures.push("Photo choice sheet should not use the previous long scope hint.");
}

if (!cameraSource.includes('Platform.OS !== "web"')) {
  failures.push("MagicCameraOverlay must skip CameraView.isAvailableAsync() on native platforms.");
}

if (!cameraSource.includes("CameraView.isAvailableAsync()")) {
  failures.push("MagicCameraOverlay should keep the web camera availability check.");
}

if (!cameraSource.includes("cameraSurfaceReady")) {
  failures.push("MagicCameraOverlay must wait until the entrance animation finishes before mounting CameraView.");
}

if (failures.length > 0) {
  console.error(failures.join("\n"));
  process.exit(1);
}

console.log("Photo camera entry check passed");
