import { StyleSheet, Text, View } from "react-native";
import { Screen } from "../src/components/Screen";
import { useRecordsStore } from "../src/store/recordsStore";
import { colors, spacing } from "../src/theme";

export default function TrendsScreen() {
  const records = useRecordsStore((state) => state.records.filter((record) => record.deletedAt === null));
  const dryCount = records.filter((record) => record.tendency === "偏干").length;
  const normalCount = records.filter((record) => record.tendency === "正常").length;
  const looseCount = records.filter((record) => record.tendency === "偏稀").length;

  return (
    <Screen>
      <Text style={styles.title}>近 7 天趋势</Text>
      <Text style={styles.subtitle}>当前阶段基于本地手动记录展示基础统计。</Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>频率</Text>
        <Text style={styles.value}>{records.length} 次</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>状态倾向</Text>
        <Text style={styles.meta}>偏干 {dryCount} 次</Text>
        <Text style={styles.meta}>正常 {normalCount} 次</Text>
        <Text style={styles.meta}>偏稀 {looseCount} 次</Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    color: colors.text,
    fontSize: 28,
    fontWeight: "800",
  },
  subtitle: {
    color: colors.muted,
    fontSize: 15,
    lineHeight: 22,
  },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    gap: spacing.sm,
    padding: spacing.lg,
  },
  cardTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: "800",
  },
  value: {
    color: colors.primary,
    fontSize: 32,
    fontWeight: "800",
  },
  meta: {
    color: colors.muted,
    fontSize: 15,
  },
});
