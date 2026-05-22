import { createManualRecord } from "@lalema/shared";
import { describe, expect, it, vi } from "vitest";
import { createRecordsRepositoryFromEnv, JsonRecordsRepository, PostgresRecordsRepository, type PostgresQueryable } from "./records.repository";

describe("records repository selection", () => {
  it("uses JSON storage when DATABASE_URL is absent", () => {
    expect(createRecordsRepositoryFromEnv({ DATABASE_URL: undefined, LALEMA_RECORDS_FILE: "runtime/test.json" })).toBeInstanceOf(JsonRecordsRepository);
  });

  it("uses PostgreSQL storage when DATABASE_URL is set", () => {
    expect(createRecordsRepositoryFromEnv({ DATABASE_URL: "postgres://user:pass@example.com/db" })).toBeInstanceOf(PostgresRecordsRepository);
  });
});

describe("PostgresRecordsRepository", () => {
  it("loads valid record JSON from PostgreSQL rows", async () => {
    const record = createManualRecord({
      bristolType: 4,
      color: "棕色",
      recordedAt: "2026-05-21T08:00:00.000Z",
      notes: "",
      habits: [],
    });
    const client: PostgresQueryable = {
      query: vi
        .fn()
        .mockResolvedValueOnce({ rows: [] })
        .mockResolvedValueOnce({ rows: [{ data: record }, { data: { id: "" } }] }),
    };

    const records = await new PostgresRecordsRepository(client).load();

    expect(records).toEqual([record]);
  });

  it("orders loaded rows by columns that exist in the schema", async () => {
    const query = vi.fn().mockResolvedValue({ rows: [] });
    const client: PostgresQueryable = { query };

    await new PostgresRecordsRepository(client).load();

    const selectSql = query.mock.calls[1]?.[0] as string;
    expect(selectSql).toContain("ORDER BY recorded_at DESC, updated_at DESC");
    expect(selectSql).not.toContain("created_at");
  });

  it("upserts records with indexable columns and full JSON data", async () => {
    const record = createManualRecord({
      bristolType: 4,
      color: "棕色",
      recordedAt: "2026-05-21T08:00:00.000Z",
      notes: "",
      habits: [],
    });
    const query = vi.fn().mockResolvedValue({ rows: [] });
    const client: PostgresQueryable = { query };

    await new PostgresRecordsRepository(client).save([record]);

    expect(query).toHaveBeenCalledWith(expect.stringContaining("CREATE TABLE IF NOT EXISTS bowel_records"), []);
    expect(query).toHaveBeenCalledWith(
      expect.stringContaining("INSERT INTO bowel_records"),
      [record.id, record.userId, record.deviceId, record.recordedAt, record.updatedAt, record.deletedAt, record],
    );
  });
});
