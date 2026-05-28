import type { VisionAnalyzeRequest, VisionAnalyzeResult } from "@lalema/shared";
import { parseJsonObject } from "../ai/openAiCompatibleClient";
import type { VisionProvider } from "./visionProvider";
import { normalizeVisionResult, type RawVisionResult } from "./visionResultNormalizer";

type VolcArkResponsesVisionProviderOptions = {
  apiKey: string;
  baseUrl?: string;
  model: string;
};

type VolcArkResponsesPayload = {
  output_text?: string;
  output?: Array<{
    content?: Array<{
      text?: string;
      type?: string;
    }>;
  }>;
};

const systemPrompt = "你是排便记录 App 的图片辅助填写模块。只做轻量观察和字段预填，不做疾病诊断，不输出治疗建议。";

const userPrompt =
  "请先判断图片主体是否为可见的排便内容/粪便，只辅助预填排便记录。只返回 JSON，不要 Markdown。JSON 字段：bristolType(1-7整数)、color(中文短词，如棕色/偏黄/偏绿/偏深/偏红/待确认)、tendency(偏干/正常/偏稀/需留意)、confidence(0-1)、explanation(40字以内中文，提醒用户确认)、warnings(字符串数组)。如果图片主体不是排便内容，或画面严重模糊/遮挡/过远，必须返回 bristolType=4、color=待确认、tendency=需留意、confidence=0到0.2、explanation=图片未显示可判断的排便内容，请手动确认、warnings 包含 未识别到排便内容。只有清晰可见排便内容时，才按 Bristol 类型、颜色和状态倾向预填。";

export class VolcArkResponsesVisionProvider implements VisionProvider {
  private readonly baseUrl: string;

  constructor(private readonly options: VolcArkResponsesVisionProviderOptions) {
    this.baseUrl = (options.baseUrl ?? "https://ark.cn-beijing.volces.com/api/v3").replace(/\/$/, "");
  }

  async analyze(request: VisionAnalyzeRequest): Promise<VisionAnalyzeResult> {
    if (!request.photoDataUrl) {
      throw new Error("photoDataUrl is required for Doubao vision analysis");
    }

    const raw = await this.createVisionResponse(request.photoDataUrl);
    return normalizeVisionResult(raw, request, "doubao-vision", this.options.model);
  }

  private async createVisionResponse(photoDataUrl: string): Promise<RawVisionResult> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 45_000);

    try {
      const response = await fetch(`${this.baseUrl}/responses`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${this.options.apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: this.options.model,
          input: [
            {
              role: "user",
              content: [
                {
                  type: "input_image",
                  image_url: photoDataUrl,
                },
                {
                  type: "input_text",
                  text: `${systemPrompt}\n\n${userPrompt}`,
                },
              ],
            },
          ],
          temperature: 0.2,
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        const detail = await response.text().catch(() => "");
        throw new Error(`Doubao vision request failed with status ${response.status}${detail ? `: ${detail.slice(0, 240)}` : ""}`);
      }

      const payload = (await response.json()) as VolcArkResponsesPayload;
      const content = extractResponseText(payload);
      if (!content) {
        throw new Error("Doubao vision response missing output text");
      }
      return parseJsonObject<RawVisionResult>(content);
    } finally {
      clearTimeout(timeout);
    }
  }
}

const extractResponseText = (payload: VolcArkResponsesPayload) => {
  if (typeof payload.output_text === "string" && payload.output_text.trim()) {
    return payload.output_text;
  }

  const contentTexts = payload.output
    ?.flatMap((item) => item.content ?? [])
    .map((content) => content.text)
    .filter((text): text is string => typeof text === "string" && text.trim().length > 0);

  return contentTexts?.join("\n") ?? "";
};
