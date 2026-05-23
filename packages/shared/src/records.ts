export type RecordInputType = "photo" | "manual";

export type BristolType = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export type StoolTendency = "偏干" | "正常" | "偏稀" | "需留意";

export type PhotoRetention = "no_upload" | "delete_after_analysis" | "keep_for_history";

export type SyncStatus = "pending" | "synced" | "failed";

export type HabitTag =
  | "饮水充足"
  | "饮水较少"
  | "辛辣"
  | "油腻"
  | "蔬果"
  | "运动"
  | "熬夜"
  | "压力";

export type BowelRecord = {
  id: string;
  userId: string;
  recordedAt: string;
  inputType: RecordInputType;
  bristolType: BristolType;
  color: string;
  shape: string;
  tendency: StoolTendency;
  confidence: number;
  aiExplanation: string;
  userEdited: boolean;
  photoLocalUri: string | null;
  photoRemoteKey: string | null;
  photoRetention: PhotoRetention;
  notes: string;
  habits: HabitTag[];
  deviceId: string;
  syncStatus: SyncStatus;
  lastSyncedAt: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
};

export const DEFAULT_DEVICE_ID = "guest-device";

export type CreateManualRecordInput = {
  bristolType: BristolType;
  color: string;
  tendency?: StoolTendency;
  recordedAt: string;
  notes: string;
  habits: HabitTag[];
  deviceId?: string;
};

export type CreatePhotoRecordInput = CreateManualRecordInput & {
  confidence?: number;
  aiExplanation?: string;
  photoLocalUri: string;
  photoRemoteKey?: string | null;
  photoRetention: PhotoRetention;
};

export type UpdateManualRecordInput = {
  bristolType: BristolType;
  color: string;
  tendency?: StoolTendency;
  notes: string;
  habits: HabitTag[];
};

export const BRISTOL_TYPES: Array<{ value: BristolType; label: string; tendency: StoolTendency }> = [
  { value: 1, label: "分离硬块", tendency: "偏干" },
  { value: 2, label: "块状", tendency: "偏干" },
  { value: 3, label: "表面裂纹", tendency: "正常" },
  { value: 4, label: "光滑柔软", tendency: "正常" },
  { value: 5, label: "柔软块状", tendency: "正常" },
  { value: 6, label: "糊状", tendency: "偏稀" },
  { value: 7, label: "水样", tendency: "偏稀" },
];

export const getBristolLabel = (type: BristolType): string => {
  return BRISTOL_TYPES.find((item) => item.value === type)?.label ?? "未知";
};

export const summarizeTendency = (type: BristolType): StoolTendency => {
  return BRISTOL_TYPES.find((item) => item.value === type)?.tendency ?? "需留意";
};

export const createManualRecord = (input: CreateManualRecordInput): BowelRecord => {
  const now = new Date().toISOString();

  return {
    id: `local_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`,
    userId: "guest",
    recordedAt: input.recordedAt,
    inputType: "manual",
    bristolType: input.bristolType,
    color: input.color,
    shape: getBristolLabel(input.bristolType),
    tendency: input.tendency ?? summarizeTendency(input.bristolType),
    confidence: 1,
    aiExplanation: "",
    userEdited: true,
    photoLocalUri: null,
    photoRemoteKey: null,
    photoRetention: "no_upload",
    notes: input.notes,
    habits: input.habits,
    deviceId: input.deviceId ?? DEFAULT_DEVICE_ID,
    syncStatus: "pending",
    lastSyncedAt: null,
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
  };
};

export const createPhotoRecord = (input: CreatePhotoRecordInput): BowelRecord => {
  const record = createManualRecord(input);

  return {
    ...record,
    inputType: "photo",
    confidence: input.confidence ?? record.confidence,
    aiExplanation: input.aiExplanation ?? record.aiExplanation,
    userEdited: input.aiExplanation ? false : record.userEdited,
    photoLocalUri: input.photoLocalUri,
    photoRemoteKey: input.photoRemoteKey ?? null,
    photoRetention: input.photoRetention,
  };
};

export const updateManualRecord = (record: BowelRecord, input: UpdateManualRecordInput): BowelRecord => {
  return {
    ...record,
    bristolType: input.bristolType,
    color: input.color,
    shape: getBristolLabel(input.bristolType),
    tendency: input.tendency ?? summarizeTendency(input.bristolType),
    notes: input.notes,
    habits: input.habits,
    userEdited: true,
    syncStatus: "pending",
    lastSyncedAt: null,
    updatedAt: new Date().toISOString(),
  };
};

export const softDeleteRecord = (record: BowelRecord): BowelRecord => {
  const now = new Date().toISOString();

  return {
    ...record,
    syncStatus: "pending",
    lastSyncedAt: null,
    updatedAt: now,
    deletedAt: now,
  };
};

export const markRecordSynced = (record: BowelRecord, syncedAt = new Date().toISOString()): BowelRecord => {
  return {
    ...record,
    syncStatus: "synced",
    lastSyncedAt: syncedAt,
  };
};

export const markRecordSyncFailed = (record: BowelRecord): BowelRecord => {
  return {
    ...record,
    syncStatus: "failed",
    lastSyncedAt: null,
  };
};
