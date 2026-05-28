import { describe, expect, it } from "vitest";
import { createMockVisionAnalysis } from "./vision";

describe("vision domain helpers", () => {
  it("creates a structured non-diagnostic mock analysis", () => {
    const result = createMockVisionAnalysis({
      recordId: "record_1",
      photoLocalUri: "file:///photo.jpg",
    });

    expect(result.recordId).toBe("record_1");
    expect(result.provider).toBe("mock-vision");
    expect(result.photoRemoteKey).toBeNull();
    expect(result.bristolType).toBeGreaterThanOrEqual(1);
    expect(result.bristolType).toBeLessThanOrEqual(7);
    expect(result.confidence).toBeGreaterThan(0);
    expect(result.imageUnderstood).toBe(true);
    expect(result.detectedSubject).toContain("排便记录");
    expect(result.targetMatched).toBe(true);
    expect(result.failureReason).toBe("none");
    expect(result.qualityIssues).toEqual([]);
    expect(result.explanation).toContain("AI 初步判断");
    expect(result.explanation).not.toContain("诊断");
    expect(result.warnings).toEqual([]);
  });
});
