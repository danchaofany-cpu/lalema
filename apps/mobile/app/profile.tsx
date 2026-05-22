import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { getApiHealth } from "../src/api/visionClient";
import { Card, PageHeader, Pill, SectionTitle } from "../src/components/ui";
import { useRecordsStore } from "../src/store/recordsStore";
import { colors, radii, spacing } from "../src/theme";

export default function ProfileScreen() {
  const visibleCount = useRecordsStore((state) => state.visibleRecords().length);
  const deviceId = useRecordsStore((state) => state.deviceId);
  const clearAllRecords = useRecordsStore((state) => state.clearAllRecords);
  const [apiStatus, setApiStatus] = useState("未检查");
  const [reminderEnabled, setReminderEnabled] = useState(true);

  const checkApi = async () => {
    setApiStatus("检查中");
    try {
      const result = await getApiHealth();
      setApiStatus(`${result.service} · ${result.status}`);
    } catch {
      setApiStatus("暂不可用");
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.screen} style={styles.scroll} showsVerticalScrollIndicator={false}>
      <View style={styles.headerRow}>
        <PageHeader title="我的" subtitle="安心记录，轻松查看" />
        <Pill tone="green">{visibleCount} 条</Pill>
      </View>

      <Card style={styles.profileCard}>
        <View style={styles.profileMark}>
          <View style={styles.profileMarkFace} />
        </View>
        <View style={styles.profileCopy}>
          <Text style={styles.profileTitle}>匿名设备档案</Text>
          <Text style={styles.profileLine}>本地保存，无需登录</Text>
          <Text style={styles.profileMeta}>设备编号 {deviceId.slice(0, 12)} · 已记录 {visibleCount} 条</Text>
        </View>
      </Card>

      <Card>
        <SectionTitle title="数据与隐私" />
        <View style={styles.rowGroup}>
          <Row tone="blue" title="隐私说明" body="记录默认保存在本机，照片可选择不保存。" />
          <Row tone="green" title="数据导出" body="导出本地记录，方便自己留存。" />
        </View>
      </Card>

      <Card>
        <SectionTitle title="辅助功能" />
        <View style={styles.rowGroup}>
          <Row tone="green" title="AI 识别说明" body="拍照辅助填写类型、颜色和状态，结果可以手动修改。" />
          <Pressable onPress={() => setReminderEnabled((value) => !value)} style={styles.row}>
            <View style={[styles.rowIcon, styles.greenIcon]}>
              <View style={styles.smallBell} />
            </View>
            <View style={styles.rowCopy}>
              <Text style={styles.rowTitle}>变化提醒</Text>
              <Text style={styles.rowBody}>当最近记录明显变化时，提醒你回看一下。</Text>
            </View>
            <View style={[styles.switchTrack, reminderEnabled && styles.switchTrackActive]}>
              <View style={[styles.switchThumb, reminderEnabled && styles.switchThumbActive]} />
            </View>
          </Pressable>
        </View>
      </Card>

      <Card>
        <SectionTitle title="观察说明" action="轻量观察，不做诊断" />
        <View style={styles.noteList}>
          <Note title="Bristol 类型怎么看" body="1-7 型只是帮助描述形态，连续记录比单次结果更有参考价值。" />
          <Note title="颜色变化怎么看" body="颜色会受饮食、饮水和作息影响，先看最近几天是否持续变化。" />
          <Note title="什么时候需要留意" body="如果身体持续不舒服，或记录变化伴随明显不适，建议及时关注自身情况。" />
        </View>
      </Card>

      <Card>
        <SectionTitle title="关于拉了吗" />
        <Pressable onPress={() => void checkApi()} style={styles.aboutRow}>
          <Text style={styles.aboutTitle}>服务状态</Text>
          <Text style={styles.aboutValue}>{apiStatus}</Text>
        </Pressable>
        <Text style={styles.aboutText}>顺手记一下身体信号，帮助你用低压力的方式观察近期变化。</Text>
      </Card>

      <Card style={styles.dangerCard}>
        <SectionTitle title="本地数据" />
        <Text style={styles.dangerText}>清空后，本机记录将无法在 App 内恢复。确认前可以先导出。</Text>
        <Pressable onPress={clearAllRecords} style={styles.dangerButton}>
          <Text style={styles.dangerButtonText}>清空本地数据</Text>
        </Pressable>
      </Card>
    </ScrollView>
  );
}

function Row({ tone, title, body }: { tone: "green" | "blue"; title: string; body: string }) {
  return (
    <View style={styles.row}>
      <View style={[styles.rowIcon, tone === "green" ? styles.greenIcon : styles.blueIcon]}>
        <View style={tone === "green" ? styles.greenLineIcon : styles.blueLineIcon} />
      </View>
      <View style={styles.rowCopy}>
        <Text style={styles.rowTitle}>{title}</Text>
        <Text style={styles.rowBody}>{body}</Text>
      </View>
      <Text style={styles.chevron}>›</Text>
    </View>
  );
}

function Note({ title, body }: { title: string; body: string }) {
  return (
    <View style={styles.note}>
      <Text style={styles.noteTitle}>{title}</Text>
      <Text style={styles.noteBody}>{body}</Text>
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
    padding: spacing.lg,
    paddingBottom: 112,
    paddingTop: 62,
  },
  headerRow: {
    alignItems: "flex-start",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  profileCard: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.lg,
  },
  profileMark: {
    alignItems: "center",
    backgroundColor: colors.primaryMuted,
    borderRadius: 42,
    height: 84,
    justifyContent: "center",
    width: 84,
  },
  profileMarkFace: {
    borderColor: colors.primary,
    borderRadius: 18,
    borderTopWidth: 2,
    height: 30,
    width: 38,
  },
  profileCopy: {
    flex: 1,
  },
  profileTitle: {
    color: colors.text,
    fontSize: 21,
    fontWeight: "900",
  },
  profileLine: {
    color: colors.text,
    fontSize: 15,
    marginTop: spacing.sm,
  },
  profileMeta: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 20,
    marginTop: spacing.xs,
  },
  rowGroup: {
    marginTop: spacing.lg,
  },
  row: {
    alignItems: "center",
    borderTopColor: colors.border,
    borderTopWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    gap: spacing.md,
    paddingVertical: spacing.md,
  },
  rowIcon: {
    alignItems: "center",
    borderRadius: 18,
    height: 36,
    justifyContent: "center",
    width: 36,
  },
  greenIcon: {
    backgroundColor: colors.primaryMuted,
  },
  blueIcon: {
    backgroundColor: colors.blueMuted,
  },
  greenLineIcon: {
    borderColor: colors.primary,
    borderRadius: 7,
    borderWidth: 2,
    height: 14,
    width: 14,
  },
  blueLineIcon: {
    borderColor: colors.blue,
    borderRadius: 8,
    borderWidth: 2,
    height: 16,
    width: 16,
  },
  smallBell: {
    borderBottomColor: colors.primary,
    borderBottomWidth: 2,
    borderColor: colors.primary,
    borderRadius: 8,
    borderWidth: 2,
    height: 16,
    width: 14,
  },
  rowCopy: {
    flex: 1,
    gap: spacing.xs,
  },
  rowTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "800",
  },
  rowBody: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 20,
  },
  chevron: {
    color: colors.subtle,
    fontSize: 26,
  },
  switchTrack: {
    backgroundColor: colors.border,
    borderRadius: radii.pill,
    height: 30,
    padding: 3,
    width: 52,
  },
  switchTrackActive: {
    backgroundColor: colors.primary,
  },
  switchThumb: {
    backgroundColor: colors.surfacePure,
    borderRadius: radii.pill,
    height: 24,
    width: 24,
  },
  switchThumbActive: {
    marginLeft: 22,
  },
  noteList: {
    gap: spacing.md,
    marginTop: spacing.lg,
  },
  note: {
    backgroundColor: colors.surfaceSoft,
    borderRadius: radii.md,
    padding: spacing.md,
  },
  noteTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "800",
  },
  noteBody: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 21,
    marginTop: spacing.xs,
  },
  aboutRow: {
    alignItems: "center",
    borderTopColor: colors.border,
    borderTopWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: spacing.lg,
    paddingTop: spacing.md,
  },
  aboutTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "800",
  },
  aboutValue: {
    color: colors.muted,
    fontSize: 14,
  },
  aboutText: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 21,
    marginTop: spacing.md,
  },
  dangerCard: {
    gap: spacing.md,
  },
  dangerText: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 21,
  },
  dangerButton: {
    alignSelf: "flex-start",
    borderColor: colors.danger,
    borderRadius: radii.md,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  dangerButtonText: {
    color: colors.danger,
    fontSize: 14,
    fontWeight: "800",
  },
});
