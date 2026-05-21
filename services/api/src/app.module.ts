import { Module } from "@nestjs/common";
import { HealthController } from "./health.controller";
import { RecordsModule } from "./records/records.module";
import { VisionModule } from "./vision/vision.module";

@Module({
  imports: [RecordsModule, VisionModule],
  controllers: [HealthController],
})
export class AppModule {}
