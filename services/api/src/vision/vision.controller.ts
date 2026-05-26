import { BadRequestException, Body, Controller, Inject, Post, UploadedFile, UseInterceptors } from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import type { VisionAnalyzeRequest, VisionAnalyzeResult } from "@lalema/shared";
import { memoryStorage } from "multer";
import { VisionService } from "./vision.service";

@Controller("vision")
export class VisionController {
  constructor(@Inject(VisionService) private readonly visionService: VisionService) {}

  @Post("analyze")
  async analyze(@Body() body: VisionAnalyzeRequest): Promise<VisionAnalyzeResult> {
    return this.visionService.analyze(body);
  }

  @Post("analyze-upload")
  @UseInterceptors(
    FileInterceptor("photo", {
      storage: memoryStorage(),
      limits: {
        fileSize: 8 * 1024 * 1024,
      },
    }),
  )
  async analyzeUpload(
    @UploadedFile() file: Express.Multer.File,
    @Body() body: VisionAnalyzeRequest,
  ): Promise<VisionAnalyzeResult> {
    if (!file) {
      throw new BadRequestException("photo file is required");
    }
    return this.visionService.analyzeUploadedFile(file, body);
  }
}
