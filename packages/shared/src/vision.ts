import type { BristolType, StoolTendency } from "./records";
import { getBristolLabel, summarizeTendency } from "./records";

export type VisionProviderId = "mock-vision" | "fallback-vision" | "doubao-vision" | "qwen-vl" | "openai-compatible";
export type VisionFailureReason = "none" | "wrong_subject" | "low_quality" | "service_unavailable" | "unknown";
export type VisionQualityIssue = "blur" | "too_dark" | "too_far" | "blocked" | "overexposed" | "low_resolution" | "unknown";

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
  imageUnderstood: boolean;
  detectedSubject: string;
  targetMatched: boolean;
  failureReason: VisionFailureReason;
  qualityIssues: VisionQualityIssue[];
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
    imageUnderstood: true,
    detectedSubject: "演示用排便记录目标",
    targetMatched: true,
    failureReason: "none",
    qualityIssues: [],
    explanation: `AI 初步判断：这次更接近 Bristol ${MOCK_BRISTOL_TYPE} 型，形态为${shape}，整体倾向为${tendency}。请在保存前按实际情况确认或修改。`,
    warnings: [],
  };
};

export const createUnavailableVisionAnalysis = (request: VisionAnalyzeRequest): VisionAnalyzeResult => {
  const bristolType: BristolType = 4;

  return {
    recordId: request.recordId ?? null,
    provider: "fallback-vision",
    model: "service-unavailable-v1",
    photoRemoteKey: request.photoRemoteKey ?? null,
    bristolType,
    color: "待确认",
    shape: getBristolLabel(bristolType),
    tendency: "需留意",
    confidence: 0,
    imageUnderstood: false,
    detectedSubject: "服务未返回识别结果",
    targetMatched: false,
    failureReason: "service_unavailable",
    qualityIssues: [],
    explanation: "AI 识别服务暂不可用。请手动选择类型、颜色和状态后保存。",
    warnings: ["AI 识别服务暂不可用"],
  };
};
