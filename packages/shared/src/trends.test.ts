import { describe, expect, it } from "vitest";
import { createManualRecord } from "./records";
import { buildSevenDayTrends } from "./trends";

describe("trend helpers", () => {
  it("aggregates visible records from the last seven days", () => {
    const referenceDate = new Date("2026-05-21T12:00:00");
    const deletedRecord = createManualRecord({
      bristolType: 4,
      color: "棕色",
      recordedAt: "2026-05-20T13:30:00",
      notes: "",
      habits: [],
    });
    const records = [
      createManualRecord({
        bristolType: 2,
        color: "深棕",
        recordedAt: "2026-05-21T07:30:00",
        notes: "",
        habits: [],
      }),
      { ...deletedRecord, deletedAt: "2026-05-20T14:00:00" },
      createManualRecord({
        bristolType: 7,
        color: "偏黄",
        recordedAt: "2026-05-14T08:00:00",
        notes: "",
        habits: [],
      }),
    ];

    const trends = buildSevenDayTrends(records, referenceDate);

    expect(trends.total).toBe(1);
    expect(trends.bristolDistribution[2]).toBe(1);
    expect(trends.tendencyDistribution["偏干"]).toBe(1);
    expect(trends.timeOfDayDistribution.morning).toBe(1);
    expect(trends.summary).toContain("近 7 天记录 1 次");
  });
});
