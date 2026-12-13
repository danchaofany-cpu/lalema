import { existsSync, readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";

const root = process.cwd();
const failures = [];
const warnings = [];

const read = (path) => readFileSync(resolve(root, path), "utf8");
const requireIncludes = (path, snippets) => {
  const source = read(path);
  for (const snippet of snippets) {
    if (!source.includes(snippet)) {
      failures.push(`${path} missing: ${snippet}`);
    }
  }
};
const requireNotIncludes = (path, snippets) => {
  const source = read(path);
  for (const snippet of snippets) {
    if (source.includes(snippet)) {
      failures.push(`${path} should not include: ${snippet}`);
    }
  }
};

const appConfig = JSON.parse(read("apps/mobile/app.json"));
const packageConfig = JSON.parse(read("package.json"));
const easConfig = JSON.parse(read("apps/mobile/eas.json"));
const expo = appConfig.expo ?? {};
const scripts = packageConfig.scripts ?? {};
const easBuild = easConfig.build ?? {};
const infoPlist = expo.ios?.infoPlist ?? {};
const androidPermissions = expo.android?.permissions ?? [];
const requireFile = (path) => {
  if (!existsSync(resolve(root, path))) {
    failures.push(`missing required file: ${path}`);
  }
};

if (expo.name !== "拉了吗") {
  failures.push("apps/mobile/app.json expo.name must be 拉了吗");
}

if (expo.userInterfaceStyle !== "light") {
  failures.push("apps/mobile/app.json must stay in light mode for the current design system");
}

if (!expo.version || !/^\d+\.\d+\.\d+$/.test(expo.version)) {
  failures.push("apps/mobile/app.json expo.version must be a semver-like version");
}

if (!expo.icon) {
  failures.push("apps/mobile/app.json missing expo.icon");
}

if (!expo.splash?.image || expo.splash.backgroundColor !== "#F7F3EC") {
  failures.push("apps/mobile/app.json splash image and warm background must be configured");
}

const splashPlugin = (expo.plugins ?? []).find((plugin) => Array.isArray(plugin) && plugin[0] === "expo-splash-screen");
const splashPluginOptions = Array.isArray(splashPlugin) ? (splashPlugin[1] ?? {}) : {};
if (!splashPlugin || splashPluginOptions.image !== "./assets/adaptive-icon.png" || splashPluginOptions.backgroundColor !== "#F7F3EC" || splashPluginOptions.resizeMode !== "contain") {
  failures.push("apps/mobile/app.json must configure expo-splash-screen with the adaptive icon, warm background, and contain resize mode");
}

if (!expo.ios?.buildNumber) {
  failures.push("apps/mobile/app.json ios.buildNumber is required for release builds");
}

if (!expo.android?.versionCode) {
  failures.push("apps/mobile/app.json android.versionCode is required for release builds");
}

if (!expo.android?.adaptiveIcon?.foregroundImage) {
  failures.push("apps/mobile/app.json android.adaptiveIcon.foregroundImage is required");
}

for (const file of [
  "CHANGELOG.md",
  "apps/mobile/assets/icon.png",
  "apps/mobile/assets/adaptive-icon.png",
  "apps/mobile/assets/splash.png",
  "apps/mobile/assets/favicon.png",
  "apps/mobile/.env.example",
  "apps/mobile/eas.json",
  "docs/mobile-release.md",
  "docs/version-roadmap.md",
  "docs/store-listing.md",
  "docs/internal-test-plan.md",
]) {
  requireFile(file);
}

const splashPath = resolve(root, "apps/mobile/assets/splash.png");
const splashImage = readFileSync(splashPath);
const splashIsPng = splashImage[0] === 0x89 && splashImage[1] === 0x50 && splashImage[2] === 0x4e && splashImage[3] === 0x47;
if (!splashIsPng) {
  failures.push("apps/mobile/assets/splash.png must be a PNG image");
} else {
  const splashWidth = splashImage.readUInt32BE(16);
  const splashHeight = splashImage.readUInt32BE(20);
  if (splashWidth < 1080 || splashHeight < 2400) {
    failures.push(`apps/mobile/assets/splash.png is too small for modern phone splash screens: ${splashWidth}x${splashHeight}`);
  }
}
if (statSync(splashPath).size > 900 * 1024) {
  failures.push("apps/mobile/assets/splash.png should stay under 900KB to avoid slowing native startup");
}

for (const script of [
  "eas:whoami",
  "mobile:build:android:preview",
  "mobile:build:ios:preview",
  "mobile:build:android:production",
  "mobile:build:ios:production",
  "mobile:submit:android",
  "mobile:submit:ios",
]) {
  const value = scripts[script] ?? "";
  const expectedCache = script === "eas:whoami" ? "npm_config_cache=.npm-cache" : "npm_config_cache=../../.npm-cache";
  if (!value.includes(expectedCache) || !value.includes("npx eas-cli")) {
    failures.push(`package.json scripts.${script} must run through eas-cli with local npm cache`);
  }
}

for (const script of [
  "mobile:build:android:preview",
  "mobile:build:ios:preview",
  "mobile:build:android:production",
  "mobile:build:ios:production",
  "mobile:submit:android",
  "mobile:submit:ios",
]) {
  if (!scripts[script]?.startsWith("cd apps/mobile &&")) {
    failures.push(`package.json scripts.${script} must run from apps/mobile`);
  }
}

for (const profile of ["preview", "production"]) {
  if (!easBuild[profile]) {
    failures.push(`eas.json missing build.${profile}`);
  }
}

for (const profile of ["development", "preview", "production"]) {
  const value = easBuild[profile]?.env?.EXPO_PUBLIC_API_BASE_URL;
  if (value !== "https://lalema.onrender.com") {
    failures.push(`eas.json build.${profile}.env.EXPO_PUBLIC_API_BASE_URL must point to production Render API`);
  }
}

for (const key of ["NSCameraUsageDescription", "NSPhotoLibraryUsageDescription"]) {
  const value = infoPlist[key];
  if (!value || !value.includes("辅助填写")) {
    failures.push(`apps/mobile/app.json ${key} must explain photo use as auxiliary record filling`);
  }
}

for (const permission of ["CAMERA", "READ_MEDIA_IMAGES"]) {
  if (!androidPermissions.includes(permission)) {
    failures.push(`apps/mobile/app.json android.permissions missing ${permission}`);
  }
}

requireIncludes("apps/mobile/app/_layout.tsx", [
  'import * as SplashScreen from "expo-splash-screen";',
  "SplashScreen.preventAutoHideAsync",
  "SplashScreen.hideAsync",
  "LaunchScreen",
  'require("../assets/adaptive-icon.png")',
  "launchIcon",
  "轻松记录身体信号",
  "stackRoutes",
  'animation: "none"',
  '"index"',
  '"trends"',
  '"profile"',
  '"export"',
  '"privacy"',
  '"ai-info"',
  '"about"',
  '"reminder-info"',
  '"support"',
]);

requireIncludes("apps/mobile/app/record.tsx", [
  "requestCameraPermissionsAsync",
  "requestMediaLibraryPermissionsAsync",
  "从相册选择",
  "AI 识别服务暂不可用",
  "你仍然可以手动",
  "disabledButton",
]);

requireIncludes("apps/mobile/app/profile.tsx", [
  'import * as Updates from "expo-updates";',
  "checkForUpdateAsync",
  "fetchUpdateAsync",
  "reloadAsync",
  "checkOtaUpdate",
  "正在下载在线更新",
  "apkDownloadProgress",
  "apkDownloadVisible",
  "downloadFill",
  "downloadPercent",
  "confirmClearAllRecords",
  "downloadUrl",
  "Linking.openURL",
  'openRoute("/export")',
  'openRoute("/privacy")',
  'openRoute("/ai-info")',
  'openRoute("/support")',
]);

requireIncludes("apps/mobile/src/utils/apkInstaller.ts", [
  "createDownloadResumable",
  "totalBytesWritten",
  "totalBytesExpectedToWrite",
  "onProgress",
]);

requireIncludes("apps/mobile/app/export.tsx", [
  "导出 JSON",
  "导出 CSV",
  "buildRecordsExportPayload",
  "buildRecordsCsv",
  "SecondaryPage",
  "backHref={backHref}",
]);

requireIncludes("apps/mobile/app/support.tsx", [
  "发送反馈",
  "submitFeedback",
  "SecondaryPage",
  "backHref={backHref}",
]);

requireIncludes("apps/mobile/src/hooks/useAndroidBackHref.ts", [
  'Platform.OS !== "android"',
  '"hardwareBackPress"',
  "useAndroidBackAction",
  "router.replace(href)",
  "return true",
]);

requireIncludes("apps/mobile/src/components/SecondaryPage.tsx", [
  "useCallback",
  "useAndroidBackAction(goBack)",
  "onBack",
  "returnToMainHref(backHref)",
]);

requireNotIncludes("apps/mobile/src/hooks/useAndroidBackHref.ts", [
  "router.dismissTo",
  "requestAnimationFrame",
  "window.location.assign",
  "pendingMainHref",
]);

requireNotIncludes("apps/mobile/app/_layout.tsx", [
  "AppShell",
  "isMainPath(pathname)",
  "mainSlider",
  "peekPendingMainHref",
  "consumePendingMainHref",
  "router.replace(pendingHref)",
]);

requireIncludes("apps/mobile/src/components/MainTabBar.tsx", [
  "router.replace(route.path as Href)",
  "route.path !== activePath",
  "activePath",
  "tabShell",
]);

requireIncludes("apps/mobile/app/index.tsx", ['<MainTabBar activePath="/" />']);
requireIncludes("apps/mobile/app/profile.tsx", ['<MainTabBar activePath="/profile" />']);
requireIncludes("apps/mobile/app/trends.tsx", ['<MainTabBar activePath="/trends" />']);

requireIncludes("apps/mobile/app/about.tsx", ['backHref="/knowledge"']);

requireIncludes("packages/shared/src/recordsExport.ts", [
  "buildRecordsExportPayload",
  "buildRecordsCsv",
  "escapeCsvCell",
]);

requireIncludes("apps/mobile/app/trends.tsx", [
  "hasEnoughData",
  "记录还不多",
  "继续记录几天后",
]);

requireIncludes("apps/mobile/app/privacy.tsx", ["本地保存", "照片处理", "数据导出", "清空数据"]);
requireIncludes("apps/mobile/app/ai-info.tsx", ["识别内容", "结果需要确认", "失败也能继续", "不做诊断"]);
requireIncludes("apps/mobile/app/reminder-info.tsx", ["提醒原则", "可能提醒的情况", "记录少时不提醒", "当前版本说明"]);
requireIncludes("apps/mobile/app/about.tsx", ["产品定位", "适合怎么用", "当前版本", "重要说明"]);
requireIncludes("apps/mobile/app/support.tsx", ["反馈时带上这些信息", "不要发送敏感照片", "数据问题先导出备份", "当前联系方式"]);

const bottomSheetSource = read("apps/mobile/src/components/BottomSheetModal.tsx");
if (bottomSheetSource.includes("startedNearTop || contentIsAtTop") || bottomSheetSource.includes("(startedNearTop || contentIsAtTop)")) {
  failures.push("BottomSheetModal should not start drag dismissal from the entire content area.");
}
for (const snippet of ["nestedScrollEnabled", "keyboardShouldPersistTaps", "styles.dragZone", "dragZoneWidth", "dragZoneHeight"]) {
  if (!bottomSheetSource.includes(snippet)) {
    failures.push(`BottomSheetModal missing native scroll/drag guard: ${snippet}`);
  }
}

requireIncludes("apps/mobile/.env.example", [
  "EXPO_PUBLIC_API_BASE_URL=https://lalema.onrender.com",
  "http://127.0.0.1:3000",
  "http://10.0.2.2:3000",
]);

requireIncludes("docs/mobile-release.md", [
  "npm run launch:check",
  "npm run mobile:build:ios:preview",
  "npm run mobile:build:android:preview",
  "npm run mobile:build:ios:production",
  "npm run mobile:build:android:production",
  "npm_config_cache=.npm-cache npx eas-cli login",
  "docs/store-listing.md",
  "docs/internal-test-plan.md",
  "CHANGELOG.md",
  "轻量观察身体信号，不做诊断",
]);

requireIncludes("docs/version-roadmap.md", [
  "0.1.x",
  "0.2.0",
  "0.3.0",
  "1.0.0",
  "CHANGELOG.md",
]);

requireIncludes("CHANGELOG.md", [
  "0.1.0",
  "Android preview",
  "测试重点",
]);

requireIncludes("docs/internal-test-plan.md", [
  "npm run eas:whoami",
  "npm run mobile:build:android:preview",
  "npm run mobile:build:ios:preview",
  "拍照和相册权限失败时有兜底",
  "导出 JSON/CSV 可用",
]);

requireIncludes("docs/store-listing.md", [
  "顺手记一下身体信号",
  "不做疾病诊断",
  "记录默认保存在本地",
  "docs/privacy-policy.md",
  "docs/support.md",
  "相机权限",
  "相册权限",
]);

requireIncludes("docs/privacy-policy.md", [
  "记录时间",
  "照片如何处理",
  "当前版本默认将记录保存在当前设备本地",
  "不做诊断",
]);

requireIncludes("docs/support.md", [
  "拍照识别失败怎么办",
  "数据会不会自动上传",
  "清空本地数据后能恢复吗",
  "不建议发送敏感照片",
]);

const checkLocalRoutes = async () => {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 1500);
  const routes = ["/", "/record", "/trends", "/profile", "/privacy", "/ai-info", "/about", "/reminder-info", "/support", "/history"];

  try {
    for (const route of routes) {
      const response = await fetch(`http://localhost:8081${route}`, { signal: controller.signal });
      if (response.status !== 200) {
        failures.push(`Expo web route ${route} returned ${response.status}`);
      }
    }
  } catch {
    warnings.push("Expo server was not reachable at http://localhost:8081; skipped live route checks");
  } finally {
    clearTimeout(timeout);
  }
};

await checkLocalRoutes();

for (const warning of warnings) {
  console.warn(`Warning: ${warning}`);
}

if (failures.length > 0) {
  console.error(failures.join("\n"));
  process.exit(1);
}

console.log("Launch readiness check passed");
