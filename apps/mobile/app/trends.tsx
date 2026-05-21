import { buildSevenDayTrends } from "@lalema/shared";
import { StyleSheet, Text, View } from "react-native";
import { Screen } from "../src/components/Screen";
import { useRecordsStore } from "../src/store/recordsStore";
import { colors, spacing } from "../src/theme";

export default function TrendsScreen() {
  const records = useRecordsStore((state) => state.visibleRecords());
  const trends = buildSevenDayTrends(records);
  const bristolItems = Object.entries(trends.bristolDistribution).filter(([, count]) => count > 0);

  return (
    <Screen>
      <Text style={styles.title}>近 7 天趋势</Text>
      <Text style={styles.subtitle}>{trends.summary}</Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>频率</Text>
        <Text style={styles.value}>{trends.total} 次</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>状态倾向</Text>
        <Text style={styles.meta}>偏干 {trends.tendencyDistribution["偏干"]} 次</Text>
        <Text style={styles.meta}>正常 {trends.tendencyDistribution["正常"]} 次</Text>
        <Text style={styles.meta}>偏稀 {trends.tendencyDistribution["偏稀"]} 次</Text>
        <Text style={styles.meta}>需留意 {trends.tendencyDistribution["需留意"]} 次</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Bristol 分布</Text>
        {bristolItems.length === 0 ? (
          <Text style={styles.meta}>暂无记录</Text>
        ) : (
          bristolItems.map(([type, count]) => (
            <Text key={type} style={styles.meta}>
              {type} 型 {count} 次
            </Text>
          ))
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>记录时段</Text>
        <Text style={styles.meta}>早晨 {trends.timeOfDayDistribution.morning} 次</Text>
        <Text style={styles.meta}>下午 {trends.timeOfDayDistribution.afternoon} 次</Text>
        <Text style={styles.meta}>晚上 {trends.timeOfDayDistribution.evening} 次</Text>
        <Text style={styles.meta}>夜间 {trends.timeOfDayDistribution.night} 次</Text>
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
