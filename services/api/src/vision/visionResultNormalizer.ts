import {
  getBristolLabel,
  summarizeTendency,
  type BristolType,
  type StoolTendency,
  type VisionAnalyzeRequest,
  type VisionAnalyzeResult,
  type VisionProviderId,
} from "@lalema/shared";

export type RawVisionResult = {
  bristolType?: number;
  color?: string;
  tendency?: string;
  confidence?: number;
  explanation?: string;
  warnings?: string[];
};

const allowedTendencies = new Set<StoolTendency>(["偏干", "正常", "偏稀", "需留意"]);

export const normalizeVisionResult = (raw: RawVisionResult, request: VisionAnalyzeRequest, provider: VisionProviderId, model: string): VisionAnalyzeResult => {
  const bristolType = normalizeBristolType(raw.bristolType);
  const tendency = normalizeTendency(raw.tendency, bristolType);

  return {
    recordId: request.recordId ?? null,
    provider,
    model,
    photoRemoteKey: request.photoRemoteKey ?? null,
    bristolType,
    color: normalizeColor(raw.color),
    shape: getBristolLabel(bristolType),
    tendency,
    confidence: clampConfidence(raw.confidence),
    explanation: normalizeExplanation(raw.explanation, bristolType, tendency),
    warnings: Array.isArray(raw.warnings) ? raw.warnings.filter((warning) => typeof warning === "string").slice(0, 3) : [],
  };
};

const normalizeBristolType = (value: unknown): BristolType => {
  const numeric = Number(value);
  if (Number.isInteger(numeric) && numeric >= 1 && numeric <= 7) {
    return numeric as BristolType;
  }
  return 4;
};

const normalizeTendency = (value: unknown, bristolType: BristolType): StoolTendency => {
  if (typeof value === "string" && allowedTendencies.has(value as StoolTendency)) {
    return value as StoolTendency;
  }
  return summarizeTendency(bristolType);
};

const normalizeColor = (value: unknown) => {
  if (typeof value === "string" && value.trim()) {
    return value.trim().slice(0, 12);
  }
  return "棕色";
};

const clampConfidence = (value: unknown) => {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) {
    return 0.68;
  }
  return Math.min(1, Math.max(0, numeric));
};

const normalizeExplanation = (value: unknown, bristolType: BristolType, tendency: StoolTendency) => {
  if (typeof value === "string" && value.trim()) {
    return value.trim().slice(0, 90);
  }
  return `AI 初步判断：更接近 Bristol ${bristolType} 型，状态倾向为${tendency}。请保存前确认。`;
};
