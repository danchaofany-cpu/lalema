import type { VisionAnalyzeRequest, VisionAnalyzeResult } from "@lalema/shared";

export const VISION_PROVIDER_TOKEN = "VISION_PROVIDER_TOKEN";

export type VisionProvider = {
  analyze: (request: VisionAnalyzeRequest) => Promise<VisionAnalyzeResult>;
};
