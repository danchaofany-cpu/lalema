import { Module } from "@nestjs/common";
import { AppInfoModule } from "./app/app-info.module";
import { AiModule } from "./ai/ai.module";
import { HealthController } from "./health.controller";
import { RecordsModule } from "./records/records.module";
import { VisionModule } from "./vision/vision.module";

@Module({
  imports: [RecordsModule, VisionModule, AiModule, AppInfoModule],
  controllers: [HealthController],
})
export class AppModule {}
