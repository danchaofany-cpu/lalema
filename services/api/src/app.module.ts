import { Module } from "@nestjs/common";
import { HealthController } from "./health.controller";
import { VisionModule } from "./vision/vision.module";

@Module({
  imports: [VisionModule],
  controllers: [HealthController],
})
export class AppModule {}
