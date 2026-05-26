import { type Href, useRouter } from "expo-router";
import { ChevronLeft, Clock3 } from "lucide-react-native";
import { useMemo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { RecordSummary } from "../src/components/RecordSummary";
import { Screen } from "../src/components/Screen";
import { useRecordsStore } from "../src/store/recordsStore";
import { colors, radii, spacing } from "../src/theme";

export default function HistoryScreen() {
  const router = useRouter();
  const allRecords = useRecordsStore((state) => state.records);
  const records = useMemo(() => allRecords.filter((record) => record.deletedAt === null), [allRecords]);
  const goBack = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace("/");
  };

  return (
    <Screen>
      <View style={styles.headerRow}>
        <Pressable accessibilityLabel="返回上一页" accessibilityRole="button" hitSlop={10} onPress={goBack} style={styles.backButton}>
          <ChevronLeft color={colors.text} size={21} strokeWidth={2.4} />
          <Text style={styles.backText}>返回</Text>
        </Pressable>
        <View style={styles.headerCopy}>
          <Text style={styles.title}>最近记录</Text>
          <Text style={styles.subtitle}>回看每一次顺手记录</Text>
        </View>
      </View>
      {records.length === 0 ? (
        <View style={styles.empty}>
          <View style={styles.emptyIcon}>
            <Clock3 color={colors.primary} size={28} strokeWidth={2.5} />
          </View>
          <Text style={styles.emptyTitle}>还没有记录</Text>
          <Text style={styles.emptyText}>完成第一次记录后，会在这里按时间展示。</Text>
        </View>
      ) : (
        records.map((record) => (
          <RecordSummary
            key={record.id}
            record={record}
            onPress={() => router.push({ pathname: "/records/[id]", params: { id: record.id } } as unknown as Href)}
          />
        ))
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.md,
  },
  backButton: {
    alignItems: "center",
    backgroundColor: colors.surfacePure,
    borderRadius: 18,
    flexDirection: "row",
    gap: 2,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
  },
  backText: {
    color: colors.text,
    fontSize: 13,
    fontWeight: "700",
  },
  headerCopy: {
    flex: 1,
  },
  title: {
    color: colors.text,
    fontSize: 24,
    fontWeight: "800",
    letterSpacing: 0,
  },
  subtitle: {
    color: colors.muted,
    fontSize: 15,
    lineHeight: 22,
  },
  empty: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.card,
    borderWidth: StyleSheet.hairlineWidth,
    gap: spacing.sm,
    padding: spacing.xl,
  },
  emptyIcon: {
    alignItems: "center",
    backgroundColor: colors.primaryMuted,
    borderRadius: 28,
    height: 56,
    justifyContent: "center",
    width: 56,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "900",
  },
  emptyText: {
    color: colors.muted,
    fontSize: 15,
    lineHeight: 22,
    textAlign: "center",
  },
});
