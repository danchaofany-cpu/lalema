import type { VisionAnalyzeRequest, VisionAnalyzeResult } from "@lalema/shared";

export type VisionProvider = {
  analyze: (request: VisionAnalyzeRequest) => Promise<VisionAnalyzeResult>;
};
