import { Inject, Injectable } from "@nestjs/common";
import type { VisionAnalyzeRequest, VisionAnalyzeResult } from "@lalema/shared";
import { randomUUID } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import { extname, join } from "path";
import { VISION_PROVIDER_TOKEN, type VisionProvider } from "./visionProvider";

@Injectable()
export class VisionService {
  constructor(@Inject(VISION_PROVIDER_TOKEN) private readonly provider: VisionProvider) {}

  async analyze(request: VisionAnalyzeRequest): Promise<VisionAnalyzeResult> {
    return this.provider.analyze(request);
  }

  async analyzeUploadedFile(file: Express.Multer.File, request: VisionAnalyzeRequest): Promise<VisionAnalyzeResult> {
    const extension = extname(file.originalname) || ".jpg";
    const photoRemoteKey = await this.persistUploadIfEnabled(file, extension);
    const photoDataUrl = `data:${file.mimetype || "image/jpeg"};base64,${file.buffer.toString("base64")}`;

    const result = await this.provider.analyze({
      ...request,
      photoRemoteKey,
      photoDataUrl,
    });

    return {
      ...result,
      photoRemoteKey: result.photoRemoteKey ?? photoRemoteKey,
    };
  }

  private async persistUploadIfEnabled(file: Express.Multer.File, extension: string): Promise<string | null> {
    if (process.env.VISION_SAVE_UPLOADS !== "true") {
      return null;
    }

    const uploadDirectory = join(process.cwd(), "runtime", "uploads");
    await mkdir(uploadDirectory, { recursive: true });

    const photoRemoteKey = `local/${Date.now()}_${randomUUID()}${extension}`;
    await writeFile(join(uploadDirectory, photoRemoteKey.replace("local/", "")), file.buffer);
    return photoRemoteKey;
  }
}
