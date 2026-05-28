import { afterEach, describe, expect, it, vi } from "vitest";
import { VolcArkResponsesVisionProvider } from "./volcArkResponsesVisionProvider";

describe("VolcArkResponsesVisionProvider", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("calls Ark Responses API and normalizes JSON output", async () => {
    const fetchMock = vi.fn(async (_url: string, _init: RequestInit) => {
      return new Response(
        JSON.stringify({
          output_text: JSON.stringify({
            bristolType: 5,
            color: "偏黄",
            tendency: "偏稀",
            confidence: 0.76,
            imageUnderstood: true,
            detectedSubject: "清晰排便内容",
            targetMatched: true,
            failureReason: "none",
            qualityIssues: [],
            explanation: "识别结果仅供记录前确认",
            warnings: ["请手动确认"],
          }),
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    });
    vi.stubGlobal("fetch", fetchMock);

    const provider = new VolcArkResponsesVisionProvider({
      apiKey: "ark-key",
      baseUrl: "https://ark.cn-beijing.volces.com/api/v3",
      model: "doubao-seed-2-0-lite-260428",
    });

    const result = await provider.analyze({
      photoDataUrl: "data:image/png;base64,abc",
      recordId: "record_1",
    });

    expect(fetchMock).toHaveBeenCalledWith(
      "https://ark.cn-beijing.volces.com/api/v3/responses",
      expect.objectContaining({
        method: "POST",
        headers: expect.objectContaining({
          Authorization: "Bearer ark-key",
        }),
      }),
    );
    const body = JSON.parse(String(fetchMock.mock.calls[0]?.[1].body));
    expect(body.model).toBe("doubao-seed-2-0-lite-260428");
    expect(body.input[0].content[0]).toEqual({ type: "input_image", image_url: "data:image/png;base64,abc" });
    expect(body.input[0].content[1].type).toBe("input_text");
    expect(result.provider).toBe("doubao-vision");
    expect(result.bristolType).toBe(5);
    expect(result.color).toBe("偏黄");
    expect(result.detectedSubject).toBe("清晰排便内容");
    expect(result.targetMatched).toBe(true);
    expect(result.failureReason).toBe("none");
    expect(result.recordId).toBe("record_1");
  });

  it("keeps wrong-subject details when the image is understood but not a target", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        return new Response(
          JSON.stringify({
            output_text: JSON.stringify({
              imageUnderstood: true,
              detectedSubject: "电脑屏幕和键盘",
              targetMatched: false,
              failureReason: "wrong_subject",
              qualityIssues: [],
              bristolType: 4,
              color: "待确认",
              tendency: "需留意",
              confidence: 0.12,
              explanation: "图片主体是电脑屏幕和键盘，不是排便内容。",
              warnings: ["目标不匹配"],
            }),
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }),
    );

    const provider = new VolcArkResponsesVisionProvider({
      apiKey: "ark-key",
      model: "doubao-seed-2-0-lite-260428",
    });

    const result = await provider.analyze({
      photoDataUrl: "data:image/png;base64,abc",
    });

    expect(result.imageUnderstood).toBe(true);
    expect(result.detectedSubject).toBe("电脑屏幕和键盘");
    expect(result.targetMatched).toBe(false);
    expect(result.failureReason).toBe("wrong_subject");
    expect(result.confidence).toBe(0.12);
  });

  it("extracts text from output content arrays", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        return new Response(
          JSON.stringify({
            output: [
              {
                content: [
                  {
                    type: "output_text",
                    text: "{\"bristolType\":4,\"color\":\"棕色\",\"tendency\":\"正常\",\"confidence\":0.8}",
                  },
                ],
              },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }),
    );

    const provider = new VolcArkResponsesVisionProvider({
      apiKey: "ark-key",
      model: "doubao-seed-2-0-lite-260428",
    });

    const result = await provider.analyze({
      photoDataUrl: "data:image/png;base64,abc",
    });

    expect(result.bristolType).toBe(4);
    expect(result.tendency).toBe("正常");
  });
});
