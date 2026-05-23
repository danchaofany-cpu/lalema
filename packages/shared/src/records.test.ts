import { describe, expect, it } from "vitest";
import {
  BRISTOL_TYPES,
  createManualRecord,
  createPhotoRecord,
  markRecordSyncFailed,
  getBristolLabel,
  markRecordSynced,
  softDeleteRecord,
  summarizeTendency,
  updateManualRecord,
} from "./records";

describe("record domain helpers", () => {
  it("defines seven Bristol types", () => {
    expect(BRISTOL_TYPES).toHaveLength(7);
    expect(getBristolLabel(1)).toBe("分离硬块");
    expect(getBristolLabel(4)).toBe("光滑柔软");
    expect(getBristolLabel(7)).toBe("水样");
  });

  it("summarizes tendency from Bristol type", () => {
    expect(summarizeTendency(1)).toBe("偏干");
    expect(summarizeTendency(4)).toBe("正常");
    expect(summarizeTendency(7)).toBe("偏稀");
  });

  it("creates a manual record with safe defaults", () => {
    const record = createManualRecord({
      bristolType: 4,
      color: "棕色",
      recordedAt: "2026-05-21T10:00:00.000Z",
      notes: "早餐后",
      habits: ["饮水充足"],
    });

    expect(record.inputType).toBe("manual");
    expect(record.tendency).toBe("正常");
    expect(record.photoRetention).toBe("no_upload");
    expect(record.userEdited).toBe(true);
    expect(record.aiExplanation).toBe("");
    expect(record.deviceId).toBe("guest-device");
    expect(record.syncStatus).toBe("pending");
    expect(record.lastSyncedAt).toBeNull();
  });

  it("allows users to confirm an explicit tendency", () => {
    const record = createManualRecord({
      bristolType: 4,
      color: "棕色",
      tendency: "需留意",
      recordedAt: "2026-05-21T10:00:00.000Z",
      notes: "今天感觉和平时不太一样",
      habits: [],
    });

    expect(record.tendency).toBe("需留意");
  });

  it("creates a local photo record with explicit retention", () => {
    const record = createPhotoRecord({
      bristolType: 4,
      color: "棕色",
      recordedAt: "2026-05-21T10:00:00.000Z",
      notes: "拍照记录",
      habits: ["蔬果"],
      photoLocalUri: "file:///tmp/photo.jpg",
      photoRetention: "no_upload",
      confidence: 0.72,
      aiExplanation: "AI 初步判断：接近 Bristol 4 型。",
    });

    expect(record.inputType).toBe("photo");
    expect(record.photoLocalUri).toBe("file:///tmp/photo.jpg");
    expect(record.photoRetention).toBe("no_upload");
    expect(record.photoRemoteKey).toBeNull();
    expect(record.confidence).toBe(0.72);
    expect(record.aiExplanation).toContain("AI 初步判断");
    expect(record.userEdited).toBe(false);
  });

  it("updates editable manual record fields", () => {
    const record = createManualRecord({
      bristolType: 4,
      color: "棕色",
      recordedAt: "2026-05-21T10:00:00.000Z",
      notes: "早餐后",
      habits: ["饮水充足"],
    });

    const updated = updateManualRecord(record, {
      bristolType: 2,
      color: "深棕",
      tendency: "需留意",
      notes: "今天喝水少",
      habits: ["饮水较少"],
    });

    expect(updated.id).toBe(record.id);
    expect(updated.bristolType).toBe(2);
    expect(updated.shape).toBe("块状");
    expect(updated.tendency).toBe("需留意");
    expect(updated.color).toBe("深棕");
    expect(updated.notes).toBe("今天喝水少");
    expect(updated.habits).toEqual(["饮水较少"]);
    expect(updated.syncStatus).toBe("pending");
    expect(updated.lastSyncedAt).toBeNull();
    expect(updated.updatedAt >= record.updatedAt).toBe(true);
  });

  it("soft deletes a record", () => {
    const record = createManualRecord({
      bristolType: 4,
      color: "棕色",
      recordedAt: "2026-05-21T10:00:00.000Z",
      notes: "",
      habits: [],
    });

    const deleted = softDeleteRecord(record);

    expect(deleted.id).toBe(record.id);
    expect(deleted.deletedAt).not.toBeNull();
    expect(deleted.updatedAt).toBe(deleted.deletedAt);
    expect(deleted.syncStatus).toBe("pending");
    expect(deleted.lastSyncedAt).toBeNull();
  });

  it("marks a record as synced without changing its update timestamp", () => {
    const record = createManualRecord({
      bristolType: 4,
      color: "棕色",
      recordedAt: "2026-05-21T10:00:00.000Z",
      notes: "",
      habits: [],
    });

    const synced = markRecordSynced(record, "2026-05-22T01:00:00.000Z");

    expect(synced.syncStatus).toBe("synced");
    expect(synced.lastSyncedAt).toBe("2026-05-22T01:00:00.000Z");
    expect(synced.updatedAt).toBe(record.updatedAt);
  });

  it("marks a record sync attempt as failed without changing its update timestamp", () => {
    const record = createManualRecord({
      bristolType: 4,
      color: "棕色",
      recordedAt: "2026-05-21T10:00:00.000Z",
      notes: "",
      habits: [],
    });

    const failed = markRecordSyncFailed(record);

    expect(failed.syncStatus).toBe("failed");
    expect(failed.lastSyncedAt).toBeNull();
    expect(failed.updatedAt).toBe(record.updatedAt);
  });
});
