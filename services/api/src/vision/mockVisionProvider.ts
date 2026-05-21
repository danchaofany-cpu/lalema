import { Injectable } from "@nestjs/common";
import { createMockVisionAnalysis, type VisionAnalyzeRequest, type VisionAnalyzeResult } from "@lalema/shared";
import type { VisionProvider } from "./visionProvider";

@Injectable()
export class MockVisionProvider implements VisionProvider {
  async analyze(request: VisionAnalyzeRequest): Promise<VisionAnalyzeResult> {
    return createMockVisionAnalysis(request);
  }
}
