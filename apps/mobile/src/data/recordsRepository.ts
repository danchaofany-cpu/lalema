import type { BowelRecord, HabitTag } from "@lalema/shared";
import * as SQLite from "expo-sqlite";

type RecordRow = {
  id: string;
  user_id: string;
  recorded_at: string;
  input_type: BowelRecord["inputType"];
  bristol_type: number;
  color: string;
  shape: string;
  tendency: BowelRecord["tendency"];
  confidence: number;
  ai_explanation: string;
  user_edited: number;
  photo_local_uri: string | null;
  photo_remote_key: string | null;
  photo_retention: BowelRecord["photoRetention"];
  notes: string;
  habits_json: string;
  device_id: string;
  sync_status: BowelRecord["syncStatus"];
  last_synced_at: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
};

let databasePromise: Promise<SQLite.SQLiteDatabase> | null = null;

const getDatabase = async () => {
  databasePromise ??= SQLite.openDatabaseAsync("lalema.db");
  return databasePromise;
};

export const initializeRecordsRepository = async () => {
  const database = await getDatabase();
  await database.execAsync(`
    CREATE TABLE IF NOT EXISTS bowel_records (
      id TEXT PRIMARY KEY NOT NULL,
      user_id TEXT NOT NULL,
      recorded_at TEXT NOT NULL,
      input_type TEXT NOT NULL,
      bristol_type INTEGER NOT NULL,
      color TEXT NOT NULL,
      shape TEXT NOT NULL,
      tendency TEXT NOT NULL,
      confidence REAL NOT NULL,
      ai_explanation TEXT NOT NULL,
      user_edited INTEGER NOT NULL,
      photo_local_uri TEXT,
      photo_remote_key TEXT,
      photo_retention TEXT NOT NULL,
      notes TEXT NOT NULL,
      habits_json TEXT NOT NULL,
      device_id TEXT NOT NULL DEFAULT 'guest-device',
      sync_status TEXT NOT NULL DEFAULT 'pending',
      last_synced_at TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      deleted_at TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_bowel_records_recorded_at ON bowel_records(recorded_at);
    CREATE INDEX IF NOT EXISTS idx_bowel_records_deleted_at ON bowel_records(deleted_at);
  `);
  await ensureColumn(database, "confidence", "REAL NOT NULL DEFAULT 1");
  await ensureColumn(database, "ai_explanation", "TEXT NOT NULL DEFAULT ''");
  await ensureColumn(database, "device_id", "TEXT NOT NULL DEFAULT 'guest-device'");
  await ensureColumn(database, "sync_status", "TEXT NOT NULL DEFAULT 'pending'");
  await ensureColumn(database, "last_synced_at", "TEXT");
};

const ensureColumn = async (database: SQLite.SQLiteDatabase, columnName: string, definition: string) => {
  const columns = await database.getAllAsync<{ name: string }>("PRAGMA table_info(bowel_records)");
  if (!columns.some((column) => column.name === columnName)) {
    await database.execAsync(`ALTER TABLE bowel_records ADD COLUMN ${columnName} ${definition}`);
  }
};

const rowToRecord = (row: RecordRow): BowelRecord => {
  return {
    id: row.id,
    userId: row.user_id,
    recordedAt: row.recorded_at,
    inputType: row.input_type,
    bristolType: row.bristol_type as BowelRecord["bristolType"],
    color: row.color,
    shape: row.shape,
    tendency: row.tendency,
    confidence: row.confidence,
    aiExplanation: row.ai_explanation,
    userEdited: row.user_edited === 1,
    photoLocalUri: row.photo_local_uri,
    photoRemoteKey: row.photo_remote_key,
    photoRetention: row.photo_retention,
    notes: row.notes,
    habits: JSON.parse(row.habits_json) as HabitTag[],
    deviceId: row.device_id,
    syncStatus: row.sync_status,
    lastSyncedAt: row.last_synced_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    deletedAt: row.deleted_at,
  };
};

export const listRecords = async (): Promise<BowelRecord[]> => {
  await initializeRecordsRepository();
  const database = await getDatabase();
  const rows = await database.getAllAsync<RecordRow>("SELECT * FROM bowel_records ORDER BY recorded_at DESC, created_at DESC");
  return rows.map(rowToRecord);
};

export const upsertRecord = async (record: BowelRecord): Promise<void> => {
  await initializeRecordsRepository();
  const database = await getDatabase();

  await database.runAsync(
    `INSERT INTO bowel_records (
      id,
      user_id,
      recorded_at,
      input_type,
      bristol_type,
      color,
      shape,
      tendency,
      confidence,
      ai_explanation,
      user_edited,
      photo_local_uri,
      photo_remote_key,
      photo_retention,
      notes,
      habits_json,
      device_id,
      sync_status,
      last_synced_at,
      created_at,
      updated_at,
      deleted_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      user_id = excluded.user_id,
      recorded_at = excluded.recorded_at,
      input_type = excluded.input_type,
      bristol_type = excluded.bristol_type,
      color = excluded.color,
      shape = excluded.shape,
      tendency = excluded.tendency,
      confidence = excluded.confidence,
      ai_explanation = excluded.ai_explanation,
      user_edited = excluded.user_edited,
      photo_local_uri = excluded.photo_local_uri,
      photo_remote_key = excluded.photo_remote_key,
      photo_retention = excluded.photo_retention,
      notes = excluded.notes,
      habits_json = excluded.habits_json,
      device_id = excluded.device_id,
      sync_status = excluded.sync_status,
      last_synced_at = excluded.last_synced_at,
      updated_at = excluded.updated_at,
      deleted_at = excluded.deleted_at`,
    record.id,
    record.userId,
    record.recordedAt,
    record.inputType,
    record.bristolType,
    record.color,
    record.shape,
    record.tendency,
    record.confidence,
    record.aiExplanation,
    record.userEdited ? 1 : 0,
    record.photoLocalUri,
    record.photoRemoteKey,
    record.photoRetention,
    record.notes,
    JSON.stringify(record.habits),
    record.deviceId,
    record.syncStatus,
    record.lastSyncedAt,
    record.createdAt,
    record.updatedAt,
    record.deletedAt,
  );
};

export const softDeleteRecordById = async (id: string, deletedAt: string): Promise<void> => {
  await initializeRecordsRepository();
  const database = await getDatabase();
  await database.runAsync(
    "UPDATE bowel_records SET updated_at = ?, deleted_at = ?, sync_status = 'pending', last_synced_at = NULL WHERE id = ?",
    deletedAt,
    deletedAt,
    id,
  );
};

export const softDeleteAllRecords = async (deletedAt: string): Promise<void> => {
  await initializeRecordsRepository();
  const database = await getDatabase();
  await database.runAsync(
    "UPDATE bowel_records SET updated_at = ?, deleted_at = ?, sync_status = 'pending', last_synced_at = NULL WHERE deleted_at IS NULL",
    deletedAt,
    deletedAt,
  );
};
