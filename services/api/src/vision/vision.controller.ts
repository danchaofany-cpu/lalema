import { Body, Controller, Inject, Post } from "@nestjs/common";
import type { VisionAnalyzeRequest, VisionAnalyzeResult } from "@lalema/shared";
import { VisionService } from "./vision.service";

@Controller("vision")
export class VisionController {
  constructor(@Inject(VisionService) private readonly visionService: VisionService) {}

  @Post("analyze")
  async analyze(@Body() body: VisionAnalyzeRequest): Promise<VisionAnalyzeResult> {
    return this.visionService.analyze(body);
  }
}
