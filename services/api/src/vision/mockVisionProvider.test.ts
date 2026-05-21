import { describe, expect, it } from "vitest";
import { MockVisionProvider } from "./mockVisionProvider";

describe("MockVisionProvider", () => {
  it("returns a structured vision result", async () => {
    const provider = new MockVisionProvider();
    const result = await provider.analyze({
      recordId: "record_1",
      photoLocalUri: "file:///photo.jpg",
    });

    expect(result.provider).toBe("mock-vision");
    expect(result.recordId).toBe("record_1");
    expect(result.explanation).toContain("AI 初步判断");
    expect(result.warnings).toEqual([]);
  });
});
