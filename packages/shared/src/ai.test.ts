import { describe, expect, it } from "vitest";
import type { DailyCopyResponse, RecentAdviceRequest } from "./ai";

describe("ai contracts", () => {
  it("keeps daily copy structured by screen", () => {
    const copy: DailyCopyResponse = {
      date: "2026-05-26",
      provider: "mock-ai",
      model: "daily-copy-v1",
      home: {
        title: "今日",
        subtitle: "顺手记一下身体信号",
        emptyState: "今天还没有记录。",
        photoAssistHint: "拍照辅助填写。",
      },
      trends: {
        subtitle: "最近有没有变化",
        lowDataHint: "记录还不多。",
        enoughDataHint: "看看最近变化。",
      },
      profile: {
        privacyHint: "记录默认保存在本机。",
        aiHint: "AI 只辅助填写。",
      },
    };

    expect(copy.home.title).toBe("今日");
    expect(copy.provider).toBe("mock-ai");
  });

  it("limits recent advice input to record summaries instead of photos", () => {
    const request: RecentAdviceRequest = {
      windowDays: 7,
      records: [
        {
          bristolType: 4,
          color: "棕色",
          habits: ["饮水充足"],
          recordedAt: "2026-05-26T08:00:00.000Z",
          shape: "光滑柔软",
          tendency: "正常",
        },
      ],
    };

    expect(request.records[0]).not.toHaveProperty("photoLocalUri");
    expect(request.records[0]).not.toHaveProperty("photoRemoteKey");
  });
});
