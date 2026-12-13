import * as Updates from "expo-updates";
import { Platform } from "react-native";

export const nativeAppVersion = "0.1.7";
export const nativeBuildVersion = "8";
export const otaUpdateVersion = "20260531.5";
export const appDisplayVersion = `${nativeAppVersion}+${otaUpdateVersion}`;
export const compactAppDisplayVersion = `v${nativeAppVersion}-${otaUpdateVersion.slice(4)}`;

const updateId = Updates.updateId?.slice(0, 8);
const launchSource = Platform.OS === "web" ? "web" : Updates.isEmbeddedLaunch ? "embedded" : "ota";

export const appFeedbackVersion = [
  appDisplayVersion,
  `build ${nativeBuildVersion}`,
  launchSource,
  updateId ? `update ${updateId}` : null,
].filter(Boolean).join(" / ");
