import type { BowelRecord } from "./records";

export type MergeDecisionAction = "kept_local" | "added_remote" | "used_remote";

export type MergeDecisionReason = "local_only" | "remote_only" | "remote_newer" | "local_newer" | "same_updated_at_remote_preferred";

export type MergeDecision = {
  recordId: string;
  action: MergeDecisionAction;
  reason: MergeDecisionReason;
};

export type MergeReport = {
  mergedRecords: BowelRecord[];
  decisions: MergeDecision[];
};

export function mergeBowelRecords(localRecords: BowelRecord[], remoteRecords: BowelRecord[]): BowelRecord[] {
  return mergeBowelRecordsWithReport(localRecords, remoteRecords).mergedRecords;
}

export function mergeBowelRecordsWithReport(localRecords: BowelRecord[], remoteRecords: BowelRecord[]): MergeReport {
  const byId = new Map<string, BowelRecord>();
  const decisions: MergeDecision[] = [];
  const remoteIds = new Set(remoteRecords.map((record) => record.id));

  for (const record of localRecords) {
    byId.set(record.id, record);
    if (!remoteIds.has(record.id)) {
      decisions.push({ recordId: record.id, action: "kept_local", reason: "local_only" });
    }
  }

  for (const remoteRecord of remoteRecords) {
    const localRecord = byId.get(remoteRecord.id);
    if (!localRecord) {
      byId.set(remoteRecord.id, remoteRecord);
      decisions.push({ recordId: remoteRecord.id, action: "added_remote", reason: "remote_only" });
      continue;
    }

    const comparison = compareUpdatedAt(localRecord, remoteRecord);
    if (comparison <= 0) {
      byId.set(remoteRecord.id, remoteRecord);
      decisions.push({
        recordId: remoteRecord.id,
        action: "used_remote",
        reason: comparison === 0 ? "same_updated_at_remote_preferred" : "remote_newer",
      });
    } else {
      decisions.push({ recordId: remoteRecord.id, action: "kept_local", reason: "local_newer" });
    }
  }

  return {
    mergedRecords: Array.from(byId.values()).sort((a, b) => b.recordedAt.localeCompare(a.recordedAt)),
    decisions,
  };
}

function compareUpdatedAt(localRecord: BowelRecord, remoteRecord: BowelRecord) {
  return new Date(localRecord.updatedAt).getTime() - new Date(remoteRecord.updatedAt).getTime();
}
