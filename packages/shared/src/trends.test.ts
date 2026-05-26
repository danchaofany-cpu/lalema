import { describe, expect, it } from "vitest";
import { createManualRecord } from "./records";
import { buildSevenDayTrends, buildTrendWindow } from "./trends";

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

  it("aggregates records for selectable trend windows", () => {
    const referenceDate = new Date("2026-05-21T12:00:00");
    const records = [
      createManualRecord({
        bristolType: 4,
        color: "棕色",
        recordedAt: "2026-05-20T07:30:00",
        notes: "",
        habits: [],
      }),
      createManualRecord({
        bristolType: 5,
        color: "偏黄",
        recordedAt: "2026-05-09T08:00:00",
        notes: "",
        habits: [],
      }),
      createManualRecord({
        bristolType: 6,
        color: "偏黄",
        recordedAt: "2026-04-30T08:00:00",
        notes: "",
        habits: [],
      }),
    ];

    const sevenDay = buildTrendWindow(records, 7, referenceDate);
    const fourteenDay = buildTrendWindow(records, 14, referenceDate);
    const thirtyDay = buildTrendWindow(records, 30, referenceDate);

    expect(sevenDay.total).toBe(1);
    expect(fourteenDay.total).toBe(2);
    expect(thirtyDay.total).toBe(3);
    expect(fourteenDay.summary).toContain("近 14 天记录 2 次");
  });
});
