import { Link } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { buildSevenDayTrends } from "@lalema/shared";
import { useRecordsStore } from "../src/store/recordsStore";
import { colors, spacing } from "../src/theme";

const formatDate = (value: string) => {
  const date = new Date(value);
  return `${date.getMonth() + 1}月${date.getDate()}日`;
};

const formatTime = (value: string) => {
  return new Date(value).toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" });
};

const lastSevenDays = () => {
  const today = new Date();
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (6 - index));
    return date;
  });
};

export default function HomeScreen() {
  const records = useRecordsStore((state) => state.visibleRecords());
  const latest = records[0] ?? null;
  const trends = buildSevenDayTrends(records);
  const days = lastSevenDays();
  const today = new Date();

  const countForDay = (date: Date) => {
    return records.filter((record) => {
      const recordedAt = new Date(record.recordedAt);
      return recordedAt.toDateString() === date.toDateString();
    }).length;
  };

  return (
    <ScrollView contentContainerStyle={styles.screen} style={styles.scroll}>
      <View style={styles.hero}>
        <View>
          <Text style={styles.brand}>拉了吗⌣</Text>
          <Text style={styles.greeting}>早安，☀</Text>
          <Text style={styles.heroText}>今天也关注一下肠道状态吧</Text>
          <Text style={styles.dateText}>
            {today.getMonth() + 1}月{today.getDate()}日  星期{["日", "一", "二", "三", "四", "五", "六"][today.getDay()]}
          </Text>
        </View>
        <View style={styles.plantArt}>
          <Text style={styles.plantLeaf}>⌁</Text>
          <Text style={styles.plantCup}>▰</Text>
        </View>
      </View>

      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>今日排便状态</Text>
          <View style={styles.donePill}>
            <Text style={styles.doneText}>{latest ? "✓ 今日已记录" : "待记录"}</Text>
          </View>
        </View>
        <View style={styles.statusRow}>
          <View style={styles.mascot}>
            <Text style={styles.mascotFace}>{latest ? "✓" : "?"}</Text>
          </View>
          <View style={styles.statusList}>
            <Text style={styles.statusItem}>◷ 最近一次　{latest ? formatTime(latest.recordedAt) : "--:--"}</Text>
            <Text style={styles.statusItem}>♙ Bristol {latest ? `${latest.bristolType}型` : "未记录"}</Text>
            <Text style={styles.statusItem}>◒ 颜色：{latest?.color ?? "暂无"}</Text>
            <Text style={styles.statusItem}>
              ≋ 状态倾向：<Text style={styles.greenText}>{latest?.tendency ?? "待观察"}</Text>
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>近 7 天趋势</Text>
        <View style={styles.chart}>
          {days.map((day) => {
            const count = countForDay(day);
            const height = 26 + Math.min(count, 3) * 18;
            return (
              <View key={day.toISOString()} style={styles.dayColumn}>
                <Text style={styles.dayCount}>{count}</Text>
                <View style={[styles.bar, { height }]} />
                <Text style={[styles.dayLabel, day.toDateString() === today.toDateString() && styles.todayLabel]}>{day.getMonth() + 1}/{day.getDate()}</Text>
              </View>
            );
          })}
        </View>
        <View style={styles.legendRow}>
          <Text style={styles.legend}>● 正常</Text>
          <Text style={styles.legendYellow}>● 稍干</Text>
          <Text style={styles.legendBlue}>● 偏稀</Text>
          <Text style={styles.legendMuted}>● 未记录</Text>
        </View>
      </View>

      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>最近记录</Text>
          <Link href="/trends" style={styles.moreLink}>
            查看更多 ›
          </Link>
        </View>
        {records.slice(0, 4).map((record) => (
          <Link key={record.id} href={`/records/${record.id}`} asChild>
            <Pressable style={styles.recordRow}>
              <Text style={styles.recordDate}>◷ {formatDate(record.recordedAt)}　{formatTime(record.recordedAt)}</Text>
              <Text style={styles.tagBlue}>{record.bristolType}型</Text>
              <Text style={styles.tagBrown}>{record.color}</Text>
              <Text style={styles.tagGreen}>{record.tendency}</Text>
            </Pressable>
          </Link>
        ))}
        {records.length === 0 ? <Text style={styles.emptyText}>还没有记录，先从今天开始。</Text> : null}
      </View>

      <Link href="/record" asChild>
        <Pressable style={styles.primaryButton}>
          <Text style={styles.primaryButtonText}>✎ 记录一次</Text>
        </Pressable>
      </Link>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.background,
    gap: spacing.lg,
    padding: spacing.lg,
    paddingBottom: 104,
    paddingTop: 54,
  },
  scroll: {
    backgroundColor: colors.background,
    flex: 1,
  },
  hero: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  brand: {
    color: colors.primary,
    fontSize: 24,
    fontWeight: "900",
    marginBottom: spacing.xl,
  },
  greeting: {
    color: colors.text,
    fontSize: 34,
    fontWeight: "900",
  },
  heroText: {
    color: colors.text,
    fontSize: 21,
    marginTop: spacing.xs,
  },
  dateText: {
    color: colors.muted,
    fontSize: 15,
    marginTop: spacing.md,
  },
  plantArt: {
    alignItems: "center",
    justifyContent: "center",
    width: 132,
  },
  plantLeaf: {
    color: "#8BCB6B",
    fontSize: 72,
    transform: [{ rotate: "-28deg" }],
  },
  plantCup: {
    color: "#B8D49E",
    fontSize: 54,
    marginTop: -22,
  },
  card: {
    backgroundColor: colors.surface,
    borderColor: "#F1ECE4",
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    gap: spacing.md,
    padding: spacing.lg,
    shadowColor: colors.shadow,
    shadowOpacity: 0.16,
    shadowRadius: 16,
  },
  cardHeader: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  cardTitle: {
    color: colors.text,
    fontSize: 19,
    fontWeight: "900",
  },
  donePill: {
    backgroundColor: colors.primaryMuted,
    borderColor: "#B8DDA9",
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  doneText: {
    color: colors.primaryDark,
    fontSize: 13,
    fontWeight: "800",
  },
  statusRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.xl,
  },
  mascot: {
    alignItems: "center",
    backgroundColor: colors.primaryMuted,
    borderRadius: 76,
    height: 132,
    justifyContent: "center",
    width: 132,
  },
  mascotFace: {
    color: colors.primary,
    fontSize: 48,
    fontWeight: "900",
  },
  statusList: {
    flex: 1,
    gap: spacing.sm,
  },
  statusItem: {
    borderBottomColor: "#EFEAE1",
    borderBottomWidth: StyleSheet.hairlineWidth,
    color: colors.text,
    fontSize: 15,
    paddingBottom: spacing.sm,
  },
  greenText: {
    color: colors.primaryDark,
    fontWeight: "800",
  },
  chart: {
    alignItems: "flex-end",
    flexDirection: "row",
    height: 118,
    justifyContent: "space-between",
  },
  dayColumn: {
    alignItems: "center",
    gap: spacing.xs,
    width: 38,
  },
  dayCount: {
    color: colors.text,
    fontSize: 13,
    fontWeight: "800",
  },
  bar: {
    backgroundColor: colors.primary,
    borderRadius: 999,
    width: 12,
  },
  dayLabel: {
    color: colors.muted,
    fontSize: 12,
  },
  todayLabel: {
    color: colors.primary,
    fontWeight: "800",
  },
  legendRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.md,
  },
  legend: {
    color: colors.primary,
    fontSize: 12,
  },
  legendYellow: {
    color: colors.yellow,
    fontSize: 12,
  },
  legendBlue: {
    color: colors.blue,
    fontSize: 12,
  },
  legendMuted: {
    color: colors.subtle,
    fontSize: 12,
  },
  moreLink: {
    color: colors.muted,
    fontSize: 14,
  },
  recordRow: {
    alignItems: "center",
    borderBottomColor: "#EFEAE1",
    borderBottomWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    gap: spacing.sm,
    paddingVertical: spacing.sm,
  },
  recordDate: {
    color: colors.text,
    flex: 1,
    fontSize: 13,
  },
  tagBlue: {
    backgroundColor: colors.blueMuted,
    borderRadius: 8,
    color: colors.blue,
    fontSize: 12,
    fontWeight: "800",
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  tagBrown: {
    backgroundColor: colors.brownMuted,
    borderRadius: 8,
    color: colors.brown,
    fontSize: 12,
    fontWeight: "800",
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  tagGreen: {
    backgroundColor: colors.primaryMuted,
    borderRadius: 8,
    color: colors.primaryDark,
    fontSize: 12,
    fontWeight: "800",
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  emptyText: {
    color: colors.muted,
    fontSize: 14,
  },
  primaryButton: {
    alignItems: "center",
    backgroundColor: colors.primary,
    borderRadius: 999,
    paddingVertical: spacing.lg,
    shadowColor: colors.primary,
    shadowOpacity: 0.25,
    shadowRadius: 14,
  },
  primaryButtonText: {
    color: colors.surface,
    fontSize: 24,
    fontWeight: "900",
  },
});
