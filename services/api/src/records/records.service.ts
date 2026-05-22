import { Injectable } from "@nestjs/common";
import type { BowelRecord } from "@lalema/shared";
import { JsonRecordsRepository, type RecordsRepository } from "./records.repository";

export type RecordsListFilters = {
  userId?: string;
  deviceId?: string;
};

@Injectable()
export class RecordsService {
  private readonly records = new Map<string, BowelRecord>();
  private readonly repository: RecordsRepository;

  constructor(repository: RecordsRepository | string = new JsonRecordsRepository()) {
    const resolvedRepository = typeof repository === "string" ? new JsonRecordsRepository(repository) : repository;
    this.repository = resolvedRepository;
    for (const record of resolvedRepository.load()) {
      this.records.set(record.id, record);
    }
  }

  list(filters: RecordsListFilters = {}): BowelRecord[] {
    return Array.from(this.records.values())
      .filter((record) => !filters.userId || record.userId === filters.userId)
      .filter((record) => !filters.deviceId || record.deviceId === filters.deviceId)
      .sort((a, b) => b.recordedAt.localeCompare(a.recordedAt));
  }

  upsert(record: BowelRecord): BowelRecord {
    this.records.set(record.id, record);
    this.flush();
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
    this.flush();
    return deleted;
  }

  private flush() {
    this.repository.save(this.list());
  }
}
