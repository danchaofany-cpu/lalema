import type { BowelRecord } from "@lalema/shared";
import { ChevronRight, Clock3 } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, radii, spacing } from "../theme";

type RecordSummaryProps = {
  record: BowelRecord;
  onPress?: () => void;
};

const formatAiMeta = (record: BowelRecord) => {
  if (record.confidence <= 0) {
    return "AI 辅助未完成 · 已手动确认";
  }
  return `AI 初步判断 · 置信度 ${Math.round(record.confidence * 100)}%`;
};

export const RecordSummary = ({ record, onPress }: RecordSummaryProps) => {
  const date = new Date(record.recordedAt);
  const Container = onPress ? Pressable : View;

  return (
    <Container onPress={onPress} style={styles.card}>
      <View style={styles.row}>
        <View style={styles.iconWrap}>
          <Clock3 color={colors.primary} size={22} strokeWidth={2.6} />
        </View>
        <View style={styles.copy}>
          <Text style={styles.time}>
            {date.toLocaleDateString("zh-CN")} {date.toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" })}
          </Text>
          <Text style={styles.title}>Bristol {record.bristolType} 型</Text>
        </View>
        {onPress ? <ChevronRight color={colors.navInactive} size={22} strokeWidth={2.4} /> : null}
      </View>
      <View style={styles.pills}>
        <Text style={styles.pill}>{record.color}</Text>
        <Text style={styles.pill}>{record.shape}</Text>
        <Text style={[styles.pill, styles.greenPill]}>{record.tendency}</Text>
      </View>
      {record.notes ? <Text style={styles.notes}>{record.notes}</Text> : null}
      {record.aiExplanation ? <Text style={styles.aiText}>{formatAiMeta(record)}</Text> : null}
    </Container>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.card,
    borderWidth: StyleSheet.hairlineWidth,
    gap: spacing.md,
    padding: spacing.lg,
  },
  row: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.md,
  },
  iconWrap: {
    alignItems: "center",
    backgroundColor: colors.primaryMuted,
    borderRadius: 22,
    height: 44,
    justifyContent: "center",
    width: 44,
  },
  copy: {
    flex: 1,
  },
  title: {
    color: colors.text,
    fontSize: 17,
    fontWeight: "900",
    marginTop: spacing.xs,
  },
  time: {
    color: colors.muted,
    fontSize: 13,
  },
  pills: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  pill: {
    backgroundColor: colors.surfaceSoft,
    borderRadius: radii.pill,
    color: colors.muted,
    fontSize: 13,
    fontWeight: "800",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  greenPill: {
    backgroundColor: colors.primaryMuted,
    color: colors.primaryDark,
  },
  notes: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 20,
  },
  aiText: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: "700",
  },
});
