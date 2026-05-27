import { buildRecordsCsv, buildRecordsExportPayload } from "@lalema/shared";
import { ChevronLeft, ChevronRight, Download, FileText, LockKeyhole, Sparkles, Trash2, UserRound } from "lucide-react-native";
import type { ReactNode } from "react";
import { useMemo, useRef, useState } from "react";
import { Animated, Modal, Platform, Pressable, ScrollView, Share, StyleSheet, Text, TextInput, View } from "react-native";
import { fetchAppVersion, submitFeedback } from "../src/api/appClient";
import { useRecordsStore } from "../src/store/recordsStore";
import { colors, radii, spacing } from "../src/theme";

type SubPageId = "export" | "privacy" | "ai" | "feedback" | null;

const appVersion = "0.1.0";

const pageTitles: Record<Exclude<SubPageId, null>, string> = {
  ai: "AI 识别说明",
  export: "本地数据导出",
  feedback: "反馈与支持",
  privacy: "隐私说明",
};

export default function ProfileScreen() {
  const allRecords = useRecordsStore((state) => state.records);
  const visibleRecords = useMemo(() => allRecords.filter((record) => record.deletedAt === null), [allRecords]);
  const visibleCount = visibleRecords.length;
  const deviceId = useRecordsStore((state) => state.deviceId);
  const clearAllRecords = useRecordsStore((state) => state.clearAllRecords);
  const [subPage, setSubPage] = useState<SubPageId>(null);
  const [dialogVisible, setDialogVisible] = useState(false);
  const [isCheckingUpdate, setIsCheckingUpdate] = useState(false);
  const [isSubmittingFeedback, setIsSubmittingFeedback] = useState(false);
  const [toast, setToast] = useState("");
  const slide = useRef(new Animated.Value(390)).current;
  const toastAnim = useRef(new Animated.Value(0)).current;

  const showToast = (message: string) => {
    setToast(message);
    Animated.sequence([
      Animated.spring(toastAnim, { damping: 13, stiffness: 180, toValue: 1, useNativeDriver: true }),
      Animated.delay(1600),
      Animated.timing(toastAnim, { duration: 220, toValue: 0, useNativeDriver: true }),
    ]).start();
  };

  const openSubPage = (page: Exclude<SubPageId, null>) => {
    setSubPage(page);
    slide.setValue(390);
    Animated.spring(slide, {
      damping: 13,
      mass: 0.85,
      stiffness: 170,
      toValue: 0,
      useNativeDriver: true,
    }).start();
  };

  const closeSubPage = () => {
    Animated.timing(slide, {
      duration: 260,
      toValue: 390,
      useNativeDriver: true,
    }).start(() => setSubPage(null));
  };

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
    showToast("正在生成 CSV 文件...");
    setTimeout(closeSubPage, 900);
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
    showToast("正在生成 JSON 文件...");
    setTimeout(closeSubPage, 900);
  };

  const confirmClearAllRecords = () => {
    clearAllRecords();
    setDialogVisible(false);
    showToast("数据已清空");
  };

  const checkUpdate = async () => {
    if (isCheckingUpdate) {
      return;
    }
    setIsCheckingUpdate(true);
    try {
      const result = await fetchAppVersion(appVersion);
      if (result.forceUpdate) {
        showToast(`${result.title}：请更新到 ${result.latestVersion}`);
      } else if (result.updateAvailable) {
        showToast(`${result.title}：最新版本 ${result.latestVersion}`);
      } else {
        showToast(`当前已是最新的 v${result.currentVersion} 版本`);
      }
    } catch {
      showToast("暂时无法检查更新，请稍后再试");
    } finally {
      setIsCheckingUpdate(false);
    }
  };

  const sendFeedback = async (message: string, contact?: string) => {
    if (isSubmittingFeedback) {
      return;
    }
    const trimmed = message.trim();
    if (!trimmed) {
      showToast("先写一点反馈内容吧");
      return;
    }

    setIsSubmittingFeedback(true);
    try {
      await submitFeedback({
        appVersion,
        contact,
        deviceId,
        message: trimmed,
        page: "profile",
        platform: Platform.OS,
      });
      showToast("反馈已收到，谢谢你");
      setTimeout(closeSubPage, 650);
    } catch {
      showToast("反馈提交失败，请稍后再试");
    } finally {
      setIsSubmittingFeedback(false);
    }
  };

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={styles.screen} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>我的</Text>
            <Text style={styles.subtitle}>你的记录默认保存在本地</Text>
          </View>
        </View>

        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <UserRound color={colors.surfacePure} size={31} strokeWidth={2.2} />
          </View>
          <View>
            <Text style={styles.profileName}>匿名设备档案</Text>
            <Text style={styles.profileId}>ID: {deviceId.slice(0, 12).toUpperCase()} · {visibleCount} 条记录</Text>
          </View>
        </View>

        <SectionTitle title="数据与隐私" />
        <View style={styles.settingsGroup}>
          <SettingItem icon={<Download color={colors.text} size={20} />} title="本地数据导出" onPress={() => openSubPage("export")} />
          <SettingItem icon={<LockKeyhole color={colors.text} size={20} />} title="隐私说明" onPress={() => openSubPage("privacy")} />
          <SettingItem icon={<Sparkles color={colors.text} size={20} />} title="AI 识别说明" onPress={() => openSubPage("ai")} last />
        </View>

        <SectionTitle title="其他" />
        <View style={styles.settingsGroup}>
          <SettingItem title="检查更新" rightText={isCheckingUpdate ? "检查中" : `v${appVersion}`} onPress={checkUpdate} />
          <SettingItem title="反馈与支持" onPress={() => openSubPage("feedback")} />
          <SettingItem danger icon={<Trash2 color={colors.danger} size={20} />} title="清空本地数据" onPress={() => setDialogVisible(true)} last />
        </View>
      </ScrollView>

      {subPage ? (
        <Animated.View style={[styles.subPage, { transform: [{ translateX: slide }] }]}>
          <View style={styles.subHeader}>
            <Pressable onPress={closeSubPage} style={styles.backButton}>
              <ChevronLeft color={colors.text} size={20} strokeWidth={2.3} />
              <Text style={styles.backText}>返回</Text>
            </Pressable>
            <Text style={styles.subTitle}>{pageTitles[subPage]}</Text>
            <View style={styles.headerSpacer} />
          </View>
          <ScrollView contentContainerStyle={styles.subContent} showsVerticalScrollIndicator={false}>
            {subPage === "export" ? <ExportContent onExportCsv={exportCsv} onExportJson={exportJson} /> : null}
            {subPage === "privacy" ? <PrivacyContent /> : null}
            {subPage === "ai" ? <AiContent /> : null}
            {subPage === "feedback" ? <FeedbackContent isSubmitting={isSubmittingFeedback} onSubmit={sendFeedback} /> : null}
          </ScrollView>
        </Animated.View>
      ) : null}

      <Animated.View pointerEvents="none" style={[styles.toast, { opacity: toastAnim, transform: [{ translateY: toastAnim.interpolate({ inputRange: [0, 1], outputRange: [-20, 0] }) }] }]}>
        <Text style={styles.toastText}>{toast}</Text>
      </Animated.View>

      <Modal animationType="fade" transparent visible={dialogVisible}>
        <View style={styles.dialogOverlay}>
          <View style={styles.dialogBox}>
            <Text style={styles.dialogTitle}>确认清空数据？</Text>
            <Text style={styles.dialogDesc}>所有记录将被永久删除，不可恢复。</Text>
            <View style={styles.dialogButtons}>
              <Pressable onPress={() => setDialogVisible(false)} style={styles.cancelButton}>
                <Text style={styles.cancelText}>取消</Text>
              </Pressable>
              <Pressable onPress={confirmClearAllRecords} style={styles.dangerButton}>
                <Text style={styles.dangerText}>确认清空</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function SectionTitle({ title }: { title: string }) {
  return (
    <View style={styles.sectionTitle}>
      <Text style={styles.sectionText}>{title}</Text>
    </View>
  );
}

function SettingItem({ danger = false, icon, last = false, onPress, rightText, title }: { danger?: boolean; icon?: ReactNode; last?: boolean; onPress: () => void; rightText?: string; title: string }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.settingItem, last && styles.settingItemLast, pressed && styles.settingPressed]}>
      <View style={styles.settingLeft}>
        {icon}
        <Text style={[styles.settingText, danger && styles.dangerSettingText]}>{title}</Text>
      </View>
      <View style={styles.settingRight}>
        {rightText ? <Text style={styles.settingRightText}>{rightText}</Text> : null}
        {!danger ? <ChevronRight color={colors.muted} size={17} strokeWidth={2.1} /> : null}
      </View>
    </Pressable>
  );
}

function ExportContent({ onExportCsv, onExportJson }: { onExportCsv: () => void; onExportJson: () => void }) {
  return (
    <>
      <View style={styles.exportIconBox}>
        <FileText color={colors.primary} size={40} strokeWidth={1.7} />
      </View>
      <View style={[styles.docCard, styles.centerDoc]}>
        <Text style={styles.docTitle}>你的数据你做主</Text>
        <Text style={styles.docText}>将所有本地记录导出为 JSON 或 CSV 文件，方便在电脑上查看，或在需要时作为个人记录参考。</Text>
      </View>
      <Pressable onPress={onExportJson} style={styles.primaryButton}>
        <Text style={styles.primaryButtonText}>导出 JSON</Text>
      </Pressable>
      <Pressable onPress={onExportCsv} style={styles.secondaryButton}>
        <Text style={styles.secondaryButtonText}>导出 CSV</Text>
      </Pressable>
    </>
  );
}

function PrivacyContent() {
  return (
    <View style={styles.docCard}>
      <DocBlock title="1. 数据本地保存" text="当前版本默认把记录保存在你的设备本地。记录包含时间、状态、习惯和备注，不登录也可以使用。" />
      <DocBlock title="2. 不需要注册" text="应用采用匿名设备档案机制，不需要绑定手机号或社交账号，也不会因为没有账号而影响记录。" />
      <DocBlock title="3. 随时导出或清空" text="你可以导出 CSV 文件，也可以清空本地数据。清空前建议先导出备份。" />
    </View>
  );
}

function AiContent() {
  return (
    <View style={[styles.docCard, styles.aiDoc]}>
      <DocBlock title="AI 是怎么工作的？" text="拍照辅助会尝试提取图像里的形态和颜色特征，帮助你减少手动点选步骤。" />
      <DocBlock title="图片会被保存吗？" text="当前产品强调保存前确认。照片只用于辅助识别，最终记录以你确认后的字段为准。" />
      <DocBlock title="它不是诊断" text="AI 结果只用于预填记录，不替代你的判断，也不提供疾病诊断。" />
    </View>
  );
}

function FeedbackContent({ isSubmitting, onSubmit }: { isSubmitting: boolean; onSubmit: (message: string, contact?: string) => void }) {
  const [contact, setContact] = useState("");
  const [value, setValue] = useState("");
  return (
    <>
      <View style={styles.docCard}>
        <Text style={styles.docTitle}>告诉我们哪里不好用</Text>
        <Text style={styles.docText}>反馈会提交到服务端，帮助我们优先修复记录、拍照识别、趋势和导出问题。不要发送敏感照片。</Text>
      </View>
      <TextInput
        multiline
        onChangeText={setValue}
        placeholder="想增加什么新功能？或者遇到了什么问题？在此输入告诉我们..."
        placeholderTextColor={colors.subtle}
        style={styles.feedbackInput}
        value={value}
      />
      <TextInput
        autoCapitalize="none"
        keyboardType="email-address"
        onChangeText={setContact}
        placeholder="联系方式（选填，邮箱或微信）"
        placeholderTextColor={colors.subtle}
        style={styles.contactInput}
        value={contact}
      />
      <Pressable onPress={() => onSubmit(value, contact)} style={[styles.primaryButton, isSubmitting && styles.disabledButton]}>
        <Text style={styles.primaryButtonText}>{isSubmitting ? "发送中..." : "发送反馈"}</Text>
      </Pressable>
    </>
  );
}

function DocBlock({ text, title }: { text: string; title: string }) {
  return (
    <View style={styles.docBlock}>
      <Text style={styles.docTitle}>{title}</Text>
      <Text style={styles.docText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    backgroundColor: colors.background,
    flex: 1,
  },
  screen: {
    paddingBottom: 120,
    paddingHorizontal: 20,
    paddingTop: 50,
  },
  header: {
    marginBottom: spacing.xl,
  },
  title: {
    color: colors.text,
    fontSize: 32,
    fontWeight: "700",
    lineHeight: 38,
  },
  subtitle: {
    color: colors.muted,
    fontSize: 13,
    marginTop: spacing.xs,
  },
  profileCard: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.lg,
    marginBottom: 32,
  },
  avatar: {
    alignItems: "center",
    backgroundColor: colors.primary,
    borderRadius: 28,
    height: 56,
    justifyContent: "center",
    width: 56,
  },
  profileName: {
    color: colors.text,
    fontSize: 20,
    fontWeight: "700",
  },
  profileId: {
    color: colors.muted,
    fontSize: 13,
    marginTop: spacing.xs,
  },
  sectionTitle: {
    marginBottom: spacing.md,
    paddingHorizontal: spacing.xs,
  },
  sectionText: {
    color: colors.muted,
    fontSize: 14,
  },
  settingsGroup: {
    backgroundColor: colors.surface,
    borderRadius: radii.card,
    marginBottom: spacing.lg,
    paddingHorizontal: 20,
    paddingVertical: spacing.sm,
  },
  settingItem: {
    alignItems: "center",
    borderBottomColor: colors.border,
    borderBottomWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: spacing.lg,
  },
  settingItemLast: {
    borderBottomWidth: 0,
  },
  settingPressed: {
    opacity: 0.55,
  },
  settingLeft: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.md,
  },
  settingText: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "500",
  },
  dangerSettingText: {
    color: colors.danger,
  },
  settingRight: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.sm,
  },
  settingRightText: {
    color: colors.muted,
    fontSize: 13,
  },
  subPage: {
    backgroundColor: colors.background,
    bottom: 0,
    left: 0,
    position: "absolute",
    right: 0,
    top: 0,
    zIndex: 300,
  },
  subHeader: {
    alignItems: "center",
    flexDirection: "row",
    paddingBottom: spacing.lg,
    paddingHorizontal: 20,
    paddingTop: 50,
  },
  backButton: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.xs,
    width: 74,
  },
  backText: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "600",
  },
  subTitle: {
    color: colors.text,
    flex: 1,
    fontSize: 18,
    fontWeight: "700",
    textAlign: "center",
  },
  headerSpacer: {
    width: 74,
  },
  subContent: {
    padding: 20,
    paddingBottom: 140,
  },
  docCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.card,
    padding: spacing.xl,
    shadowColor: "#000000",
    shadowOpacity: 0.02,
    shadowRadius: 20,
  },
  centerDoc: {
    alignItems: "center",
  },
  aiDoc: {
    backgroundColor: "#FDFBF7",
  },
  docBlock: {
    marginBottom: spacing.lg,
  },
  docTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "700",
    marginBottom: spacing.sm,
  },
  docText: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 23,
  },
  exportIconBox: {
    alignItems: "center",
    alignSelf: "center",
    backgroundColor: colors.primaryMuted,
    borderRadius: radii.card,
    height: 80,
    justifyContent: "center",
    marginBottom: spacing.xl,
    marginTop: 40,
    width: 80,
  },
  primaryButton: {
    alignItems: "center",
    backgroundColor: colors.text,
    borderRadius: 20,
    marginTop: spacing.xl,
    padding: spacing.lg,
  },
  primaryButtonText: {
    color: colors.surfacePure,
    fontSize: 16,
    fontWeight: "700",
  },
  secondaryButton: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 20,
    borderWidth: StyleSheet.hairlineWidth,
    marginTop: spacing.md,
    padding: spacing.lg,
  },
  secondaryButtonText: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "700",
  },
  feedbackInput: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    color: colors.text,
    fontSize: 15,
    marginTop: spacing.lg,
    minHeight: 160,
    padding: spacing.lg,
    textAlignVertical: "top",
  },
  contactInput: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    color: colors.text,
    fontSize: 15,
    marginTop: spacing.md,
    padding: spacing.lg,
  },
  disabledButton: {
    opacity: 0.55,
  },
  toast: {
    alignSelf: "center",
    backgroundColor: "rgba(51,51,51,0.9)",
    borderRadius: 20,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    position: "absolute",
    top: 100,
    zIndex: 400,
  },
  toastText: {
    color: colors.surfacePure,
    fontSize: 14,
    fontWeight: "600",
  },
  dialogOverlay: {
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.4)",
    flex: 1,
    justifyContent: "center",
  },
  dialogBox: {
    backgroundColor: colors.surface,
    borderRadius: radii.card,
    padding: spacing.xl,
    width: 280,
  },
  dialogTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "700",
    marginBottom: spacing.sm,
    textAlign: "center",
  },
  dialogDesc: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 20,
    marginBottom: spacing.xl,
    textAlign: "center",
  },
  dialogButtons: {
    flexDirection: "row",
    gap: spacing.md,
  },
  cancelButton: {
    alignItems: "center",
    backgroundColor: colors.background,
    borderRadius: 16,
    flex: 1,
    padding: 14,
  },
  cancelText: {
    color: colors.text,
    fontWeight: "700",
  },
  dangerButton: {
    alignItems: "center",
    backgroundColor: "#FF6B6B",
    borderRadius: 16,
    flex: 1,
    padding: 14,
  },
  dangerText: {
    color: colors.surfacePure,
    fontWeight: "700",
  },
});
