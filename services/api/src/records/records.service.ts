import { Injectable } from "@nestjs/common";
import type { BowelRecord } from "@lalema/shared";

@Injectable()
export class RecordsService {
  private readonly records = new Map<string, BowelRecord>();

  list(): BowelRecord[] {
    return Array.from(this.records.values()).sort((a, b) => b.recordedAt.localeCompare(a.recordedAt));
  }

  upsert(record: BowelRecord): BowelRecord {
    this.records.set(record.id, record);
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
    return deleted;
  }
}
