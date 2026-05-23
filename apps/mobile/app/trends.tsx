import { buildSevenDayTrends, type BristolType } from "@lalema/shared";
import { CalendarDays, CheckSquare, ChartPie, Clock3, Moon, Sunrise, Sun, Sunset, TextSearch } from "lucide-react-native";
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
  const records = useRecordsStore((state) => state.visibleRecords());
  const trends = buildSevenDayTrends(records);
  const total = Math.max(trends.total, 1);
  const topType = bristolTypes.reduce((best, type) => (trends.bristolDistribution[type] > trends.bristolDistribution[best] ? type : best), 4);
  const topTimeKey = Object.entries(trends.timeOfDayDistribution).sort((a, b) => b[1] - a[1])[0]?.[0] as keyof typeof timeLabel | undefined;

  const countForDay = (date: Date) => records.filter((record) => new Date(record.recordedAt).toDateString() === date.toDateString()).length;

  return (
    <ScrollView contentContainerStyle={styles.screen} style={styles.scroll} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>趋势～</Text>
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
            <Text style={styles.cardTitle}>本周概览～</Text>
            <Text style={styles.overviewText}>{trends.summary}</Text>
          </View>
          <View style={styles.mascotFrame}>
            <Image source={trendsMascot} style={styles.mascot} />
          </View>
        </View>
        <View style={styles.metricRow}>
          <Metric icon={<CheckSquare color={colors.surfacePure} size={25} strokeWidth={2.8} />} label="记录总数" value={`${trends.total}次`} active />
          <Metric icon={<TextSearch color={colors.primary} size={25} strokeWidth={2.6} />} label="最常见类型" value={`${topType}型为主`} />
          <Metric icon={<Moon color={colors.warning} size={25} strokeWidth={2.6} />} label="常见时段" value={topTimeKey ? timeLabel[topTimeKey] : "暂无"} tone="yellow" />
        </View>
      </Card>

      <Card style={styles.card}>
        <Text style={styles.cardTitle}>排便频率～</Text>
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

      <Card style={styles.card}>
        <Text style={styles.cardTitle}>Bristol 类型分布～</Text>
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
        <Text style={styles.cardTitle}>时段分布～</Text>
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
    </ScrollView>
  );
}

function Metric({ icon, label, value, active = false, tone = "green" }: { icon: React.ReactNode; label: string; value: string; active?: boolean; tone?: "green" | "yellow" }) {
  return (
    <View style={styles.metric}>
      <View style={[styles.metricIcon, active && styles.metricIconActive, tone === "yellow" && styles.metricIconYellow]}>{icon}</View>
      <View>
        <Text style={styles.metricValue}>{value}</Text>
        <Text style={styles.metricLabel}>{label}</Text>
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
    paddingHorizontal: 18,
    paddingTop: 58,
  },
  header: {
    alignItems: "flex-start",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  title: {
    color: colors.primary,
    fontSize: 38,
    fontWeight: "900",
  },
  subtitle: {
    color: colors.muted,
    fontSize: 17,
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
    fontSize: 16,
    fontWeight: "900",
    paddingVertical: 10,
    textAlign: "center",
  },
  segmentText: {
    color: colors.muted,
    flex: 1,
    fontSize: 16,
    paddingVertical: 11,
    textAlign: "center",
  },
  overviewCard: {
    overflow: "hidden",
  },
  overviewTop: {
    minHeight: 84,
  },
  mascotFrame: {
    height: 104,
    position: "absolute",
    right: -2,
    top: -18,
    width: 104,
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
    fontSize: 21,
    fontWeight: "900",
  },
  overviewText: {
    color: colors.muted,
    fontSize: 15,
    lineHeight: 22,
    marginTop: spacing.md,
    maxWidth: 232,
  },
  metricRow: {
    flexDirection: "row",
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  metric: {
    alignItems: "center",
    backgroundColor: colors.surfacePure,
    borderColor: colors.border,
    borderRadius: radii.md,
    borderWidth: StyleSheet.hairlineWidth,
    flex: 1,
    flexDirection: "row",
    gap: spacing.sm,
    minHeight: 72,
    padding: spacing.sm,
  },
  metricIcon: {
    alignItems: "center",
    backgroundColor: colors.primaryMuted,
    borderRadius: 22,
    height: 44,
    justifyContent: "center",
    width: 44,
  },
  metricIconActive: {
    backgroundColor: colors.primary,
  },
  metricIconYellow: {
    backgroundColor: colors.yellowMuted,
  },
  metricValue: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "900",
  },
  metricLabel: {
    color: colors.muted,
    fontSize: 12,
    marginTop: spacing.xs,
  },
  cardHint: {
    color: colors.muted,
    fontSize: 15,
    marginTop: -spacing.xs,
  },
  frequencyChart: {
    alignItems: "flex-end",
    flexDirection: "row",
    height: 146,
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
    height: 42,
    marginTop: spacing.sm,
    width: 15,
  },
  freqBarActive: {
    backgroundColor: colors.primary,
    height: 56,
  },
  freqBarTall: {
    height: 76,
  },
  freqDate: {
    color: colors.muted,
    fontSize: 13,
    marginTop: spacing.md,
  },
  freqWeek: {
    color: colors.muted,
    fontSize: 13,
    marginTop: 2,
  },
  activeText: {
    color: colors.primary,
    fontWeight: "900",
  },
  bristolBlock: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.lg,
  },
  donut: {
    alignItems: "center",
    borderColor: colors.primary,
    borderRadius: 58,
    borderWidth: 18,
    height: 116,
    justifyContent: "center",
    width: 116,
  },
  donutCenter: {
    alignItems: "center",
    backgroundColor: colors.surfacePure,
    borderRadius: 40,
    height: 78,
    justifyContent: "center",
    width: 78,
  },
  donutType: {
    color: colors.text,
    fontSize: 23,
    fontWeight: "900",
  },
  donutPercent: {
    color: colors.muted,
    fontSize: 20,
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
    gap: spacing.sm,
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
    fontSize: 14,
    fontWeight: "800",
    marginTop: spacing.sm,
  },
  timeValue: {
    color: colors.muted,
    fontSize: 13,
    marginTop: spacing.xs,
  },
});
