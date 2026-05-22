import type { BowelRecord, BristolType, HabitTag, PhotoRetention, RecordInputType, StoolTendency, SyncStatus } from "./records";

export type ValidationResult = { valid: true } | { valid: false; errors: string[] };

const BRISTOL_TYPES = new Set<BristolType>([1, 2, 3, 4, 5, 6, 7]);
const INPUT_TYPES = new Set<RecordInputType>(["photo", "manual"]);
const TENDENCIES = new Set<StoolTendency>(["偏干", "正常", "偏稀", "需留意"]);
const PHOTO_RETENTIONS = new Set<PhotoRetention>(["no_upload", "delete_after_analysis", "keep_for_history"]);
const SYNC_STATUSES = new Set<SyncStatus>(["pending", "synced", "failed"]);
const HABIT_TAGS = new Set<HabitTag>(["饮水充足", "饮水较少", "辛辣", "油腻", "蔬果", "运动", "熬夜", "压力"]);

const REQUIRED_STRINGS: Array<keyof BowelRecord> = ["id", "userId", "color", "shape", "deviceId"];
const DATE_FIELDS: Array<keyof BowelRecord> = ["recordedAt", "createdAt", "updatedAt"];
const OPTIONAL_STRINGS: Array<keyof BowelRecord> = ["aiExplanation", "notes"];
const NULLABLE_STRINGS: Array<keyof BowelRecord> = ["photoLocalUri", "photoRemoteKey", "deletedAt", "lastSyncedAt"];

export function validateBowelRecord(value: unknown): ValidationResult {
  const errors: string[] = [];

  if (!isRecord(value)) {
    return { valid: false, errors: ["record must be an object"] };
  }

  for (const field of REQUIRED_STRINGS) {
    if (!isNonEmptyString(value[field])) {
      errors.push(`${field} must be a non-empty string`);
    }
  }

  for (const field of OPTIONAL_STRINGS) {
    if (typeof value[field] !== "string") {
      errors.push(`${field} must be a string`);
    }
  }

  for (const field of NULLABLE_STRINGS) {
    const fieldValue = value[field];
    if (fieldValue !== null && typeof fieldValue !== "string") {
      errors.push(`${field} must be a string or null`);
    }
  }

  for (const field of DATE_FIELDS) {
    if (!isValidDateString(value[field])) {
      errors.push(`${field} must be a valid date string`);
    }
  }

  if (value.deletedAt !== null && !isValidDateString(value.deletedAt)) {
    errors.push("deletedAt must be a valid date string or null");
  }

  if (!BRISTOL_TYPES.has(value.bristolType as BristolType)) {
    errors.push("bristolType must be an integer from 1 to 7");
  }

  if (!INPUT_TYPES.has(value.inputType as RecordInputType)) {
    errors.push("inputType must be either photo or manual");
  }

  if (!TENDENCIES.has(value.tendency as StoolTendency)) {
    errors.push("tendency must be a known stool tendency");
  }

  if (!PHOTO_RETENTIONS.has(value.photoRetention as PhotoRetention)) {
    errors.push("photoRetention must be a known photo retention policy");
  }

  if (!SYNC_STATUSES.has(value.syncStatus as SyncStatus)) {
    errors.push("syncStatus must be a known sync status");
  }

  if (value.lastSyncedAt !== null && !isValidDateString(value.lastSyncedAt)) {
    errors.push("lastSyncedAt must be a valid date string or null");
  }

  if (typeof value.confidence !== "number" || Number.isNaN(value.confidence) || value.confidence < 0 || value.confidence > 1) {
    errors.push("confidence must be a number from 0 to 1");
  }

  if (typeof value.userEdited !== "boolean") {
    errors.push("userEdited must be a boolean");
  }

  if (!Array.isArray(value.habits) || value.habits.some((habit) => !HABIT_TAGS.has(habit as HabitTag))) {
    errors.push("habits must contain only known habit tags");
  }

  return errors.length === 0 ? { valid: true } : { valid: false, errors };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isValidDateString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0 && !Number.isNaN(new Date(value).getTime());
}
