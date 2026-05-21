import { type Href, useRouter } from "expo-router";
import { StyleSheet, Text } from "react-native";
import { RecordSummary } from "../src/components/RecordSummary";
import { Screen } from "../src/components/Screen";
import { useRecordsStore } from "../src/store/recordsStore";
import { colors, spacing } from "../src/theme";

export default function HistoryScreen() {
  const router = useRouter();
  const records = useRecordsStore((state) => state.visibleRecords());

  return (
    <Screen>
      <Text style={styles.title}>历史记录</Text>
      {records.length === 0 ? (
        <Text style={styles.empty}>还没有历史记录。</Text>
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
  title: {
    color: colors.text,
    fontSize: 28,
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
});
