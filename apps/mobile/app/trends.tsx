import { buildSevenDayTrends, type BristolType } from "@lalema/shared";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useRecordsStore } from "../src/store/recordsStore";
import { colors, spacing } from "../src/theme";

const bristolTypes: BristolType[] = [1, 2, 3, 4, 5, 6, 7];

const timeLabel = {
  morning: "早上",
  afternoon: "下午",
  evening: "晚上",
  night: "夜间",
};

export default function TrendsScreen() {
  const records = useRecordsStore((state) => state.visibleRecords());
  const trends = buildSevenDayTrends(records);
  const topType = bristolTypes.reduce((best, type) => (trends.bristolDistribution[type] > trends.bristolDistribution[best] ? type : best), 4);
  const topTime = Object.entries(trends.timeOfDayDistribution).sort((a, b) => b[1] - a[1])[0]?.[0] as keyof typeof timeLabel;
  const total = Math.max(trends.total, 1);

  return (
    <ScrollView contentContainerStyle={styles.screen} style={styles.scroll}>
      <View style={styles.header}>
        <Text style={styles.title}>近 7 天趋势</Text>
        <Text style={styles.subtitle}>看看最近的记录规律</Text>
      </View>

      <View style={styles.segment}>
        <Text style={styles.segmentActive}>近 7 天</Text>
        <Text style={styles.segmentText}>近 14 天</Text>
        <Text style={styles.segmentText}>近 30 天</Text>
      </View>

      <View style={styles.card}>
        <View style={styles.overviewRow}>
          <View>
            <Text style={styles.cardTitle}>本周概览</Text>
            <Text style={styles.summaryTitle}>{trends.total > 0 ? "这周记录较规律" : "还没有形成趋势"}</Text>
            <Text style={styles.summaryText}>{trends.summary}</Text>
          </View>
          <Text style={styles.mascot}>⌣</Text>
        </View>
        <View style={styles.metricRow}>
          <View style={styles.metric}>
            <Text style={styles.metricValue}>{trends.total} 次</Text>
            <Text style={styles.metricLabel}>记录总数</Text>
          </View>
          <View style={styles.metric}>
            <Text style={styles.metricValue}>{topType} 型为主</Text>
            <Text style={styles.metricLabel}>最常见类型</Text>
          </View>
          <View style={styles.metric}>
            <Text style={styles.metricValue}>{timeLabel[topTime] ?? "暂无"}</Text>
            <Text style={styles.metricLabel}>常见时段</Text>
          </View>
        </View>
      </View>

      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>排便频率</Text>
          <Text style={styles.inlineHint}>近 7 天共记录 <Text style={styles.greenStrong}>{trends.total} 次</Text></Text>
        </View>
        <View style={styles.barChart}>
          {Array.from({ length: 7 }, (_, index) => {
            const count = index === 3 ? Math.min(2, trends.total) : index < trends.total ? 1 : 0;
            return (
              <View key={index} style={styles.barItem}>
                <Text style={styles.barCount}>{count}</Text>
                <View style={[styles.bar, count === 0 && styles.emptyBar, { height: 18 + count * 28 }]} />
                <Text style={styles.barLabel}>{index === 6 ? "今天" : `5/${16 + index}`}</Text>
              </View>
            );
          })}
        </View>
      </View>

      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>Bristol 类型分布</Text>
          <Text style={styles.inlineHint}>以 <Text style={styles.greenStrong}>{topType} 型</Text> 为主</Text>
        </View>
        <View style={styles.distributionRow}>
          <View style={styles.donut}>
            <Text style={styles.donutText}>{topType}型{"\n"}{Math.round((trends.bristolDistribution[topType] / total) * 100)}%</Text>
          </View>
          <View style={styles.distributionList}>
            {bristolTypes.map((type) => {
              const value = trends.bristolDistribution[type];
              const percent = Math.round((value / total) * 100);
              return (
                <View key={type} style={styles.distRow}>
                  <Text style={styles.distLabel}>{type} 型</Text>
                  <View style={styles.track}>
                    <View style={[styles.fill, { width: `${percent}%` }]} />
                  </View>
                  <Text style={styles.percent}>{percent}%</Text>
                </View>
              );
            })}
          </View>
        </View>
      </View>

      <View style={styles.twoColumn}>
        <View style={styles.smallCard}>
          <Text style={styles.smallTitle}>常见记录时段</Text>
          <Text style={styles.bigGreen}>{timeLabel[topTime] ?? "暂无"}</Text>
          <Text style={styles.summaryText}>记录多集中在早上 7:00-9:00</Text>
        </View>
        <View style={styles.smallCard}>
          <Text style={styles.smallTitle}>颜色变化</Text>
          <Text style={styles.bigGreen}>黄褐色</Text>
          <Text style={styles.summaryText}>最近以日常色为主</Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>生活习惯关联提示</Text>
        <Text style={styles.tipText}>最近偏干，可能和饮水少有关。可以试着多补充水分，让肠道更轻松。</Text>
        <View style={styles.habitRow}>
          <Text style={styles.habitActive}>💧 饮水少</Text>
          <Text style={styles.habit}>🌶 辛辣</Text>
          <Text style={styles.habit}>🌙 熬夜</Text>
          <Text style={styles.habit}>🏃 运动</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.background,
    gap: spacing.lg,
    padding: spacing.lg,
    paddingBottom: 104,
    paddingTop: 70,
  },
  scroll: {
    backgroundColor: colors.background,
    flex: 1,
  },
  header: {
    alignItems: "center",
  },
  title: {
    color: colors.text,
    fontSize: 28,
    fontWeight: "900",
  },
  subtitle: {
    color: colors.muted,
    fontSize: 15,
    marginTop: spacing.xs,
  },
  segment: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 999,
    borderWidth: 1,
    flexDirection: "row",
    padding: 3,
  },
  segmentActive: {
    backgroundColor: colors.primaryMuted,
    borderRadius: 999,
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
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    gap: spacing.md,
    padding: spacing.lg,
    shadowColor: colors.shadow,
    shadowOpacity: 0.14,
    shadowRadius: 14,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  cardTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "900",
  },
  overviewRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  summaryTitle: {
    color: colors.text,
    fontSize: 20,
    fontWeight: "900",
    marginTop: spacing.md,
  },
  summaryText: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 20,
    marginTop: spacing.xs,
  },
  mascot: {
    color: colors.brown,
    fontSize: 64,
  },
  metricRow: {
    flexDirection: "row",
    gap: spacing.md,
  },
  metric: {
    backgroundColor: "#FBFAF7",
    borderRadius: 14,
    flex: 1,
    padding: spacing.md,
  },
  metricValue: {
    color: colors.primaryDark,
    fontSize: 15,
    fontWeight: "900",
  },
  metricLabel: {
    color: colors.muted,
    fontSize: 12,
    marginTop: spacing.xs,
  },
  inlineHint: {
    color: colors.muted,
    fontSize: 13,
  },
  greenStrong: {
    color: colors.primary,
    fontWeight: "900",
  },
  barChart: {
    alignItems: "flex-end",
    flexDirection: "row",
    height: 116,
    justifyContent: "space-between",
  },
  barItem: {
    alignItems: "center",
    gap: spacing.xs,
  },
  barCount: {
    color: colors.text,
    fontSize: 13,
    fontWeight: "800",
  },
  bar: {
    backgroundColor: colors.primary,
    borderRadius: 999,
    width: 14,
  },
  emptyBar: {
    backgroundColor: "#D8D8D8",
  },
  barLabel: {
    color: colors.muted,
    fontSize: 12,
  },
  distributionRow: {
    flexDirection: "row",
    gap: spacing.lg,
  },
  donut: {
    alignItems: "center",
    borderColor: colors.primary,
    borderRadius: 72,
    borderWidth: 18,
    height: 132,
    justifyContent: "center",
    width: 132,
  },
  donutText: {
    color: colors.text,
    fontSize: 20,
    fontWeight: "900",
    textAlign: "center",
  },
  distributionList: {
    flex: 1,
    gap: spacing.sm,
  },
  distRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.sm,
  },
  distLabel: {
    color: colors.text,
    fontSize: 12,
    width: 34,
  },
  track: {
    backgroundColor: "#F4F0EA",
    borderRadius: 999,
    flex: 1,
    height: 10,
  },
  fill: {
    backgroundColor: colors.primary,
    borderRadius: 999,
    height: 10,
  },
  percent: {
    color: colors.muted,
    fontSize: 12,
    width: 34,
  },
  twoColumn: {
    flexDirection: "row",
    gap: spacing.md,
  },
  smallCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    flex: 1,
    padding: spacing.lg,
  },
  smallTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "900",
  },
  bigGreen: {
    color: colors.primary,
    fontSize: 20,
    fontWeight: "900",
    marginTop: spacing.md,
  },
  tipText: {
    color: colors.text,
    fontSize: 16,
    lineHeight: 24,
  },
  habitRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  habitActive: {
    backgroundColor: colors.blueMuted,
    borderRadius: 12,
    color: colors.blue,
    fontSize: 13,
    fontWeight: "800",
    padding: spacing.sm,
  },
  habit: {
    backgroundColor: "#FBFAF7",
    borderRadius: 12,
    color: colors.text,
    fontSize: 13,
    padding: spacing.sm,
  },
});
