import { describe, expect, it } from "vitest";
import { createManualRecord } from "./records";
import { buildRecordsCsv, buildRecordsExportPayload, escapeCsvCell } from "./recordsExport";

describe("records export helpers", () => {
  it("builds a versioned export payload", () => {
    const record = createManualRecord({
      bristolType: 4,
      color: "黄褐色",
      recordedAt: "2026-05-24T08:00:00.000Z",
      notes: "",
      habits: [],
    });

    const payload = buildRecordsExportPayload([record], "device_123", "2026-05-24T09:00:00.000Z");

    expect(payload.schemaVersion).toBe(1);
    expect(payload.deviceId).toBe("device_123");
    expect(payload.recordCount).toBe(1);
    expect(payload.records[0]?.id).toBe(record.id);
  });

  it("escapes csv cells with commas, quotes, and line breaks", () => {
    expect(escapeCsvCell('喝水少, "有点干"\n早餐后')).toBe('"喝水少, ""有点干""\n早餐后"');
  });

  it("builds a csv table for records", () => {
    const record = createManualRecord({
      bristolType: 4,
      color: "黄褐色",
      recordedAt: "2026-05-24T08:00:00.000Z",
      notes: "早餐后, 感觉还好",
      habits: ["饮水较少", "熬夜"],
    });

    const csv = buildRecordsCsv([record]);

    expect(csv).toContain("记录时间,Bristol类型,颜色");
    expect(csv).toContain("2026-05-24T08:00:00.000Z,4型,黄褐色");
    expect(csv).toContain('"早餐后, 感觉还好"');
    expect(csv).toContain("饮水较少、熬夜");
  });
});
