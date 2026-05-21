import { Module } from "@nestjs/common";
import { MockVisionProvider } from "./mockVisionProvider";
import { VisionController } from "./vision.controller";
import { VisionService } from "./vision.service";

@Module({
  controllers: [VisionController],
  providers: [MockVisionProvider, VisionService],
})
export class VisionModule {}
