import { Link } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useRecordsStore } from "../src/store/recordsStore";
import { colors, radii, spacing } from "../src/theme";
import { Card, Pill, SectionTitle } from "../src/components/ui";

const formatDate = (date = new Date()) => `${date.getMonth() + 1}月${date.getDate()}日`;
const formatTime = (value: string) => new Date(value).toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" });

const lastSevenDays = () => {
  const today = new Date();
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (6 - index));
    return date;
  });
};

export default function TodayScreen() {
  const records = useRecordsStore((state) => state.visibleRecords());
  const latest = records[0] ?? null;
  const today = new Date();
  const todayRecords = records.filter((record) => new Date(record.recordedAt).toDateString() === today.toDateString());
  const hasToday = todayRecords.length > 0;

  const countForDay = (date: Date) => {
    return records.filter((record) => new Date(record.recordedAt).toDateString() === date.toDateString()).length;
  };

  return (
    <ScrollView contentContainerStyle={styles.screen} style={styles.scroll} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <View>
          <Text style={styles.brand}>拉了吗</Text>
          <Text style={styles.date}>{formatDate(today)} · 今天</Text>
        </View>
        <Pill tone="neutral">轻量观察</Pill>
      </View>

      <Card style={styles.statusCard}>
        <View style={styles.statusTop}>
          <View>
            <Text style={styles.statusLabel}>{hasToday ? "今天已记录" : "今天还没记录"}</Text>
            <Text style={styles.statusText}>{hasToday ? `今天记录 ${todayRecords.length} 次，继续顺手观察。` : "顺手记一下身体信号，不用写很多。"}</Text>
          </View>
          <View style={[styles.statusMark, hasToday && styles.statusMarkDone]}>
            <View style={styles.statusMarkInner} />
          </View>
        </View>

        <Link href="/record" asChild>
          <Pressable style={styles.primaryButton}>
            <Text style={styles.primaryButtonText}>{hasToday ? "再记一次" : "记一下"}</Text>
          </Pressable>
        </Link>
      </Card>

      <Card>
        <SectionTitle title="最近一次记录" action={latest ? "查看详情" : undefined} />
        {latest ? (
          <Link href={`/records/${latest.id}`} asChild>
            <Pressable style={styles.latestGrid}>
              <InfoCell label="时间" value={formatTime(latest.recordedAt)} />
              <InfoCell label="Bristol" value={`${latest.bristolType} 型`} />
              <InfoCell label="颜色" value={latest.color} />
              <InfoCell label="状态" value={latest.tendency} highlight />
            </Pressable>
          </Link>
        ) : (
          <Text style={styles.emptyText}>完成第一次记录后，这里会显示最近状态。</Text>
        )}
      </Card>

      <Card>
        <SectionTitle title="7 天概览" action="轻量趋势" />
        <View style={styles.weekDots}>
          {lastSevenDays().map((day) => {
            const count = countForDay(day);
            const active = count > 0;
            return (
              <View key={day.toISOString()} style={styles.dayItem}>
                <View style={[styles.dayDot, active && styles.dayDotActive, count > 1 && styles.dayDotStrong]} />
                <Text style={styles.dayLabel}>{day.getDate()}</Text>
              </View>
            );
          })}
        </View>
        <Text style={styles.helperText}>绿色表示当天有记录。记录连续几天后，更容易看出变化。</Text>
      </Card>

      <Card>
        <SectionTitle title="最近记录" action="进入趋势" />
        {records.slice(0, 3).map((record) => (
          <Link key={record.id} href={`/records/${record.id}`} asChild>
            <Pressable style={styles.recordRow}>
              <View>
                <Text style={styles.recordMain}>{formatDate(new Date(record.recordedAt))} · {formatTime(record.recordedAt)}</Text>
                <Text style={styles.recordSub}>{record.bristolType} 型 · {record.color} · {record.tendency}</Text>
              </View>
              <Text style={styles.chevron}>›</Text>
            </Pressable>
          </Link>
        ))}
        {records.length === 0 ? <Text style={styles.emptyText}>暂无记录。</Text> : null}
      </Card>
    </ScrollView>
  );
}

function InfoCell({ label, value, highlight = false }: { label: string; value: string; highlight?: boolean }) {
  return (
    <View style={styles.infoCell}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={[styles.infoValue, highlight && styles.infoValueHighlight]}>{value}</Text>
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
    padding: spacing.lg,
    paddingBottom: 112,
    paddingTop: 62,
  },
  header: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  brand: {
    color: colors.text,
    fontSize: 30,
    fontWeight: "900",
    letterSpacing: 0,
  },
  date: {
    color: colors.muted,
    fontSize: 15,
    marginTop: spacing.xs,
  },
  statusCard: {
    gap: spacing.xl,
  },
  statusTop: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  statusLabel: {
    color: colors.text,
    fontSize: 25,
    fontWeight: "900",
  },
  statusText: {
    color: colors.muted,
    fontSize: 15,
    lineHeight: 22,
    marginTop: spacing.sm,
    maxWidth: 230,
  },
  statusMark: {
    alignItems: "center",
    backgroundColor: colors.surfaceSoft,
    borderRadius: 28,
    height: 56,
    justifyContent: "center",
    width: 56,
  },
  statusMarkDone: {
    backgroundColor: colors.primaryMuted,
  },
  statusMarkInner: {
    backgroundColor: colors.primary,
    borderRadius: 9,
    height: 18,
    width: 18,
  },
  primaryButton: {
    alignItems: "center",
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    paddingVertical: 17,
  },
  primaryButtonText: {
    color: colors.surfacePure,
    fontSize: 20,
    fontWeight: "900",
  },
  latestGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.md,
    marginTop: spacing.lg,
  },
  infoCell: {
    backgroundColor: colors.surfaceSoft,
    borderRadius: radii.md,
    minWidth: "46%",
    padding: spacing.lg,
  },
  infoLabel: {
    color: colors.muted,
    fontSize: 13,
    marginBottom: spacing.xs,
  },
  infoValue: {
    color: colors.text,
    fontSize: 17,
    fontWeight: "800",
  },
  infoValueHighlight: {
    color: colors.primaryDark,
  },
  emptyText: {
    color: colors.muted,
    fontSize: 15,
    lineHeight: 22,
    marginTop: spacing.md,
  },
  weekDots: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: spacing.xl,
  },
  dayItem: {
    alignItems: "center",
    gap: spacing.sm,
  },
  dayDot: {
    backgroundColor: colors.border,
    borderRadius: 8,
    height: 12,
    width: 12,
  },
  dayDotActive: {
    backgroundColor: colors.primary,
  },
  dayDotStrong: {
    height: 16,
    width: 16,
  },
  dayLabel: {
    color: colors.muted,
    fontSize: 12,
  },
  helperText: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 21,
    marginTop: spacing.lg,
  },
  recordRow: {
    alignItems: "center",
    borderTopColor: colors.border,
    borderTopWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: spacing.md,
  },
  recordMain: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "800",
  },
  recordSub: {
    color: colors.muted,
    fontSize: 13,
    marginTop: spacing.xs,
  },
  chevron: {
    color: colors.subtle,
    fontSize: 28,
  },
});
