import type { BowelRecord, BristolType, StoolTendency } from "./records";

export type TimeOfDayKey = "morning" | "afternoon" | "evening" | "night";

export type SevenDayTrends = {
  total: number;
  bristolDistribution: Record<BristolType, number>;
  tendencyDistribution: Record<StoolTendency, number>;
  timeOfDayDistribution: Record<TimeOfDayKey, number>;
  summary: string;
};

const emptyBristolDistribution = (): Record<BristolType, number> => ({
  1: 0,
  2: 0,
  3: 0,
  4: 0,
  5: 0,
  6: 0,
  7: 0,
});

const emptyTendencyDistribution = (): Record<StoolTendency, number> => ({
  偏干: 0,
  正常: 0,
  偏稀: 0,
  需留意: 0,
});

const getTimeOfDay = (date: Date): TimeOfDayKey => {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) {
    return "morning";
  }
  if (hour >= 12 && hour < 18) {
    return "afternoon";
  }
  if (hour >= 18 && hour < 23) {
    return "evening";
  }
  return "night";
};

const buildSummary = (total: number, tendencyDistribution: Record<StoolTendency, number>): string => {
  if (total === 0) {
    return "近 7 天还没有记录。";
  }

  const leading = Object.entries(tendencyDistribution).sort((a, b) => b[1] - a[1])[0];
  const leadingLabel = leading && leading[1] > 0 ? leading[0] : "正常";
  return `近 7 天记录 ${total} 次，状态倾向以${leadingLabel}为主。`;
};

export const buildSevenDayTrends = (records: BowelRecord[], referenceDate = new Date()): SevenDayTrends => {
  const end = referenceDate.getTime();
  const start = end - 7 * 24 * 60 * 60 * 1000;
  const visibleRecords = records.filter((record) => {
    const recordedAt = new Date(record.recordedAt).getTime();
    return record.deletedAt === null && recordedAt >= start && recordedAt <= end;
  });

  const bristolDistribution = emptyBristolDistribution();
  const tendencyDistribution = emptyTendencyDistribution();
  const timeOfDayDistribution: Record<TimeOfDayKey, number> = {
    morning: 0,
    afternoon: 0,
    evening: 0,
    night: 0,
  };

  visibleRecords.forEach((record) => {
    bristolDistribution[record.bristolType] += 1;
    tendencyDistribution[record.tendency] += 1;
    timeOfDayDistribution[getTimeOfDay(new Date(record.recordedAt))] += 1;
  });

  return {
    total: visibleRecords.length,
    bristolDistribution,
    tendencyDistribution,
    timeOfDayDistribution,
    summary: buildSummary(visibleRecords.length, tendencyDistribution),
  };
};
