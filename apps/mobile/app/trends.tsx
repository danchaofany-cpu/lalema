import { buildSevenDayTrends, type BristolType } from "@lalema/shared";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Card, PageHeader, Pill, SectionTitle } from "../src/components/ui";
import { useRecordsStore } from "../src/store/recordsStore";
import { colors, radii, spacing } from "../src/theme";

const bristolTypes: BristolType[] = [1, 2, 3, 4, 5, 6, 7];
type DisplayColor = "黄色" | "黄褐色" | "深棕色" | "偏绿";

const colorOptions: DisplayColor[] = ["黄色", "黄褐色", "深棕色", "偏绿"];

const timeLabel = {
  morning: "早上",
  afternoon: "下午",
  evening: "晚上",
  night: "夜间",
};

export default function TrendsScreen() {
  const records = useRecordsStore((state) => state.visibleRecords());
  const trends = buildSevenDayTrends(records);
  const total = Math.max(trends.total, 1);
  const hasEnoughData = records.length >= 5;
  const topType = bristolTypes.reduce((best, type) => (trends.bristolDistribution[type] > trends.bristolDistribution[best] ? type : best), 4);
  const topTimeKey = Object.entries(trends.timeOfDayDistribution).sort((a, b) => b[1] - a[1])[0]?.[0] as keyof typeof timeLabel | undefined;
  const topColor = mostCommon(records.map((record) => record.color)) ?? "暂无";

  return (
    <ScrollView contentContainerStyle={styles.screen} style={styles.scroll} showsVerticalScrollIndicator={false}>
      <View style={styles.headerRow}>
        <PageHeader title="趋势" subtitle="最近有没有变化" />
        <Pill tone="neutral">轻量观察</Pill>
      </View>

      <View style={styles.segment}>
        <Text style={styles.segmentActive}>近 7 天</Text>
        <Text style={styles.segmentText}>近 14 天</Text>
        <Text style={styles.segmentText}>近 30 天</Text>
      </View>

      {!hasEnoughData ? (
        <Card style={styles.emptyCard}>
          <View style={styles.emptyMark}>
            <View style={styles.emptyLine} />
            <View style={[styles.emptyLine, styles.emptyLineShort]} />
          </View>
          <Text style={styles.emptyTitle}>记录还不多</Text>
          <Text style={styles.emptyText}>继续记录几天后更容易看出规律。</Text>
          <View style={styles.softDots}>
            {Array.from({ length: 7 }, (_, index) => (
              <View key={index} style={[styles.softDot, index < records.length && styles.softDotActive]} />
            ))}
          </View>
        </Card>
      ) : (
        <>
          <Card>
            <SectionTitle title="概览" action="近 7 天" />
            <View style={styles.metricGrid}>
              <Metric label="记录次数" value={`${trends.total} 次`} />
              <Metric label="常见类型" value={`${topType} 型`} />
              <Metric label="常见时段" value={topTimeKey ? timeLabel[topTimeKey] : "暂无"} />
            </View>
          </Card>

          <Card>
            <SectionTitle title="Bristol 类型分布" action={`以 ${topType} 型为主`} />
            <View style={styles.distributionList}>
              {bristolTypes.map((type) => {
                const value = trends.bristolDistribution[type];
                const percent = Math.round((value / total) * 100);
                return <DistributionRow key={type} label={`${type} 型`} percent={percent} active={type === topType} />;
              })}
            </View>
          </Card>

          <Card>
            <SectionTitle title="颜色变化" action={`最近以${topColor}为主`} />
            <View style={styles.colorRow}>
              {colorOptions.map((color) => {
                const count = records.filter((record) => record.color === color).length;
                const active = color === topColor;
                return (
                  <View key={color} style={[styles.colorChip, active && styles.colorChipActive]}>
                    <View style={[styles.colorDot, colorDotStyle(color)]} />
                    <Text style={[styles.colorText, active && styles.colorTextActive]}>{color}</Text>
                    <Text style={styles.colorCount}>{count} 次</Text>
                  </View>
                );
              })}
            </View>
          </Card>

          <Card>
            <SectionTitle title="最近 7 天" action="小概览" />
            <View style={styles.weekLine}>
              {Array.from({ length: 7 }, (_, index) => {
                const active = index < trends.total;
                return <View key={index} style={[styles.weekTick, active && styles.weekTickActive]} />;
              })}
            </View>
            <Text style={styles.helperText}>{trends.summary}</Text>
          </Card>
        </>
      )}
    </ScrollView>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.metric}>
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </View>
  );
}

function DistributionRow({ label, percent, active }: { label: string; percent: number; active: boolean }) {
  return (
    <View style={styles.distRow}>
      <Text style={styles.distLabel}>{label}</Text>
      <View style={styles.track}>
        <View style={[styles.fill, active && styles.fillActive, { width: `${percent}%` }]} />
      </View>
      <Text style={styles.percent}>{percent}%</Text>
    </View>
  );
}

function mostCommon<T extends string>(values: T[]) {
  const counts = new Map<T, number>();
  values.forEach((value) => counts.set(value, (counts.get(value) ?? 0) + 1));
  return [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
}

function colorDotStyle(color: DisplayColor) {
  if (color === "黄色") return { backgroundColor: colors.yellow };
  if (color === "深棕色") return { backgroundColor: colors.brown };
  if (color === "偏绿") return { backgroundColor: colors.primary };
  return { backgroundColor: "#B68B54" };
}

const styles = StyleSheet.create({
  scroll: {
    backgroundColor: colors.background,
    flex: 1,
  },
  screen: {
    gap: spacing.lg,
    padding: spacing.lg,
    paddingBottom: 112,
    paddingTop: 62,
  },
  headerRow: {
    alignItems: "flex-start",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  segment: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.pill,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    padding: 4,
  },
  segmentActive: {
    backgroundColor: colors.primaryMuted,
    borderRadius: radii.pill,
    color: colors.primaryDark,
    flex: 1,
    fontSize: 15,
    fontWeight: "800",
    paddingVertical: spacing.sm,
    textAlign: "center",
  },
  segmentText: {
    color: colors.muted,
    flex: 1,
    fontSize: 15,
    paddingVertical: spacing.sm,
    textAlign: "center",
  },
  emptyCard: {
    alignItems: "center",
    gap: spacing.md,
    paddingVertical: spacing.xxl,
  },
  emptyMark: {
    backgroundColor: colors.primaryMuted,
    borderRadius: 32,
    gap: spacing.xs,
    padding: spacing.lg,
  },
  emptyLine: {
    backgroundColor: colors.primary,
    borderRadius: radii.pill,
    height: 4,
    width: 46,
  },
  emptyLineShort: {
    width: 30,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: 22,
    fontWeight: "900",
  },
  emptyText: {
    color: colors.muted,
    fontSize: 15,
    lineHeight: 22,
    textAlign: "center",
  },
  softDots: {
    flexDirection: "row",
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  softDot: {
    backgroundColor: colors.border,
    borderRadius: 5,
    height: 10,
    width: 10,
  },
  softDotActive: {
    backgroundColor: colors.primary,
  },
  metricGrid: {
    flexDirection: "row",
    gap: spacing.md,
    marginTop: spacing.lg,
  },
  metric: {
    backgroundColor: colors.surfaceSoft,
    borderRadius: radii.md,
    flex: 1,
    padding: spacing.md,
  },
  metricValue: {
    color: colors.primaryDark,
    fontSize: 17,
    fontWeight: "900",
  },
  metricLabel: {
    color: colors.muted,
    fontSize: 12,
    marginTop: spacing.xs,
  },
  distributionList: {
    gap: spacing.md,
    marginTop: spacing.lg,
  },
  distRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.md,
  },
  distLabel: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "700",
    width: 42,
  },
  track: {
    backgroundColor: colors.surfaceSoft,
    borderRadius: radii.pill,
    flex: 1,
    height: 8,
  },
  fill: {
    backgroundColor: colors.border,
    borderRadius: radii.pill,
    height: 8,
  },
  fillActive: {
    backgroundColor: colors.primary,
  },
  percent: {
    color: colors.muted,
    fontSize: 13,
    textAlign: "right",
    width: 38,
  },
  colorRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.md,
    marginTop: spacing.lg,
  },
  colorChip: {
    alignItems: "center",
    backgroundColor: colors.surfaceSoft,
    borderColor: colors.border,
    borderRadius: radii.md,
    borderWidth: StyleSheet.hairlineWidth,
    minWidth: "45%",
    padding: spacing.md,
  },
  colorChipActive: {
    backgroundColor: colors.primaryMuted,
    borderColor: colors.primary,
  },
  colorDot: {
    borderRadius: 10,
    height: 20,
    marginBottom: spacing.sm,
    width: 20,
  },
  colorText: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "800",
  },
  colorTextActive: {
    color: colors.primaryDark,
  },
  colorCount: {
    color: colors.muted,
    fontSize: 12,
    marginTop: spacing.xs,
  },
  weekLine: {
    flexDirection: "row",
    gap: spacing.sm,
    marginTop: spacing.xl,
  },
  weekTick: {
    backgroundColor: colors.border,
    borderRadius: radii.pill,
    flex: 1,
    height: 6,
  },
  weekTickActive: {
    backgroundColor: colors.primary,
  },
  helperText: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 21,
    marginTop: spacing.lg,
  },
});
