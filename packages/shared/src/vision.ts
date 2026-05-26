import type { BristolType, StoolTendency } from "./records";
import { getBristolLabel, summarizeTendency } from "./records";

export type VisionProviderId = "mock-vision" | "doubao-vision" | "qwen-vl" | "openai-compatible";

export type VisionAnalyzeRequest = {
  recordId?: string;
  photoLocalUri?: string;
  photoRemoteKey?: string | null;
  photoDataUrl?: string;
};

export type VisionAnalyzeResult = {
  recordId: string | null;
  provider: VisionProviderId;
  model: string;
  photoRemoteKey: string | null;
  bristolType: BristolType;
  color: string;
  shape: string;
  tendency: StoolTendency;
  confidence: number;
  explanation: string;
  warnings: string[];
};

const MOCK_BRISTOL_TYPE: BristolType = 4;

export const createMockVisionAnalysis = (request: VisionAnalyzeRequest): VisionAnalyzeResult => {
  const shape = getBristolLabel(MOCK_BRISTOL_TYPE);
  const tendency = summarizeTendency(MOCK_BRISTOL_TYPE);

  return {
    recordId: request.recordId ?? null,
    provider: "mock-vision",
    model: "mock-v1",
    photoRemoteKey: request.photoRemoteKey ?? null,
    bristolType: MOCK_BRISTOL_TYPE,
    color: "棕色",
    shape,
    tendency,
    confidence: 0.72,
    explanation: `AI 初步判断：这次更接近 Bristol ${MOCK_BRISTOL_TYPE} 型，形态为${shape}，整体倾向为${tendency}。请在保存前按实际情况确认或修改。`,
    warnings: [],
  };
};
