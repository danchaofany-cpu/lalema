import { BadRequestException, Body, Controller, Delete, Get, Inject, Param, Patch, Post, Query } from "@nestjs/common";
import { validateBowelRecord, type BowelRecord } from "@lalema/shared";
import { RecordsService, type RecordsListFilters } from "./records.service";

type RecordsListQuery = {
  userId?: string;
  deviceId?: string;
};

@Controller("records")
export class RecordsController {
  constructor(@Inject(RecordsService) private readonly recordsService: RecordsService) {}

  @Get()
  list(@Query() query: RecordsListQuery): Promise<BowelRecord[]> {
    return this.recordsService.list(this.parseListFilters(query));
  }

  @Post()
  create(@Body() record: unknown): Promise<BowelRecord> {
    return this.recordsService.upsert(this.parseRecord(record));
  }

  @Patch(":id")
  update(@Param("id") id: string, @Body() record: unknown): Promise<BowelRecord> {
    return this.recordsService.upsert({ ...this.parseRecord(record), id });
  }

  @Delete(":id")
  remove(@Param("id") id: string): Promise<BowelRecord | null> {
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

  private parseListFilters(query: RecordsListQuery): RecordsListFilters {
    return {
      userId: query.userId?.trim() || undefined,
      deviceId: query.deviceId?.trim() || undefined,
    };
  }
}
