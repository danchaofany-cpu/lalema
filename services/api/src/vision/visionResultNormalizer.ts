import {
  getBristolLabel,
  summarizeTendency,
  type BristolType,
  type StoolTendency,
  type VisionFailureReason,
  type VisionAnalyzeRequest,
  type VisionAnalyzeResult,
  type VisionQualityIssue,
  type VisionProviderId,
} from "@lalema/shared";

export type RawVisionResult = {
  bristolType?: number;
  color?: string;
  tendency?: string;
  confidence?: number;
  imageUnderstood?: boolean;
  detectedSubject?: string;
  targetMatched?: boolean;
  failureReason?: string;
  qualityIssues?: string[];
  explanation?: string;
  warnings?: string[];
};

const allowedTendencies = new Set<StoolTendency>(["偏干", "正常", "偏稀", "需留意"]);
const allowedFailureReasons = new Set<VisionFailureReason>(["none", "wrong_subject", "low_quality", "service_unavailable", "unknown"]);
const allowedQualityIssues = new Set<VisionQualityIssue>(["blur", "too_dark", "too_far", "blocked", "overexposed", "low_resolution", "unknown"]);

export const normalizeVisionResult = (raw: RawVisionResult, request: VisionAnalyzeRequest, provider: VisionProviderId, model: string): VisionAnalyzeResult => {
  const bristolType = normalizeBristolType(raw.bristolType);
  const tendency = normalizeTendency(raw.tendency, bristolType);
  const confidence = clampConfidence(raw.confidence);
  const targetMatched = normalizeBoolean(raw.targetMatched, confidence >= 0.35 && !hasNonTargetWarning(raw.warnings));
  const qualityIssues = normalizeQualityIssues(raw.qualityIssues);
  const failureReason = normalizeFailureReason(raw.failureReason, targetMatched, confidence, qualityIssues);

  return {
    recordId: request.recordId ?? null,
    provider,
    model,
    photoRemoteKey: request.photoRemoteKey ?? null,
    bristolType,
    color: normalizeColor(raw.color),
    shape: getBristolLabel(bristolType),
    tendency,
    confidence,
    imageUnderstood: normalizeBoolean(raw.imageUnderstood, true),
    detectedSubject: normalizeSubject(raw.detectedSubject, targetMatched),
    targetMatched,
    failureReason,
    qualityIssues,
    explanation: normalizeExplanation(raw.explanation, bristolType, tendency, targetMatched, failureReason),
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

const normalizeBoolean = (value: unknown, fallback: boolean) => {
  if (typeof value === "boolean") {
    return value;
  }
  return fallback;
};

const normalizeSubject = (value: unknown, targetMatched: boolean) => {
  if (typeof value === "string" && value.trim()) {
    return value.trim().slice(0, 32);
  }
  return targetMatched ? "疑似排便内容" : "未确认图片主体";
};

const normalizeQualityIssues = (value: unknown): VisionQualityIssue[] => {
  if (!Array.isArray(value)) {
    return [];
  }
  return value
    .filter((issue): issue is VisionQualityIssue => typeof issue === "string" && allowedQualityIssues.has(issue as VisionQualityIssue))
    .slice(0, 4);
};

const normalizeFailureReason = (value: unknown, targetMatched: boolean, confidence: number, qualityIssues: VisionQualityIssue[]): VisionFailureReason => {
  if (typeof value === "string" && allowedFailureReasons.has(value as VisionFailureReason)) {
    return value as VisionFailureReason;
  }
  if (targetMatched && qualityIssues.length > 0) {
    return "low_quality";
  }
  if (targetMatched && confidence >= 0.35) {
    return "none";
  }
  return "unknown";
};

const hasNonTargetWarning = (warnings: unknown) => Array.isArray(warnings) && warnings.some((warning) => typeof warning === "string" && warning.includes("未识别到排便内容"));

const normalizeExplanation = (value: unknown, bristolType: BristolType, tendency: StoolTendency, targetMatched: boolean, failureReason: VisionFailureReason) => {
  if (typeof value === "string" && value.trim()) {
    return value.trim().slice(0, 90);
  }
  if (!targetMatched && failureReason === "wrong_subject") {
    return "AI 已看清图片主体，但不是排便记录目标，请重新拍摄或手动记录。";
  }
  if (failureReason === "low_quality") {
    return "图片疑似为目标内容，但画面质量不足，无法可靠判断类型。";
  }
  return `AI 初步判断：更接近 Bristol ${bristolType} 型，状态倾向为${tendency}。请保存前确认。`;
};
