import { Link } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { RecordSummary } from "../src/components/RecordSummary";
import { Screen } from "../src/components/Screen";
import { useRecordsStore } from "../src/store/recordsStore";
import { colors, spacing } from "../src/theme";

export default function HomeScreen() {
  const records = useRecordsStore((state) => state.records.filter((record) => record.deletedAt === null));
  const latest = records[0] ?? null;

  return (
    <Screen>
      <View style={styles.hero}>
        <Text style={styles.kicker}>拉了吗</Text>
        <Text style={styles.title}>{records.length > 0 ? "今天继续保持观察" : "先记录一次身体信号"}</Text>
        <Text style={styles.body}>记录颜色、形状和 Bristol 类型，App 会用观察语言帮你看近 7 天变化。</Text>
        <Link href="/record" style={styles.cta}>
          记录一次
        </Link>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>最近一次</Text>
        {latest ? <RecordSummary record={latest} /> : <Text style={styles.empty}>还没有记录。完成第一次记录后，这里会显示最近状态。</Text>}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>近 7 天摘要</Text>
        <View style={styles.metricRow}>
          <View style={styles.metric}>
            <Text style={styles.metricValue}>{records.length}</Text>
            <Text style={styles.metricLabel}>记录次数</Text>
          </View>
          <View style={styles.metric}>
            <Text style={styles.metricValue}>{latest?.tendency ?? "无"}</Text>
            <Text style={styles.metricLabel}>最近倾向</Text>
          </View>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    backgroundColor: colors.primaryMuted,
    borderRadius: 8,
    gap: spacing.md,
    padding: spacing.xl,
  },
  kicker: {
    color: colors.primary,
    fontSize: 15,
    fontWeight: "700",
  },
  title: {
    color: colors.text,
    fontSize: 28,
    fontWeight: "800",
    lineHeight: 34,
  },
  body: {
    color: colors.muted,
    fontSize: 15,
    lineHeight: 22,
  },
  cta: {
    alignSelf: "flex-start",
    backgroundColor: colors.primary,
    borderRadius: 8,
    color: colors.surface,
    fontSize: 16,
    fontWeight: "700",
    marginTop: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  section: {
    gap: spacing.md,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "800",
  },
  empty: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    color: colors.muted,
    fontSize: 15,
    lineHeight: 22,
    padding: spacing.lg,
  },
  metricRow: {
    flexDirection: "row",
    gap: spacing.md,
  },
  metric: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    flex: 1,
    padding: spacing.lg,
  },
  metricValue: {
    color: colors.text,
    fontSize: 24,
    fontWeight: "800",
  },
  metricLabel: {
    color: colors.muted,
    fontSize: 13,
    marginTop: spacing.xs,
  },
});
