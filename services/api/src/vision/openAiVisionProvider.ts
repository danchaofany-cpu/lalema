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
              "请先判断图片主体是否为可见的排便内容/粪便，只辅助预填排便记录。返回 JSON 字段：bristolType(1-7整数)、color(中文短词，如棕色/偏黄/偏绿/偏深/偏红/待确认)、tendency(偏干/正常/偏稀/需留意)、confidence(0-1)、explanation(40字以内中文，提醒用户确认)、warnings(字符串数组)。如果图片主体不是排便内容，或画面严重模糊/遮挡/过远，必须返回 bristolType=4、color=待确认、tendency=需留意、confidence=0到0.2、explanation=图片未显示可判断的排便内容，请手动确认、warnings 包含 未识别到排便内容。只有清晰可见排便内容时，才按 Bristol 类型、颜色和状态倾向预填。不要诊断疾病。",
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
