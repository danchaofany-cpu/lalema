import { Inject, Injectable } from "@nestjs/common";
import type { VisionAnalyzeRequest, VisionAnalyzeResult } from "@lalema/shared";
import { MockVisionProvider } from "./mockVisionProvider";

@Injectable()
export class VisionService {
  constructor(@Inject(MockVisionProvider) private readonly provider: MockVisionProvider) {}

  async analyze(request: VisionAnalyzeRequest): Promise<VisionAnalyzeResult> {
    return this.provider.analyze(request);
  }
}
