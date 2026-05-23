import type { BowelRecord } from "./records";

export type RecordsExportPayload = {
  app: "拉了吗";
  schemaVersion: 1;
  exportedAt: string;
  deviceId: string;
  recordCount: number;
  note: string;
  records: BowelRecord[];
};

export const buildRecordsExportPayload = (records: BowelRecord[], deviceId: string, exportedAt = new Date().toISOString()): RecordsExportPayload => ({
  app: "拉了吗",
  schemaVersion: 1,
  exportedAt,
  deviceId,
  recordCount: records.length,
  note: "本导出包含本机排便记录文本数据与照片引用信息，不包含照片原图文件。",
  records,
});

export const recordsCsvHeaders = ["记录时间", "Bristol类型", "颜色", "形态", "状态倾向", "备注", "可能相关", "输入方式", "照片保存", "AI说明"];

export const escapeCsvCell = (value: unknown): string => {
  const text = String(value ?? "");
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

export const buildRecordsCsv = (records: BowelRecord[]): string => {
  const rows = records.map((record) => [
    record.recordedAt,
    `${record.bristolType}型`,
    record.color,
    record.shape,
    record.tendency,
    record.notes,
    record.habits.join("、"),
    record.inputType === "photo" ? "拍照" : "手动",
    record.photoRetention === "keep_for_history" ? "保留照片引用" : "不保存原图",
    record.aiExplanation,
  ]);

  return [recordsCsvHeaders, ...rows].map((row) => row.map(escapeCsvCell).join(",")).join("\n");
};
