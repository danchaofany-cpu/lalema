import { buildRecordsCsv, buildRecordsExportPayload } from "@lalema/shared";
import { Download, FileText } from "lucide-react-native";
import { useMemo, useState } from "react";
import { Platform, Pressable, Share, StyleSheet, Text, View } from "react-native";
import { SecondaryCard, SecondaryLeadCard, SecondaryPage } from "../src/components/SecondaryPage";
import { useRecordsStore } from "../src/store/recordsStore";
import { colors, radii, spacing } from "../src/theme";

const backHref = "/profile" as const;

export default function ExportScreen() {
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
    <SecondaryPage backHref={backHref} title="本地数据导出" subtitle="把记录带走，自己保管">
      <SecondaryLeadCard Icon={Download} title="你的数据你做主" body={`当前会导出 ${visibleRecords.length} 条本地记录，不包含照片原图。`} />
      <SecondaryCard centered>
        <View style={styles.exportIconBox}>
          <FileText color={colors.primary} size={30} strokeWidth={1.9} />
        </View>
        <Text style={styles.itemTitle}>选择导出格式</Text>
        <Text style={styles.itemBody}>JSON 适合备份，CSV 适合表格查看。导出不包含照片原图。</Text>
      </SecondaryCard>

      <Pressable onPress={exportJson} style={styles.primaryButton}>
        <Text style={styles.primaryButtonText}>导出 JSON</Text>
      </Pressable>
      <Pressable onPress={exportCsv} style={styles.secondaryButton}>
        <Text style={styles.secondaryButtonText}>导出 CSV</Text>
      </Pressable>
      {status ? <Text style={styles.statusText}>{status}</Text> : null}
    </SecondaryPage>
  );
}

const styles = StyleSheet.create({
  exportIconBox: {
    alignItems: "center",
    backgroundColor: colors.primaryMuted,
    borderRadius: 24,
    height: 48,
    justifyContent: "center",
    marginBottom: spacing.xs,
    width: 48,
  },
  itemTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "800",
    textAlign: "center",
  },
  itemBody: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 20,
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
