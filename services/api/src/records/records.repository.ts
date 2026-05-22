import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { validateBowelRecord, type BowelRecord } from "@lalema/shared";

export interface RecordsRepository {
  load(): BowelRecord[];
  save(records: BowelRecord[]): void;
}

export class JsonRecordsRepository implements RecordsRepository {
  constructor(private readonly storagePath = process.env.LALEMA_RECORDS_FILE ?? join(process.cwd(), "runtime", "records.json")) {}

  load(): BowelRecord[] {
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

  save(records: BowelRecord[]): void {
    mkdirSync(dirname(this.storagePath), { recursive: true });
    writeFileSync(this.storagePath, `${JSON.stringify(records, null, 2)}\n`, "utf8");
  }
}
