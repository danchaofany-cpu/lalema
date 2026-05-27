import type { VisionAnalyzeRequest, VisionAnalyzeResult } from "@lalema/shared";
import { OpenAiCompatibleClient } from "../ai/openAiCompatibleClient";
import type { VisionProvider } from "./visionProvider";
import { normalizeVisionResult, type RawVisionResult } from "./visionResultNormalizer";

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

    return normalizeVisionResult(raw, request, "openai-compatible", this.model);
  }
}
