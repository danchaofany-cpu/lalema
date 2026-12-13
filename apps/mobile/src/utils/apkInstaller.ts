import * as FileSystem from "expo-file-system/legacy";
import * as IntentLauncher from "expo-intent-launcher";
import { Linking, Platform } from "react-native";

const apkMimeType = "application/vnd.android.package-archive";
const androidViewAction = "android.intent.action.VIEW";
const grantReadUriPermission = 1;

const getSafeApkName = (version: string) => {
  const safeVersion = version.replace(/[^0-9A-Za-z._-]/g, "-") || "latest";
  return `lalema-${safeVersion}.apk`;
};

export type ApkDownloadProgress = {
  bytesExpected: number;
  bytesWritten: number;
  progress: number | null;
};

export const downloadAndOpenApkInstaller = async (
  downloadUrl: string,
  latestVersion: string,
  onProgress?: (progress: ApkDownloadProgress) => void,
) => {
  if (Platform.OS !== "android") {
    await Linking.openURL(downloadUrl);
    return;
  }

  const baseDirectory = FileSystem.cacheDirectory ?? FileSystem.documentDirectory;
  if (!baseDirectory) {
    throw new Error("APK cache directory is unavailable");
  }

  const updateDirectory = `${baseDirectory}apk-updates/`;
  await FileSystem.makeDirectoryAsync(updateDirectory, { intermediates: true });

  const downloadTask = FileSystem.createDownloadResumable(
    downloadUrl,
    `${updateDirectory}${getSafeApkName(latestVersion)}`,
    {},
    ({ totalBytesExpectedToWrite, totalBytesWritten }) => {
      onProgress?.({
        bytesExpected: totalBytesExpectedToWrite,
        bytesWritten: totalBytesWritten,
        progress: totalBytesExpectedToWrite > 0 ? Math.min(1, Math.max(0, totalBytesWritten / totalBytesExpectedToWrite)) : null,
      });
    },
  );
  const downloadResult = await downloadTask.downloadAsync();
  if (!downloadResult) {
    throw new Error("APK download was cancelled");
  }

  if (downloadResult.status < 200 || downloadResult.status >= 300) {
    throw new Error(`APK download failed with status ${downloadResult.status}`);
  }

  const contentUri = await FileSystem.getContentUriAsync(downloadResult.uri);
  await IntentLauncher.startActivityAsync(androidViewAction, {
    data: contentUri,
    flags: grantReadUriPermission,
    type: apkMimeType,
  });
};
