import * as SQLite from "expo-sqlite";
import { Platform } from "react-native";

export type UserProfile = {
  avatarUri: string | null;
  builtinAvatarId: BuiltinAvatarId | null;
  displayName: string;
};

export type BuiltinAvatarId = "blue" | "green" | "orange" | "pink" | "purple" | "yellow";

const DATABASE_NAME = "lalema.db";
const PROFILE_KEY = "userProfile";
const WEB_STORAGE_KEY = "lalema:user-profile";
const builtinAvatarIds: BuiltinAvatarId[] = ["blue", "pink", "yellow", "purple", "green", "orange"];
const defaultProfile: UserProfile = {
  avatarUri: null,
  builtinAvatarId: "blue",
  displayName: "便便观察员",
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
  try {
    if (Platform.OS === "web" && typeof localStorage !== "undefined") {
      const stored = localStorage.getItem(WEB_STORAGE_KEY);
      if (stored) {
        return normalizeProfile(JSON.parse(stored) as Partial<UserProfile>);
      }
    }

    await initializeSettings();
    const database = await getDatabase();
    const existing = await database.getFirstAsync<{ value: string }>("SELECT value FROM app_settings WHERE key = ?", PROFILE_KEY);
    if (!existing?.value) {
      return defaultProfile;
    }

    const parsed = JSON.parse(existing.value) as Partial<UserProfile>;
    return normalizeProfile(parsed);
  } catch {
    return defaultProfile;
  }
};

export const saveUserProfile = async (profile: UserProfile): Promise<UserProfile> => {
  const normalized = normalizeProfile(profile);
  const payload = JSON.stringify(normalized);

  if (Platform.OS === "web" && typeof localStorage !== "undefined") {
    localStorage.setItem(WEB_STORAGE_KEY, payload);
  }

  try {
    await initializeSettings();
    const database = await getDatabase();
    await database.runAsync(
      `INSERT INTO app_settings (key, value, updated_at)
       VALUES (?, ?, ?)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
      PROFILE_KEY,
      payload,
      new Date().toISOString(),
    );
  } catch (error) {
    if (Platform.OS !== "web") {
      throw error;
    }
  }

  return normalized;
};

const normalizeProfile = (profile: Partial<UserProfile>): UserProfile => {
  const rawDisplayName = profile.displayName?.trim().slice(0, 16);
  const displayName = !rawDisplayName || rawDisplayName === "匿名设备档案" ? defaultProfile.displayName : rawDisplayName;
  const avatarUri = typeof profile.avatarUri === "string" && profile.avatarUri.trim() ? profile.avatarUri.trim() : null;
  const builtinAvatarId =
    !avatarUri && builtinAvatarIds.includes(profile.builtinAvatarId as BuiltinAvatarId) ? (profile.builtinAvatarId as BuiltinAvatarId) : avatarUri ? null : defaultProfile.builtinAvatarId;

  return {
    avatarUri,
    builtinAvatarId,
    displayName,
  };
};
