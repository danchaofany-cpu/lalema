import { Module } from "@nestjs/common";
import { VisionModule } from "./vision/vision.module";

@Module({
  imports: [VisionModule],
})
export class AppModule {}
