import { BadRequestException, Injectable } from "@nestjs/common";
import type { AppVersionResponse, FeedbackRequest, FeedbackResponse } from "@lalema/shared";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";

type FeedbackEntry = FeedbackRequest & {
  id: string;
  receivedAt: string;
};

const defaultFeedbackFile = "runtime/feedback.json";
const defaultLatestVersion = "0.1.7";
const defaultDownloadUrl = "https://expo.dev/artifacts/eas/4pm7DTXSmP9nJVks7fYM7X.apk";

@Injectable()
export class AppService {
  getVersion(currentVersion = "0.1.0"): AppVersionResponse {
    const latestVersion = process.env.APP_LATEST_VERSION ?? defaultLatestVersion;
    const minSupportedVersion = process.env.APP_MIN_SUPPORTED_VERSION ?? "0.1.0";
    const notes = parseNotes(process.env.APP_UPDATE_NOTES);
    const updateAvailable = compareVersions(latestVersion, currentVersion) > 0;

    return {
      currentVersion,
      latestVersion,
      minSupportedVersion,
      updateAvailable,
      forceUpdate: compareVersions(minSupportedVersion, currentVersion) > 0 || process.env.APP_FORCE_UPDATE === "true",
      title: process.env.APP_UPDATE_TITLE ?? (updateAvailable ? "发现新版本" : "当前已是最新版本"),
      notes: notes.length > 0 ? notes : ["优化记录体验和稳定性"],
      downloadUrl: process.env.APP_DOWNLOAD_URL || defaultDownloadUrl,
      checkedAt: new Date().toISOString(),
    };
  }

  async submitFeedback(request: FeedbackRequest): Promise<FeedbackResponse> {
    const message = request.message?.trim();
    if (!message) {
      throw new BadRequestException("Feedback message is required");
    }
    if (message.length > 1000) {
      throw new BadRequestException("Feedback message is too long");
    }

    const entry: FeedbackEntry = {
      appVersion: sanitize(request.appVersion, 40),
      contact: sanitize(request.contact, 120),
      deviceId: sanitize(request.deviceId, 80),
      id: `feedback_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      message,
      page: sanitize(request.page, 80),
      platform: sanitize(request.platform, 40),
      receivedAt: new Date().toISOString(),
    };

    await appendFeedback(entry);

    return {
      id: entry.id,
      message: "反馈已收到，感谢你帮助我们改进。",
      receivedAt: entry.receivedAt,
      status: "received",
    };
  }
}

const parseNotes = (value: string | undefined) =>
  value
    ?.split("|")
    .map((note) => note.trim())
    .filter(Boolean) ?? [];

const compareVersions = (left: string, right: string) => {
  const leftParts = toVersionParts(left);
  const rightParts = toVersionParts(right);
  const length = Math.max(leftParts.length, rightParts.length);
  for (let index = 0; index < length; index += 1) {
    const diff = (leftParts[index] ?? 0) - (rightParts[index] ?? 0);
    if (diff !== 0) {
      return diff;
    }
  }
  return 0;
};

const toVersionParts = (version: string) =>
  version
    .split(/[.-]/)
    .map((part) => Number.parseInt(part, 10))
    .filter((part) => Number.isFinite(part));

const sanitize = (value: string | undefined, maxLength: number) => {
  const trimmed = value?.trim();
  return trimmed ? trimmed.slice(0, maxLength) : undefined;
};

const appendFeedback = async (entry: FeedbackEntry) => {
  const filePath = process.env.FEEDBACK_FILE ?? defaultFeedbackFile;
  let existing: FeedbackEntry[] = [];
  try {
    const content = await readFile(filePath, "utf-8");
    const parsed = JSON.parse(content) as unknown;
    existing = Array.isArray(parsed) ? (parsed as FeedbackEntry[]) : [];
  } catch {
    existing = [];
  }

  await mkdir(dirname(filePath), { recursive: true });
  await writeFile(filePath, JSON.stringify([entry, ...existing].slice(0, 500), null, 2));
};
