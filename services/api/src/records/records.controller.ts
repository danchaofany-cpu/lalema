import { BadRequestException, Body, Controller, Delete, Get, Inject, Param, Patch, Post } from "@nestjs/common";
import { validateBowelRecord, type BowelRecord } from "@lalema/shared";
import { RecordsService } from "./records.service";

@Controller("records")
export class RecordsController {
  constructor(@Inject(RecordsService) private readonly recordsService: RecordsService) {}

  @Get()
  list(): BowelRecord[] {
    return this.recordsService.list();
  }

  @Post()
  create(@Body() record: unknown): BowelRecord {
    return this.recordsService.upsert(this.parseRecord(record));
  }

  @Patch(":id")
  update(@Param("id") id: string, @Body() record: unknown): BowelRecord {
    return this.recordsService.upsert({ ...this.parseRecord(record), id });
  }

  @Delete(":id")
  remove(@Param("id") id: string): BowelRecord | null {
    return this.recordsService.softDelete(id);
  }

  private parseRecord(record: unknown): BowelRecord {
    const result = validateBowelRecord(record);
    if (!result.valid) {
      throw new BadRequestException({
        message: "Invalid record payload",
        errors: result.errors,
      });
    }

    return record as BowelRecord;
  }
}
