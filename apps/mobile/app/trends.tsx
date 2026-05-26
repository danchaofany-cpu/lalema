import { buildSevenDayTrends, type BristolType } from "@lalema/shared";
import { CalendarDays, CheckSquare, Moon, NotebookPen, Sunrise, Sun, Sunset, TextSearch } from "lucide-react-native";
import { useMemo } from "react";
import { Image, ScrollView, StyleSheet, Text, View } from "react-native";
import { Card } from "../src/components/ui";
import { useRecordsStore } from "../src/store/recordsStore";
import { colors, radii, spacing } from "../src/theme";

const trendsMascot = require("../assets/mascot/trends.png");

const bristolTypes: BristolType[] = [1, 2, 3, 4, 5, 6, 7];
const weekdays = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];

const timeLabel = {
  morning: "清晨",
  afternoon: "白天",
  evening: "傍晚",
  night: "夜间",
};

const timeCards = [
  { key: "afternoon", label: "白天", Icon: Sun },
  { key: "evening", label: "傍晚", Icon: Sunset },
  { key: "night", label: "夜间", Icon: Moon },
  { key: "morning", label: "清晨", Icon: Sunrise },
] as const;

const recentDays = () => {
  const today = new Date();
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (6 - index));
    return date;
  });
};

const formatDay = (date: Date) => `${date.getMonth() + 1}/${date.getDate()}`;

export default function TrendsScreen() {
  const allRecords = useRecordsStore((state) => state.records);
  const records = useMemo(() => allRecords.filter((record) => record.deletedAt === null), [allRecords]);
  const trends = buildSevenDayTrends(records);
  const total = Math.max(trends.total, 1);
  const hasRecords = trends.total > 0;
  const hasEnoughData = trends.total >= 5;
  const topType = bristolTypes.reduce((best, type) => (trends.bristolDistribution[type] > trends.bristolDistribution[best] ? type : best), 4);
  const topTimeKey = Object.entries(trends.timeOfDayDistribution).sort((a, b) => b[1] - a[1])[0]?.[0] as keyof typeof timeLabel | undefined;
  const overviewText = hasRecords
    ? hasEnoughData
      ? trends.summary
      : `近 7 天记录 ${trends.total} 次。继续记录几天后，更容易看出规律。`
    : "本周还没有留下记录，去记一次来看看排便规律吧。";

  const countForDay = (date: Date) => records.filter((record) => new Date(record.recordedAt).toDateString() === date.toDateString()).length;

  return (
    <ScrollView contentContainerStyle={styles.screen} style={styles.scroll} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>趋势</Text>
          <Text style={styles.subtitle}>看看最近的记录规律</Text>
        </View>
        <View style={styles.roundButton}>
          <CalendarDays color={colors.primary} size={25} strokeWidth={2.6} />
        </View>
      </View>

      <View style={styles.segment}>
        <Text style={styles.segmentActive}>近7天</Text>
        <Text style={styles.segmentText}>近14天</Text>
        <Text style={styles.segmentText}>近30天</Text>
      </View>

      <Card style={styles.overviewCard}>
        <View style={styles.overviewTop}>
          <View>
            <Text style={styles.cardTitle}>本周概览</Text>
            <Text style={styles.overviewText}>{overviewText}</Text>
          </View>
          <View style={styles.mascotFrame}>
            <Image source={trendsMascot} style={styles.mascot} />
          </View>
        </View>
        {hasRecords ? (
          <View style={styles.metricRow}>
            <Metric icon={<CheckSquare color={colors.surfacePure} size={22} strokeWidth={2.5} />} label="记录总数" value={`${trends.total}次`} active />
            <Metric icon={<TextSearch color={colors.primary} size={22} strokeWidth={2.4} />} label="常见类型" value={`${topType}型`} />
            <Metric icon={<Moon color={colors.warning} size={22} strokeWidth={2.4} />} label="常见时段" value={topTimeKey ? timeLabel[topTimeKey] : "暂无"} tone="yellow" />
          </View>
        ) : null}
      </Card>

      <Card style={styles.card}>
        <Text style={styles.cardTitle}>排便频率</Text>
        <Text style={styles.cardHint}>近7天共记录{trends.total}次</Text>
        <View style={styles.frequencyChart}>
          {recentDays().map((day, index) => {
            const count = countForDay(day);
            const active = count > 0;
            const isToday = index === 6;
            return (
              <View key={day.toISOString()} style={styles.freqItem}>
                <Text style={[styles.freqCount, active && styles.activeText]}>{count}</Text>
                <View style={[styles.freqBar, active && styles.freqBarActive, count > 1 && styles.freqBarTall]} />
                <Text style={[styles.freqDate, isToday && styles.activeText]}>{formatDay(day)}</Text>
                <Text style={[styles.freqWeek, isToday && styles.activeText]}>{isToday ? "今天" : weekdays[day.getDay()]}</Text>
              </View>
            );
          })}
        </View>
      </Card>

      {!hasEnoughData ? (
        <Card style={styles.lowDataCard}>
          <View style={styles.lowDataIcon}>
            <NotebookPen color={colors.primary} size={28} strokeWidth={2.5} />
          </View>
          <View style={styles.lowDataCopy}>
            <Text style={styles.lowDataTitle}>记录还不多</Text>
            <Text style={styles.lowDataBody}>再连续记录几天后，类型分布、颜色变化和常见时段会更有参考价值。现在先把每次记录留住就很好。</Text>
          </View>
        </Card>
      ) : (
        <>
          <Card style={styles.card}>
            <Text style={styles.cardTitle}>Bristol 类型分布</Text>
            <View style={styles.bristolBlock}>
              <View style={styles.donut}>
                <View style={styles.donutCenter}>
                  <Text style={styles.donutType}>{topType}型</Text>
                  <Text style={styles.donutPercent}>{Math.round((trends.bristolDistribution[topType] / total) * 100)}%</Text>
                </View>
              </View>
              <View style={styles.distList}>
                {bristolTypes.map((type) => {
                  const percent = Math.round((trends.bristolDistribution[type] / total) * 100);
                  return (
                    <View key={type} style={styles.distRow}>
                      <Text style={[styles.distLabel, type === topType && styles.activeText]}>{type}型</Text>
                      <View style={styles.track}>
                        <View style={[styles.fill, type === topType && styles.fillActive, { width: `${percent}%` }]} />
                      </View>
                      <Text style={[styles.percent, type === topType && styles.activeText]}>{percent}%</Text>
                    </View>
                  );
                })}
              </View>
            </View>
          </Card>

          <Card style={styles.card}>
            <Text style={styles.cardTitle}>时段分布</Text>
            <View style={styles.timeGrid}>
              {timeCards.map(({ key, label, Icon }) => {
                const value = trends.timeOfDayDistribution[key];
                const percent = Math.round((value / total) * 100);
                const active = key === topTimeKey;
                return (
                  <View key={key} style={[styles.timeCard, active && styles.timeCardActive]}>
                    <Icon color={active ? colors.primary : colors.warning} size={27} strokeWidth={2.5} />
                    <Text style={[styles.timeLabel, active && styles.activeText]}>{label}</Text>
                    <Text style={[styles.timeValue, active && styles.activeText]}>{percent}%</Text>
                  </View>
                );
              })}
            </View>
          </Card>
        </>
      )}
    </ScrollView>
  );
}

function Metric({ icon, label, value, active = false, tone = "green" }: { icon: React.ReactNode; label: string; value: string; active?: boolean; tone?: "green" | "yellow" }) {
  return (
    <View style={styles.metric}>
      <View style={[styles.metricIcon, active && styles.metricIconActive, tone === "yellow" && styles.metricIconYellow]}>{icon}</View>
      <View style={styles.metricCopy}>
        <Text style={styles.metricValue} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.82}>
          {value}
        </Text>
        <Text style={styles.metricLabel} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.82}>
          {label}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: {
    backgroundColor: colors.background,
    flex: 1,
  },
  screen: {
    gap: spacing.lg,
    paddingBottom: 120,
    paddingHorizontal: 16,
    paddingTop: 74,
  },
  header: {
    alignItems: "flex-start",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  title: {
    color: colors.primary,
    fontSize: 34,
    fontWeight: "900",
  },
  subtitle: {
    color: colors.muted,
    fontSize: 16,
    lineHeight: 24,
    marginTop: spacing.sm,
  },
  roundButton: {
    alignItems: "center",
    backgroundColor: colors.surfacePure,
    borderRadius: 25,
    height: 50,
    justifyContent: "center",
    shadowColor: colors.shadow,
    shadowOpacity: 0.18,
    shadowRadius: 16,
    width: 50,
  },
  segment: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.md,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    padding: 2,
  },
  segmentActive: {
    backgroundColor: colors.surfacePure,
    borderColor: colors.border,
    borderRadius: radii.md,
    borderWidth: StyleSheet.hairlineWidth,
    color: colors.primary,
    flex: 1,
    fontSize: 15,
    fontWeight: "900",
    paddingVertical: 10,
    textAlign: "center",
  },
  segmentText: {
    color: colors.muted,
    flex: 1,
    fontSize: 15,
    paddingVertical: 11,
    textAlign: "center",
  },
  overviewCard: {
    overflow: "hidden",
  },
  overviewTop: {
    minHeight: 90,
  },
  mascotFrame: {
    height: 86,
    position: "absolute",
    right: 0,
    top: -8,
    width: 86,
  },
  mascot: {
    height: "100%",
    resizeMode: "contain",
    width: "100%",
  },
  card: {
    gap: spacing.md,
  },
  cardTitle: {
    color: colors.text,
    fontSize: 19,
    fontWeight: "900",
  },
  overviewText: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: "400",
    lineHeight: 20,
    marginTop: spacing.md,
    maxWidth: 208,
  },
  metricRow: {
    flexDirection: "row",
    gap: 7,
    marginTop: spacing.md,
  },
  metric: {
    alignItems: "center",
    backgroundColor: colors.surfacePure,
    borderColor: colors.border,
    borderRadius: radii.md,
    borderWidth: StyleSheet.hairlineWidth,
    flex: 1,
    gap: spacing.xs,
    minHeight: 88,
    paddingHorizontal: 4,
    paddingVertical: spacing.sm,
  },
  metricIcon: {
    alignItems: "center",
    backgroundColor: colors.primaryMuted,
    borderRadius: 20,
    height: 36,
    justifyContent: "center",
    width: 36,
  },
  metricIconActive: {
    backgroundColor: colors.primary,
  },
  metricIconYellow: {
    backgroundColor: colors.yellowMuted,
  },
  metricCopy: {
    alignItems: "center",
    width: "100%",
  },
  metricValue: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "900",
    textAlign: "center",
  },
  metricLabel: {
    color: colors.muted,
    fontSize: 11,
    marginTop: spacing.xs,
    textAlign: "center",
  },
  cardHint: {
    color: colors.muted,
    fontSize: 15,
    marginTop: -spacing.xs,
  },
  lowDataCard: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.lg,
  },
  lowDataIcon: {
    alignItems: "center",
    backgroundColor: colors.primaryMuted,
    borderRadius: 28,
    height: 56,
    justifyContent: "center",
    width: 56,
  },
  lowDataCopy: {
    flex: 1,
  },
  lowDataTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "900",
  },
  lowDataBody: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 22,
    marginTop: spacing.xs,
  },
  frequencyChart: {
    alignItems: "flex-end",
    flexDirection: "row",
    height: 136,
    justifyContent: "space-between",
  },
  freqItem: {
    alignItems: "center",
    flex: 1,
  },
  freqCount: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "900",
  },
  freqBar: {
    backgroundColor: colors.border,
    borderRadius: radii.pill,
    height: 36,
    marginTop: spacing.sm,
    width: 14,
  },
  freqBarActive: {
    backgroundColor: colors.primary,
    height: 48,
  },
  freqBarTall: {
    height: 64,
  },
  freqDate: {
    color: colors.muted,
    fontSize: 12,
    marginTop: spacing.md,
  },
  freqWeek: {
    color: colors.muted,
    fontSize: 12,
    marginTop: 2,
  },
  activeText: {
    color: colors.primary,
    fontWeight: "900",
  },
  bristolBlock: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.md,
  },
  donut: {
    alignItems: "center",
    borderColor: colors.primary,
    borderRadius: 50,
    borderWidth: 15,
    height: 100,
    justifyContent: "center",
    width: 100,
  },
  donutCenter: {
    alignItems: "center",
    backgroundColor: colors.surfacePure,
    borderRadius: 40,
    height: 68,
    justifyContent: "center",
    width: 68,
  },
  donutType: {
    color: colors.text,
    fontSize: 20,
    fontWeight: "900",
  },
  donutPercent: {
    color: colors.muted,
    fontSize: 17,
    marginTop: 2,
  },
  distList: {
    flex: 1,
    gap: spacing.sm,
  },
  distRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.sm,
  },
  distLabel: {
    color: colors.muted,
    fontSize: 13,
    width: 34,
  },
  track: {
    backgroundColor: colors.border,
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
    width: 34,
  },
  timeGrid: {
    flexDirection: "row",
    gap: 7,
  },
  timeCard: {
    alignItems: "center",
    backgroundColor: colors.surfacePure,
    borderColor: colors.border,
    borderRadius: radii.md,
    borderWidth: StyleSheet.hairlineWidth,
    flex: 1,
    paddingVertical: spacing.md,
  },
  timeCardActive: {
    backgroundColor: colors.primaryMuted,
    borderColor: colors.primary,
  },
  timeLabel: {
    color: colors.text,
    fontSize: 13,
    fontWeight: "800",
    marginTop: spacing.sm,
  },
  timeValue: {
    color: colors.muted,
    fontSize: 13,
    marginTop: spacing.xs,
  },
});
