import { getBristolLabel, summarizeTendency, type BristolType, type StoolTendency, type VisionAnalyzeRequest, type VisionAnalyzeResult } from "@lalema/shared";
import { OpenAiCompatibleClient } from "../ai/openAiCompatibleClient";
import type { VisionProvider } from "./visionProvider";

type RawVisionResult = {
  bristolType?: number;
  color?: string;
  tendency?: string;
  confidence?: number;
  explanation?: string;
  warnings?: string[];
};

const allowedTendencies = new Set<StoolTendency>(["偏干", "正常", "偏稀", "需留意"]);

export class OpenAiVisionProvider implements VisionProvider {
  constructor(
    private readonly client: OpenAiCompatibleClient,
    private readonly model: string,
  ) {}

  async analyze(request: VisionAnalyzeRequest): Promise<VisionAnalyzeResult> {
    if (!request.photoDataUrl) {
      throw new Error("photoDataUrl is required for OpenAI-compatible vision analysis");
    }

    const raw = await this.client.createJsonCompletion<RawVisionResult>(this.model, [
      {
        role: "system",
        content:
          "你是排便记录 App 的图片辅助填写模块。只做轻量观察和字段预填，不做疾病诊断，不输出治疗建议。必须只返回 JSON。",
      },
      {
        role: "user",
        content: [
          {
            type: "text",
            text:
              "请根据图片辅助预填一次排便记录。返回 JSON 字段：bristolType(1-7整数)、color(中文短词，如棕色/偏黄/偏绿/偏深/偏红)、tendency(偏干/正常/偏稀/需留意)、confidence(0-1)、explanation(40字以内中文，提醒用户确认)、warnings(字符串数组)。不要诊断疾病。",
          },
          {
            type: "image_url",
            image_url: {
              url: request.photoDataUrl,
            },
          },
        ],
      },
    ]);

    const bristolType = normalizeBristolType(raw.bristolType);
    const tendency = normalizeTendency(raw.tendency, bristolType);
    const confidence = clampConfidence(raw.confidence);

    return {
      recordId: request.recordId ?? null,
      provider: "openai-compatible",
      model: this.model,
      photoRemoteKey: request.photoRemoteKey ?? null,
      bristolType,
      color: normalizeColor(raw.color),
      shape: getBristolLabel(bristolType),
      tendency,
      confidence,
      explanation: normalizeExplanation(raw.explanation, bristolType, tendency),
      warnings: Array.isArray(raw.warnings) ? raw.warnings.filter((warning) => typeof warning === "string").slice(0, 3) : [],
    };
  }
}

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
