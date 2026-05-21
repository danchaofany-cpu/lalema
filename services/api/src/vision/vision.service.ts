import { Inject, Injectable } from "@nestjs/common";
import type { VisionAnalyzeRequest, VisionAnalyzeResult } from "@lalema/shared";
import { randomUUID } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import { extname, join } from "path";
import { MockVisionProvider } from "./mockVisionProvider";

@Injectable()
export class VisionService {
  constructor(@Inject(MockVisionProvider) private readonly provider: MockVisionProvider) {}

  async analyze(request: VisionAnalyzeRequest): Promise<VisionAnalyzeResult> {
    return this.provider.analyze(request);
  }

  async analyzeUploadedFile(file: Express.Multer.File, request: VisionAnalyzeRequest): Promise<VisionAnalyzeResult> {
    const uploadDirectory = join(process.cwd(), "runtime", "uploads");
    await mkdir(uploadDirectory, { recursive: true });

    const extension = extname(file.originalname) || ".jpg";
    const photoRemoteKey = `local/${Date.now()}_${randomUUID()}${extension}`;
    await writeFile(join(uploadDirectory, photoRemoteKey.replace("local/", "")), file.buffer);

    const result = await this.provider.analyze({
      ...request,
      photoRemoteKey,
    });

    return {
      ...result,
      photoRemoteKey,
    };
  }
}
