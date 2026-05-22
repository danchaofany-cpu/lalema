import { Injectable } from "@nestjs/common";
import type { BowelRecord } from "@lalema/shared";
import { createRecordsRepositoryFromEnv, JsonRecordsRepository, type RecordsRepository } from "./records.repository";

export type RecordsListFilters = {
  userId?: string;
  deviceId?: string;
};

@Injectable()
export class RecordsService {
  private readonly records = new Map<string, BowelRecord>();
  private readonly repository: RecordsRepository;
  private readonly ready: Promise<void>;

  constructor(repository: RecordsRepository | string = createRecordsRepositoryFromEnv()) {
    const resolvedRepository = typeof repository === "string" ? new JsonRecordsRepository(repository) : repository;
    this.repository = resolvedRepository;
    this.ready = this.load();
  }

  async list(filters: RecordsListFilters = {}): Promise<BowelRecord[]> {
    await this.ready;
    return Array.from(this.records.values())
      .filter((record) => !filters.userId || record.userId === filters.userId)
      .filter((record) => !filters.deviceId || record.deviceId === filters.deviceId)
      .sort((a, b) => b.recordedAt.localeCompare(a.recordedAt));
  }

  async upsert(record: BowelRecord): Promise<BowelRecord> {
    await this.ready;
    this.records.set(record.id, record);
    await this.flush();
    return record;
  }

  async softDelete(id: string): Promise<BowelRecord | null> {
    await this.ready;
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
    await this.flush();
    return deleted;
  }

  private async load() {
    for (const record of await this.repository.load()) {
      this.records.set(record.id, record);
    }
  }

  private async flush() {
    await this.repository.save(await this.list());
  }
}
