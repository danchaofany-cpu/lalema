import type { BowelRecord } from "./records";

export function mergeBowelRecords(localRecords: BowelRecord[], remoteRecords: BowelRecord[]): BowelRecord[] {
  const byId = new Map<string, BowelRecord>();

  for (const record of localRecords) {
    byId.set(record.id, record);
  }

  for (const remoteRecord of remoteRecords) {
    const localRecord = byId.get(remoteRecord.id);
    if (!localRecord || shouldUseRemote(localRecord, remoteRecord)) {
      byId.set(remoteRecord.id, remoteRecord);
    }
  }

  return Array.from(byId.values()).sort((a, b) => b.recordedAt.localeCompare(a.recordedAt));
}

function shouldUseRemote(localRecord: BowelRecord, remoteRecord: BowelRecord) {
  return new Date(remoteRecord.updatedAt).getTime() >= new Date(localRecord.updatedAt).getTime();
}
