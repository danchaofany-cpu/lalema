import { validateBowelRecord, type BowelRecord } from "@lalema/shared";

const RECORDS_KEY = "lalema.records";

export const initializeRecordsRepository = async () => {
  if (!window.localStorage.getItem(RECORDS_KEY)) {
    window.localStorage.setItem(RECORDS_KEY, "[]");
  }
};

const readRecords = (): BowelRecord[] => {
  const raw = window.localStorage.getItem(RECORDS_KEY);
  if (!raw) {
    return [];
  }

  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter((value): value is BowelRecord => validateBowelRecord(value).valid);
  } catch {
    return [];
  }
};

const writeRecords = (records: BowelRecord[]) => {
  window.localStorage.setItem(RECORDS_KEY, JSON.stringify(records));
};

export const listRecords = async (): Promise<BowelRecord[]> => {
  await initializeRecordsRepository();
  return readRecords().sort((a, b) => b.recordedAt.localeCompare(a.recordedAt) || b.createdAt.localeCompare(a.createdAt));
};

export const upsertRecord = async (record: BowelRecord): Promise<void> => {
  await initializeRecordsRepository();
  const records = readRecords();
  const index = records.findIndex((candidate) => candidate.id === record.id);
  if (index >= 0) {
    records[index] = record;
  } else {
    records.unshift(record);
  }
  writeRecords(records);
};

export const softDeleteRecordById = async (id: string, deletedAt: string): Promise<void> => {
  await initializeRecordsRepository();
  writeRecords(
    readRecords().map((record) =>
      record.id === id ? { ...record, updatedAt: deletedAt, deletedAt, syncStatus: "pending", lastSyncedAt: null } : record,
    ),
  );
};

export const softDeleteAllRecords = async (deletedAt: string): Promise<void> => {
  await initializeRecordsRepository();
  writeRecords(
    readRecords().map((record) =>
      record.deletedAt === null ? { ...record, updatedAt: deletedAt, deletedAt, syncStatus: "pending", lastSyncedAt: null } : record,
    ),
  );
};
