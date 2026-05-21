import { describe, expect, it } from "vitest";
import {
  BRISTOL_TYPES,
  createManualRecord,
  getBristolLabel,
  summarizeTendency,
} from "./records";

describe("record domain helpers", () => {
  it("defines seven Bristol types", () => {
    expect(BRISTOL_TYPES).toHaveLength(7);
    expect(getBristolLabel(1)).toBe("分离硬块");
    expect(getBristolLabel(4)).toBe("光滑柔软");
    expect(getBristolLabel(7)).toBe("水样");
  });

  it("summarizes tendency from Bristol type", () => {
    expect(summarizeTendency(1)).toBe("偏干");
    expect(summarizeTendency(4)).toBe("正常");
    expect(summarizeTendency(7)).toBe("偏稀");
  });

  it("creates a manual record with safe defaults", () => {
    const record = createManualRecord({
      bristolType: 4,
      color: "棕色",
      recordedAt: "2026-05-21T10:00:00.000Z",
      notes: "早餐后",
      habits: ["饮水充足"],
    });

    expect(record.inputType).toBe("manual");
    expect(record.tendency).toBe("正常");
    expect(record.photoRetention).toBe("no_upload");
    expect(record.userEdited).toBe(true);
    expect(record.aiExplanation).toBe("");
  });
});
