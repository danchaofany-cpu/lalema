import { Pressable, StyleSheet, Text, View } from "react-native";
import { useState } from "react";
import { getApiHealth } from "../src/api/visionClient";
import { Screen } from "../src/components/Screen";
import { useRecordsStore } from "../src/store/recordsStore";
import { colors, spacing } from "../src/theme";

export default function ProfileScreen() {
  const visibleCount = useRecordsStore((state) => state.visibleRecords().length);
  const deviceId = useRecordsStore((state) => state.deviceId);
  const clearAllRecords = useRecordsStore((state) => state.clearAllRecords);
  const [apiStatus, setApiStatus] = useState("未检查");
  const [reminderEnabled, setReminderEnabled] = useState(true);

  const checkApi = async () => {
    setApiStatus("检查中...");
    try {
      const result = await getApiHealth();
      setApiStatus(`${result.service}: ${result.status}`);
    } catch {
      setApiStatus("不可用或未配置");
    }
  };

  return (
    <Screen>
      <View style={styles.header}>
        <Text style={styles.title}>我的</Text>
        <Text style={styles.subtitle}>安心记录，轻松查看</Text>
      </View>

      <View style={styles.profileCard}>
        <View style={styles.cloud}>
          <Text style={styles.cloudText}>⌣</Text>
        </View>
        <View style={styles.profileCopy}>
          <Text style={styles.profileTitle}>匿名设备档案</Text>
          <Text style={styles.profileLine}>▯ 当前设备本地记录中</Text>
          <Text style={styles.profileLine}>⌁ 不登录也可以使用</Text>
          <Text style={styles.profileMeta}>本机记录 {visibleCount} 条 · {deviceId.slice(0, 12)}</Text>
        </View>
      </View>

      <View style={styles.group}>
        <Row icon="◎" color={colors.blue} title="隐私说明" body="你的记录默认保存在本地，照片可选择不保存" />
        <Row icon="AI" color={colors.primary} title="AI 识别说明" body="拍照识别仅用于辅助判断类型、颜色和状态，不替代专业意见" />
      </View>

      <View style={styles.group}>
        <Row icon="⇩" color={colors.primary} title="数据导出" body="导出本地记录，方便自己留存" />
        <Pressable onPress={clearAllRecords} style={styles.row}>
          <Text style={[styles.rowIcon, { color: colors.danger }]}>⌫</Text>
          <View style={styles.rowCopy}>
            <Text style={styles.rowTitle}>清空本地数据</Text>
            <Text style={styles.rowBody}>删除本机记录前请谨慎确认</Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </Pressable>
      </View>

      <View style={styles.group}>
        <Pressable onPress={() => setReminderEnabled((value) => !value)} style={styles.row}>
          <Text style={[styles.rowIcon, { color: colors.primary }]}>◴</Text>
          <View style={styles.rowCopy}>
            <Text style={styles.rowTitle}>异常趋势提醒设置</Text>
            <Text style={styles.rowBody}>当最近记录出现明显变化时提醒你留意</Text>
          </View>
          <View style={[styles.switchTrack, reminderEnabled && styles.switchTrackActive]}>
            <View style={[styles.switchThumb, reminderEnabled && styles.switchThumbActive]} />
          </View>
        </Pressable>
        <Pressable onPress={() => void checkApi()} style={styles.row}>
          <Text style={[styles.rowIcon, { color: colors.blue }]}>i</Text>
          <View style={styles.rowCopy}>
            <Text style={styles.rowTitle}>关于拉了吗</Text>
            <Text style={styles.rowBody}>版本信息、API 状态：{apiStatus}</Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </Pressable>
      </View>

      <View style={styles.notice}>
        <Text style={styles.noticeIcon}>♢</Text>
        <View style={styles.noticeCopy}>
          <Text style={styles.noticeTitle}>本产品不做疾病诊断，仅帮助观察身体变化</Text>
          <Text style={styles.noticeText}>如果你持续感到不适，请结合自身情况及时关注身体状态。</Text>
        </View>
      </View>

      <View style={styles.group}>
        <Row icon="…" color={colors.primary} title="反馈与建议" body="告诉我们你的想法，帮助我们做得更好" />
      </View>
    </Screen>
  );
}

function Row({ icon, color, title, body }: { icon: string; color: string; title: string; body: string }) {
  return (
    <View style={styles.row}>
      <Text style={[styles.rowIcon, { color }]}>{icon}</Text>
      <View style={styles.rowCopy}>
        <Text style={styles.rowTitle}>{title}</Text>
        <Text style={styles.rowBody}>{body}</Text>
      </View>
      <Text style={styles.chevron}>›</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: "center",
  },
  title: {
    color: colors.text,
    fontSize: 28,
    fontWeight: "900",
  },
  subtitle: {
    color: colors.muted,
    fontSize: 15,
    marginTop: spacing.xs,
  },
  profileCard: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderRadius: 18,
    flexDirection: "row",
    gap: spacing.xl,
    padding: spacing.xl,
  },
  cloud: {
    alignItems: "center",
    backgroundColor: colors.primaryMuted,
    borderRadius: 56,
    height: 112,
    justifyContent: "center",
    width: 112,
  },
  cloudText: {
    color: colors.primary,
    fontSize: 58,
    fontWeight: "900",
  },
  profileCopy: {
    flex: 1,
    gap: spacing.sm,
  },
  profileTitle: {
    color: colors.text,
    fontSize: 22,
    fontWeight: "900",
  },
  profileLine: {
    color: colors.text,
    fontSize: 16,
  },
  profileMeta: {
    color: colors.muted,
    fontSize: 13,
    marginTop: spacing.sm,
  },
  group: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    overflow: "hidden",
  },
  row: {
    alignItems: "center",
    borderBottomColor: "#EFEAE1",
    borderBottomWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    gap: spacing.lg,
    padding: spacing.lg,
  },
  rowIcon: {
    fontSize: 28,
    fontWeight: "900",
    width: 42,
  },
  rowCopy: {
    flex: 1,
    gap: spacing.xs,
  },
  rowTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "900",
  },
  rowBody: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 20,
  },
  chevron: {
    color: colors.muted,
    fontSize: 34,
  },
  switchTrack: {
    backgroundColor: "#E2E2E2",
    borderRadius: 999,
    height: 34,
    padding: 3,
    width: 60,
  },
  switchTrackActive: {
    backgroundColor: colors.primary,
  },
  switchThumb: {
    backgroundColor: colors.surface,
    borderRadius: 999,
    height: 28,
    width: 28,
  },
  switchThumbActive: {
    marginLeft: 26,
  },
  notice: {
    alignItems: "center",
    backgroundColor: colors.primaryMuted,
    borderColor: "#CBE6B9",
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: "row",
    gap: spacing.lg,
    padding: spacing.lg,
  },
  noticeIcon: {
    color: colors.primary,
    fontSize: 42,
    fontWeight: "900",
  },
  noticeCopy: {
    flex: 1,
  },
  noticeTitle: {
    color: colors.primaryDark,
    fontSize: 17,
    fontWeight: "900",
  },
  noticeText: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 21,
    marginTop: spacing.xs,
  },
});
