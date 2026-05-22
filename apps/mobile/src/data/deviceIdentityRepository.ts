import * as SQLite from "expo-sqlite";

const DATABASE_NAME = "lalema.db";
const DEVICE_ID_KEY = "deviceId";

let databasePromise: Promise<SQLite.SQLiteDatabase> | null = null;

const getDatabase = async () => {
  databasePromise ??= SQLite.openDatabaseAsync(DATABASE_NAME);
  return databasePromise;
};

const initializeSettings = async () => {
  const database = await getDatabase();
  await database.execAsync(`
    CREATE TABLE IF NOT EXISTS app_settings (
      key TEXT PRIMARY KEY NOT NULL,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);
};

export const getOrCreateDeviceId = async (): Promise<string> => {
  await initializeSettings();
  const database = await getDatabase();
  const existing = await database.getFirstAsync<{ value: string }>("SELECT value FROM app_settings WHERE key = ?", DEVICE_ID_KEY);
  if (existing?.value) {
    return existing.value;
  }

  const deviceId = createAnonymousDeviceId();
  await database.runAsync(
    `INSERT INTO app_settings (key, value, updated_at)
     VALUES (?, ?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
    DEVICE_ID_KEY,
    deviceId,
    new Date().toISOString(),
  );
  return deviceId;
};

const createAnonymousDeviceId = () => {
  return `device_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
};
