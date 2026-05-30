import { buildRecordsCsv, buildRecordsExportPayload } from "@lalema/shared";
import { type Href } from "expo-router";
import { ChevronLeft, Download, FileText } from "lucide-react-native";
import { useMemo, useState } from "react";
import { Platform, Pressable, ScrollView, Share, StyleSheet, Text, View } from "react-native";
import { Card } from "../src/components/ui";
import { returnToMainHref, useAndroidBackHref } from "../src/hooks/useAndroidBackHref";
import { useRecordsStore } from "../src/store/recordsStore";
import { colors, radii, spacing } from "../src/theme";

const backHref = "/profile" as Href;

export default function ExportScreen() {
  useAndroidBackHref(backHref);

  const records = useRecordsStore((state) => state.records);
  const deviceId = useRecordsStore((state) => state.deviceId);
  const visibleRecords = useMemo(() => records.filter((record) => record.deletedAt === null), [records]);
  const [status, setStatus] = useState("");

  const downloadWebFile = (content: string, fileName: string, type: string) => {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const exportCsv = async () => {
    const fileName = `lalema-records-${new Date().toISOString().slice(0, 10)}.csv`;
    const csv = `\uFEFF${buildRecordsCsv(visibleRecords)}`;
    if (Platform.OS === "web" && typeof document !== "undefined") {
      downloadWebFile(csv, fileName, "text/csv;charset=utf-8");
    } else {
      await Share.share({ message: csv, title: "导出拉了吗记录 CSV" });
    }
    setStatus("CSV 已准备好");
  };

  const exportJson = async () => {
    const fileName = `lalema-records-${new Date().toISOString().slice(0, 10)}.json`;
    const payload = buildRecordsExportPayload(visibleRecords, deviceId);
    const json = JSON.stringify(payload, null, 2);
    if (Platform.OS === "web" && typeof document !== "undefined") {
      downloadWebFile(json, fileName, "application/json;charset=utf-8");
    } else {
      await Share.share({ message: json, title: "导出拉了吗记录 JSON" });
    }
    setStatus("JSON 已准备好");
  };

  return (
    <ScrollView contentContainerStyle={styles.screen} style={styles.scroll} showsVerticalScrollIndicator={false}>
      <View style={styles.headerRow}>
        <Pressable accessibilityLabel="返回我的" accessibilityRole="button" hitSlop={10} onPress={() => returnToMainHref(backHref)} style={styles.backButton}>
          <ChevronLeft color={colors.text} size={25} strokeWidth={2.5} />
        </Pressable>
        <View style={styles.headerCopy}>
          <Text style={styles.title}>本地数据导出</Text>
          <Text style={styles.subtitle}>把记录带走，自己保管</Text>
        </View>
      </View>

      <Card style={styles.leadCard}>
        <View style={styles.leadIcon}>
          <Download color={colors.primary} size={34} strokeWidth={2.4} />
        </View>
        <View style={styles.leadCopy}>
          <Text style={styles.leadTitle}>你的数据你做主</Text>
          <Text style={styles.leadBody}>当前会导出 {visibleRecords.length} 条本地记录，不包含照片原图。</Text>
        </View>
      </Card>

      <Card style={styles.itemCard}>
        <View style={styles.exportIconBox}>
          <FileText color={colors.primary} size={40} strokeWidth={1.7} />
        </View>
        <Text style={styles.itemTitle}>选择导出格式</Text>
        <Text style={styles.itemBody}>JSON 适合完整备份，CSV 适合用表格查看。导出内容包含时间、类型、颜色、状态、习惯标签和备注。</Text>
      </Card>

      <Pressable onPress={exportJson} style={styles.primaryButton}>
        <Text style={styles.primaryButtonText}>导出 JSON</Text>
      </Pressable>
      <Pressable onPress={exportCsv} style={styles.secondaryButton}>
        <Text style={styles.secondaryButtonText}>导出 CSV</Text>
      </Pressable>
      {status ? <Text style={styles.statusText}>{status}</Text> : null}
    </ScrollView>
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
    paddingHorizontal: 16,
    paddingTop: 58,
  },
  headerRow: {
    alignItems: "center",
    flexDirection: "row",
    minHeight: 72,
  },
  backButton: {
    alignItems: "center",
    backgroundColor: colors.surfacePure,
    borderRadius: 22,
    height: 44,
    justifyContent: "center",
    width: 44,
  },
  headerCopy: {
    flex: 1,
    marginLeft: spacing.md,
  },
  title: {
    color: colors.primary,
    fontSize: 33,
    fontWeight: "900",
    letterSpacing: 0,
  },
  subtitle: {
    color: colors.muted,
    fontSize: 15,
    lineHeight: 22,
    marginTop: spacing.xs,
  },
  leadCard: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.lg,
  },
  leadIcon: {
    alignItems: "center",
    backgroundColor: colors.primaryMuted,
    borderRadius: 28,
    height: 56,
    justifyContent: "center",
    width: 56,
  },
  leadCopy: {
    flex: 1,
  },
  leadTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "900",
  },
  leadBody: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 22,
    marginTop: spacing.xs,
  },
  itemCard: {
    alignItems: "center",
    gap: spacing.sm,
  },
  exportIconBox: {
    alignItems: "center",
    backgroundColor: colors.primaryMuted,
    borderRadius: 32,
    height: 64,
    justifyContent: "center",
    marginBottom: spacing.xs,
    width: 64,
  },
  itemTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "900",
    textAlign: "center",
  },
  itemBody: {
    color: colors.muted,
    fontSize: 15,
    lineHeight: 24,
    textAlign: "center",
  },
  primaryButton: {
    alignItems: "center",
    backgroundColor: colors.text,
    borderRadius: radii.pill,
    paddingVertical: 15,
  },
  primaryButtonText: {
    color: colors.surfacePure,
    fontSize: 15,
    fontWeight: "900",
  },
  secondaryButton: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.pill,
    borderWidth: StyleSheet.hairlineWidth,
    paddingVertical: 15,
  },
  secondaryButtonText: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "900",
  },
  statusText: {
    color: colors.muted,
    fontSize: 13,
    textAlign: "center",
  },
});
