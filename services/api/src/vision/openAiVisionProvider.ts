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
              "请先识别图片主体到底是什么，再判断是否适合辅助预填排便记录。返回 JSON 字段：imageUnderstood(boolean)、detectedSubject(中文短语，说明图片主体是什么)、targetMatched(boolean，主体是否为清晰可见的排便内容/粪便)、failureReason(none/wrong_subject/low_quality/unknown)、qualityIssues(数组，只能含 blur/too_dark/too_far/blocked/overexposed/low_resolution/unknown)、bristolType(1-7整数)、color(中文短词，如棕色/偏黄/偏绿/偏深/偏红/待确认)、tendency(偏干/正常/偏稀/需留意)、confidence(0-1)、explanation(50字以内中文，说明识别结论和是否需要用户确认)、warnings(字符串数组)。如果能看懂图片但主体不是排便内容，返回 imageUnderstood=true、targetMatched=false、failureReason=wrong_subject、detectedSubject=实际主体、bristolType=4、color=待确认、tendency=需留意、confidence=0到0.2、warnings 包含 目标不匹配。如果主体疑似排便内容但模糊/太暗/太远/遮挡，返回 targetMatched=true、failureReason=low_quality、列出 qualityIssues、confidence=0.2到0.45、warnings 包含 图片质量不足。只有清晰可见排便内容时，返回 targetMatched=true、failureReason=none，并按 Bristol 类型、颜色和状态倾向预填。不要诊断疾病。",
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
