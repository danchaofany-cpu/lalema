import type { BowelRecord } from "@lalema/shared";
import { StyleSheet, Text, View } from "react-native";
import { colors, spacing } from "../theme";

type RecordSummaryProps = {
  record: BowelRecord;
};

export const RecordSummary = ({ record }: RecordSummaryProps) => {
  const date = new Date(record.recordedAt);

  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <Text style={styles.title}>Bristol {record.bristolType} 型</Text>
        <Text style={styles.time}>
          {date.toLocaleDateString("zh-CN")} {date.toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" })}
        </Text>
      </View>
      <Text style={styles.meta}>
        {record.color} · {record.shape} · {record.tendency}
      </Text>
      {record.notes ? <Text style={styles.notes}>{record.notes}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    gap: spacing.sm,
    padding: spacing.lg,
  },
  row: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  title: {
    color: colors.text,
    fontSize: 17,
    fontWeight: "700",
  },
  time: {
    color: colors.muted,
    fontSize: 12,
  },
  meta: {
    color: colors.text,
    fontSize: 14,
  },
  notes: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 20,
  },
});
