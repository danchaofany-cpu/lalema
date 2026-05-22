import { Module } from "@nestjs/common";
import { VisionController } from "./vision.controller";
import { VISION_PROVIDER_TOKEN } from "./visionProvider";
import { createVisionProvider } from "./visionProviderFactory";
import { VisionService } from "./vision.service";

@Module({
  controllers: [VisionController],
  providers: [
    {
      provide: VISION_PROVIDER_TOKEN,
      useFactory: () => createVisionProvider(),
    },
    VisionService,
  ],
})
export class VisionModule {}
