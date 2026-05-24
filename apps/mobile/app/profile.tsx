import { buildRecordsCsv, buildRecordsExportPayload } from "@lalema/shared";
import { Bell, BookOpen, Bot, ChevronRight, Download, LockKeyhole, MessageCircle, Settings, Sparkles, Trash2, UserRound } from "lucide-react-native";
import { router } from "expo-router";
import { useState } from "react";
import { Alert, Image, Platform, Pressable, ScrollView, Share, StyleSheet, Text, View } from "react-native";
import { Card } from "../src/components/ui";
import { useRecordsStore } from "../src/store/recordsStore";
import { colors, radii, spacing } from "../src/theme";

const profileMascot = require("../assets/mascot/profile.png");

export default function ProfileScreen() {
  const visibleRecords = useRecordsStore((state) => state.visibleRecords());
  const visibleCount = visibleRecords.length;
  const deviceId = useRecordsStore((state) => state.deviceId);
  const clearAllRecords = useRecordsStore((state) => state.clearAllRecords);
  const [reminderEnabled, setReminderEnabled] = useState(true);
  const [actionMessage, setActionMessage] = useState("");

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

  const exportJsonRecords = async () => {
    const payload = buildRecordsExportPayload(visibleRecords, deviceId);
    const fileName = `lalema-records-${new Date().toISOString().slice(0, 10)}.json`;
    const json = JSON.stringify(payload, null, 2);

    try {
      if (Platform.OS === "web" && typeof document !== "undefined") {
        downloadWebFile(json, fileName, "application/json;charset=utf-8");
      } else {
        await Share.share({
          title: "导出拉了吗记录",
          message: json,
        });
      }
      setActionMessage(`已准备导出 ${visibleRecords.length} 条本地记录 JSON`);
    } catch {
      setActionMessage("导出失败，请稍后再试");
    }
  };

  const exportCsvRecords = async () => {
    const fileName = `lalema-records-${new Date().toISOString().slice(0, 10)}.csv`;
    const csv = `\uFEFF${buildRecordsCsv(visibleRecords)}`;

    try {
      if (Platform.OS === "web" && typeof document !== "undefined") {
        downloadWebFile(csv, fileName, "text/csv;charset=utf-8");
      } else {
        await Share.share({
          title: "导出拉了吗记录 CSV",
          message: csv,
        });
      }
      setActionMessage(`已准备导出 ${visibleRecords.length} 条本地记录 CSV`);
    } catch {
      setActionMessage("导出失败，请稍后再试");
    }
  };

  const performClearAllRecords = () => {
    clearAllRecords();
    setActionMessage("本地记录已清空");
  };

  const confirmClearAllRecords = () => {
    if (visibleRecords.length === 0) {
      setActionMessage("当前没有可清空的本地记录");
      return;
    }

    if (Platform.OS === "web" && typeof window !== "undefined") {
      if (window.confirm(`确认清空本机 ${visibleRecords.length} 条记录吗？此操作无法撤销。`)) {
        performClearAllRecords();
      }
      return;
    }

    Alert.alert("清空本地数据？", `将删除本机 ${visibleRecords.length} 条记录，此操作无法撤销。`, [
      { text: "取消", style: "cancel" },
      { text: "确认清空", style: "destructive", onPress: performClearAllRecords },
    ]);
  };

  return (
    <ScrollView contentContainerStyle={styles.screen} style={styles.scroll} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>我的～</Text>
          <Text style={styles.subtitle}>安心记录，轻松查看</Text>
        </View>
        <View style={styles.roundButton}>
          <Settings color={colors.primary} size={26} strokeWidth={2.5} />
        </View>
        <View style={styles.bgBubble} />
      </View>

      <Card style={styles.profileCard}>
        <View style={styles.avatarWrap}>
          <Image source={profileMascot} style={styles.avatar} />
        </View>
        <View style={styles.profileCopy}>
          <Text style={styles.profileTitle}>匿名设备档案</Text>
          <View style={styles.onlineRow}>
            <View style={styles.onlineDot} />
            <Text style={styles.onlineText}>当前设备本地记录中</Text>
          </View>
          <Text style={styles.profileLine}>不登录也可以使用</Text>
          <Text style={styles.profileMeta}>本机记录{visibleCount}条 · {deviceId.slice(0, 12)}</Text>
        </View>
      </Card>

      <Card style={styles.group}>
        <Pressable onPress={() => router.push("/privacy")}>
          <Row Icon={LockKeyhole} title="隐私说明" body="你的记录默认保存在本地，照片可选择不保存" />
        </Pressable>
        <Pressable onPress={() => void exportJsonRecords()}>
          <Row Icon={Download} title="导出 JSON" body="完整备份本地记录，方便以后恢复或留存" />
        </Pressable>
        <Pressable onPress={() => void exportCsvRecords()}>
          <Row Icon={Download} title="导出 CSV" body="用表格查看记录，适合自己整理分析" last />
        </Pressable>
      </Card>

      {actionMessage ? <Text style={styles.actionMessage}>{actionMessage}</Text> : null}

      <Card style={styles.group}>
        <Pressable onPress={() => router.push("/ai-info")}>
          <Row Icon={Sparkles} title="AI 识别说明" body="拍照识别仅用于辅助判断类型、颜色和状态" />
        </Pressable>
        <Pressable onPress={() => router.push("/knowledge")}>
          <Row Icon={BookOpen} title="观察说明" body="Bristol 类型、颜色变化和习惯关联怎么看" />
        </Pressable>
      </Card>

      <Card style={styles.reminderCard}>
        <Pressable onPress={() => router.push("/reminder-info")} style={styles.reminderInfo}>
          <View style={styles.rowIcon}>
            <Bell color={colors.primary} size={30} strokeWidth={2.5} />
          </View>
          <View style={styles.rowCopy}>
            <Text style={styles.rowTitle}>变化提醒设置</Text>
            <Text style={styles.rowBody}>当最近记录出现明显变化时提醒你留意</Text>
          </View>
          <ChevronRight color={colors.navInactive} size={24} strokeWidth={2.4} />
        </Pressable>
        <Pressable onPress={() => setReminderEnabled((value) => !value)} style={[styles.switchTrack, reminderEnabled && styles.switchActive]}>
          <View style={[styles.switchThumb, reminderEnabled && styles.switchThumbActive]} />
        </Pressable>
      </Card>

      <Pressable onPress={() => router.push("/about")}>
        <Card style={styles.aboutCard}>
          <View style={styles.rowIcon}>
            <UserRound color={colors.primary} size={30} strokeWidth={2.5} />
          </View>
          <View style={styles.rowCopy}>
            <Text style={styles.rowTitle}>关于拉了吗</Text>
            <Text style={styles.rowBody}>轻量观察，不做诊断</Text>
          </View>
          <ChevronRight color={colors.navInactive} size={25} strokeWidth={2.4} />
        </Card>
      </Pressable>

      <Pressable onPress={() => router.push("/support")}>
        <Card style={styles.aboutCard}>
          <View style={styles.rowIcon}>
            <MessageCircle color={colors.primary} size={30} strokeWidth={2.5} />
          </View>
          <View style={styles.rowCopy}>
            <Text style={styles.rowTitle}>反馈与支持</Text>
            <Text style={styles.rowBody}>遇到问题时可以带上设备和版本信息反馈</Text>
          </View>
          <ChevronRight color={colors.navInactive} size={25} strokeWidth={2.4} />
        </Card>
      </Pressable>

      <Card style={styles.group}>
        <Pressable onPress={confirmClearAllRecords}>
          <Row Icon={Trash2} title="清空本地数据" body="删除本机记录前请谨慎确认" danger last />
        </Pressable>
      </Card>
    </ScrollView>
  );
}

function Row({ Icon, title, body, danger = false, last = false }: { Icon: typeof Bot; title: string; body: string; danger?: boolean; last?: boolean }) {
  return (
    <View style={[styles.row, last && styles.rowLast]}>
      <View style={styles.rowIcon}>
        <Icon color={danger ? colors.danger : colors.primary} size={30} strokeWidth={2.5} />
      </View>
      <View style={styles.rowCopy}>
        <Text style={styles.rowTitle}>{title}</Text>
        <Text style={styles.rowBody}>{body}</Text>
      </View>
      <ChevronRight color={colors.navInactive} size={25} strokeWidth={2.4} />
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
    paddingBottom: 120,
    paddingHorizontal: 16,
    paddingTop: 58,
  },
  header: {
    alignItems: "flex-start",
    flexDirection: "row",
    justifyContent: "space-between",
    minHeight: 154,
  },
  title: {
    color: colors.primary,
    fontSize: 34,
    fontWeight: "900",
  },
  subtitle: {
    color: colors.muted,
    fontSize: 16,
    lineHeight: 25,
    marginTop: spacing.md,
  },
  roundButton: {
    alignItems: "center",
    backgroundColor: colors.surfacePure,
    borderRadius: 25,
    height: 50,
    justifyContent: "center",
    shadowColor: colors.shadow,
    shadowOpacity: 0.18,
    shadowRadius: 16,
    width: 50,
  },
  bgBubble: {
    backgroundColor: colors.primaryMuted,
    borderRadius: 80,
    bottom: -12,
    height: 140,
    opacity: 0.9,
    position: "absolute",
    right: -16,
    width: 180,
    zIndex: -1,
  },
  profileCard: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.md,
    marginTop: -20,
  },
  avatarWrap: {
    alignItems: "center",
    backgroundColor: colors.primaryMuted,
    borderRadius: 58,
    height: 116,
    justifyContent: "center",
    overflow: "hidden",
    width: 116,
  },
  avatar: {
    height: 102,
    resizeMode: "contain",
    width: 102,
  },
  profileCopy: {
    flex: 1,
  },
  profileTitle: {
    color: colors.text,
    fontSize: 19,
    fontWeight: "900",
  },
  onlineRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  onlineDot: {
    backgroundColor: colors.primary,
    borderRadius: 7,
    height: 14,
    width: 14,
  },
  onlineText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: "900",
  },
  profileLine: {
    color: colors.muted,
    fontSize: 14,
    marginTop: spacing.md,
  },
  profileMeta: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 22,
    marginTop: spacing.lg,
  },
  actionMessage: {
    backgroundColor: colors.primaryMuted,
    borderColor: "#D7EECF",
    borderRadius: radii.md,
    borderWidth: StyleSheet.hairlineWidth,
    color: colors.primaryDark,
    fontSize: 14,
    fontWeight: "800",
    lineHeight: 21,
    marginTop: -spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  group: {
    paddingVertical: spacing.md,
  },
  row: {
    alignItems: "center",
    borderBottomColor: colors.border,
    borderBottomWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    gap: spacing.md,
    paddingVertical: spacing.md,
  },
  rowLast: {
    borderBottomWidth: 0,
  },
  rowIcon: {
    alignItems: "center",
    backgroundColor: colors.primaryMuted,
    borderRadius: 24,
    height: 48,
    justifyContent: "center",
    width: 48,
  },
  rowCopy: {
    flex: 1,
  },
  rowTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: "900",
  },
  rowBody: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 22,
    marginTop: spacing.xs,
  },
  reminderCard: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.md,
  },
  reminderInfo: {
    alignItems: "center",
    flex: 1,
    flexDirection: "row",
    gap: spacing.md,
  },
  switchTrack: {
    backgroundColor: colors.border,
    borderRadius: radii.pill,
    height: 38,
    padding: 3,
    width: 66,
  },
  switchActive: {
    backgroundColor: colors.primary,
  },
  switchThumb: {
    backgroundColor: colors.surfacePure,
    borderRadius: radii.pill,
    height: 32,
    width: 32,
  },
  switchThumbActive: {
    marginLeft: 28,
  },
  aboutCard: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.lg,
  },
});
