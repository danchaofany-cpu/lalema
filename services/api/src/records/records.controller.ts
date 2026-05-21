import { Body, Controller, Delete, Get, Inject, Param, Patch, Post } from "@nestjs/common";
import type { BowelRecord } from "@lalema/shared";
import { RecordsService } from "./records.service";

@Controller("records")
export class RecordsController {
  constructor(@Inject(RecordsService) private readonly recordsService: RecordsService) {}

  @Get()
  list(): BowelRecord[] {
    return this.recordsService.list();
  }

  @Post()
  create(@Body() record: BowelRecord): BowelRecord {
    return this.recordsService.upsert(record);
  }

  @Patch(":id")
  update(@Param("id") id: string, @Body() record: BowelRecord): BowelRecord {
    return this.recordsService.upsert({ ...record, id });
  }

  @Delete(":id")
  remove(@Param("id") id: string): BowelRecord | null {
    return this.recordsService.softDelete(id);
  }
}
