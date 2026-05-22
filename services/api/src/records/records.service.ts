import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { Injectable } from "@nestjs/common";
import { validateBowelRecord, type BowelRecord } from "@lalema/shared";

export type RecordsListFilters = {
  userId?: string;
  deviceId?: string;
};

@Injectable()
export class RecordsService {
  private readonly records = new Map<string, BowelRecord>();

  constructor(private readonly storagePath = process.env.LALEMA_RECORDS_FILE ?? join(process.cwd(), "runtime", "records.json")) {
    this.loadFromDisk();
  }

  list(filters: RecordsListFilters = {}): BowelRecord[] {
    return Array.from(this.records.values())
      .filter((record) => !filters.userId || record.userId === filters.userId)
      .filter((record) => !filters.deviceId || record.deviceId === filters.deviceId)
      .sort((a, b) => b.recordedAt.localeCompare(a.recordedAt));
  }

  upsert(record: BowelRecord): BowelRecord {
    this.records.set(record.id, record);
    this.flushToDisk();
    return record;
  }

  softDelete(id: string): BowelRecord | null {
    const existing = this.records.get(id);
    if (!existing) {
      return null;
    }

    const now = new Date().toISOString();
    const deleted = {
      ...existing,
      updatedAt: now,
      deletedAt: now,
    };
    this.records.set(id, deleted);
    this.flushToDisk();
    return deleted;
  }

  private loadFromDisk() {
    if (!existsSync(this.storagePath)) {
      return;
    }

    try {
      const parsed = JSON.parse(readFileSync(this.storagePath, "utf8")) as unknown;
      if (!Array.isArray(parsed)) {
        return;
      }

      for (const value of parsed) {
        const result = validateBowelRecord(value);
        if (result.valid) {
          this.records.set(value.id, value);
        }
      }
    } catch {
      this.records.clear();
    }
  }

  private flushToDisk() {
    mkdirSync(dirname(this.storagePath), { recursive: true });
    writeFileSync(this.storagePath, `${JSON.stringify(this.list(), null, 2)}\n`, "utf8");
  }
}
