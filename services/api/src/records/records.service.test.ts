import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createManualRecord } from "@lalema/shared";
import { afterEach, describe, expect, it } from "vitest";
import { RecordsService } from "./records.service";

const tempDirs: string[] = [];

const createTempStoragePath = () => {
  const dir = mkdtempSync(join(tmpdir(), "lalema-records-"));
  tempDirs.push(dir);
  return join(dir, "records.json");
};

describe("RecordsService", () => {
  afterEach(() => {
    while (tempDirs.length > 0) {
      const dir = tempDirs.pop();
      if (dir) {
        rmSync(dir, { recursive: true, force: true });
      }
    }
  });

  it("restores records from the same storage file across service instances", async () => {
    const storagePath = createTempStoragePath();
    const record = createManualRecord({
      bristolType: 4,
      color: "棕色",
      recordedAt: "2026-05-21T08:00:00.000Z",
      notes: "",
      habits: [],
    });

    await new RecordsService(storagePath).upsert(record);

    await expect(new RecordsService(storagePath).list()).resolves.toEqual([record]);
  });

  it("persists soft deletes across service instances", async () => {
    const storagePath = createTempStoragePath();
    const record = createManualRecord({
      bristolType: 4,
      color: "棕色",
      recordedAt: "2026-05-21T08:00:00.000Z",
      notes: "",
      habits: [],
    });

    const service = new RecordsService(storagePath);
    await service.upsert(record);
    const deleted = await service.softDelete(record.id);

    expect((await new RecordsService(storagePath).list())[0]).toEqual(deleted);
  });
});
