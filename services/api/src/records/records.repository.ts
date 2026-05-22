import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { validateBowelRecord, type BowelRecord } from "@lalema/shared";
import { Pool } from "pg";

export interface RecordsRepository {
  load(): Promise<BowelRecord[]>;
  save(records: BowelRecord[]): Promise<void>;
}

export type RecordsRepositoryEnv = {
  DATABASE_URL?: string;
  LALEMA_RECORDS_FILE?: string;
};

export type PostgresQueryable = {
  query: (sql: string, params?: unknown[]) => Promise<{ rows: Array<Record<string, unknown>> }>;
};

export const createRecordsRepositoryFromEnv = (env: RecordsRepositoryEnv = process.env): RecordsRepository => {
  if (env.DATABASE_URL) {
    return new PostgresRecordsRepository(new Pool({ connectionString: env.DATABASE_URL }));
  }

  return new JsonRecordsRepository(env.LALEMA_RECORDS_FILE);
};

export class JsonRecordsRepository implements RecordsRepository {
  constructor(private readonly storagePath = process.env.LALEMA_RECORDS_FILE ?? join(process.cwd(), "runtime", "records.json")) {}

  async load(): Promise<BowelRecord[]> {
    if (!existsSync(this.storagePath)) {
      return [];
    }

    try {
      const parsed = JSON.parse(readFileSync(this.storagePath, "utf8")) as unknown;
      if (!Array.isArray(parsed)) {
        return [];
      }

      return parsed.filter((value): value is BowelRecord => validateBowelRecord(value).valid);
    } catch {
      return [];
    }
  }

  async save(records: BowelRecord[]): Promise<void> {
    mkdirSync(dirname(this.storagePath), { recursive: true });
    writeFileSync(this.storagePath, `${JSON.stringify(records, null, 2)}\n`, "utf8");
  }
}

export class PostgresRecordsRepository implements RecordsRepository {
  constructor(private readonly client: PostgresQueryable) {}

  async load(): Promise<BowelRecord[]> {
    await this.ensureSchema();
    const result = await this.client.query("SELECT data FROM bowel_records ORDER BY recorded_at DESC, created_at DESC", []);
    return result.rows
      .map((row) => row.data)
      .filter((value): value is BowelRecord => validateBowelRecord(value).valid);
  }

  async save(records: BowelRecord[]): Promise<void> {
    await this.ensureSchema();
    for (const record of records) {
      await this.client.query(
        `INSERT INTO bowel_records (
          id,
          user_id,
          device_id,
          recorded_at,
          updated_at,
          deleted_at,
          data
        ) VALUES ($1, $2, $3, $4, $5, $6, $7)
        ON CONFLICT(id) DO UPDATE SET
          user_id = excluded.user_id,
          device_id = excluded.device_id,
          recorded_at = excluded.recorded_at,
          updated_at = excluded.updated_at,
          deleted_at = excluded.deleted_at,
          data = excluded.data`,
        [record.id, record.userId, record.deviceId, record.recordedAt, record.updatedAt, record.deletedAt, record],
      );
    }
  }

  private async ensureSchema(): Promise<void> {
    await this.client.query(
      `CREATE TABLE IF NOT EXISTS bowel_records (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        device_id TEXT NOT NULL,
        recorded_at TIMESTAMPTZ NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL,
        deleted_at TIMESTAMPTZ,
        data JSONB NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_bowel_records_user_device ON bowel_records(user_id, device_id);
      CREATE INDEX IF NOT EXISTS idx_bowel_records_recorded_at ON bowel_records(recorded_at);
      CREATE INDEX IF NOT EXISTS idx_bowel_records_deleted_at ON bowel_records(deleted_at);`,
      [],
    );
  }
}
