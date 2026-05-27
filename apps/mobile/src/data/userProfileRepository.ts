import * as SQLite from "expo-sqlite";

export type UserProfile = {
  avatarUri: string | null;
  displayName: string;
};

const DATABASE_NAME = "lalema.db";
const PROFILE_KEY = "userProfile";
const defaultProfile: UserProfile = {
  avatarUri: null,
  displayName: "匿名设备档案",
};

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

export const getUserProfile = async (): Promise<UserProfile> => {
  await initializeSettings();
  const database = await getDatabase();
  const existing = await database.getFirstAsync<{ value: string }>("SELECT value FROM app_settings WHERE key = ?", PROFILE_KEY);
  if (!existing?.value) {
    return defaultProfile;
  }

  try {
    const parsed = JSON.parse(existing.value) as Partial<UserProfile>;
    return normalizeProfile(parsed);
  } catch {
    return defaultProfile;
  }
};

export const saveUserProfile = async (profile: UserProfile): Promise<UserProfile> => {
  const normalized = normalizeProfile(profile);
  await initializeSettings();
  const database = await getDatabase();
  await database.runAsync(
    `INSERT INTO app_settings (key, value, updated_at)
     VALUES (?, ?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
    PROFILE_KEY,
    JSON.stringify(normalized),
    new Date().toISOString(),
  );
  return normalized;
};

const normalizeProfile = (profile: Partial<UserProfile>): UserProfile => {
  const displayName = profile.displayName?.trim().slice(0, 16) || defaultProfile.displayName;
  const avatarUri = typeof profile.avatarUri === "string" && profile.avatarUri.trim() ? profile.avatarUri.trim() : null;

  return {
    avatarUri,
    displayName,
  };
};
