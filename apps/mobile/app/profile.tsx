import { Pressable, StyleSheet, Text, View } from "react-native";
import { useState } from "react";
import { fetchRecords, uploadRecord } from "../src/api/recordsClient";
import { getApiHealth } from "../src/api/visionClient";
import { Screen } from "../src/components/Screen";
import { useRecordsStore } from "../src/store/recordsStore";
import { colors, spacing } from "../src/theme";

export default function ProfileScreen() {
  const visibleCount = useRecordsStore((state) => state.visibleRecords().length);
  const visibleRecords = useRecordsStore((state) => state.visibleRecords());
  const syncCandidateRecords = useRecordsStore((state) => state.syncCandidateRecords());
  const deviceId = useRecordsStore((state) => state.deviceId);
  const clearAllRecords = useRecordsStore((state) => state.clearAllRecords);
  const mergeRemoteRecords = useRecordsStore((state) => state.mergeRemoteRecords);
  const markRecordsSynced = useRecordsStore((state) => state.markRecordsSynced);
  const markRecordsSyncFailed = useRecordsStore((state) => state.markRecordsSyncFailed);
  const [apiStatus, setApiStatus] = useState("未检查");
  const [syncStatus, setSyncStatus] = useState("未同步");
  const [pullStatus, setPullStatus] = useState("未拉取");

  const checkApi = async () => {
    setApiStatus("检查中...");
    try {
      const result = await getApiHealth();
      setApiStatus(`${result.service}: ${result.status}`);
    } catch {
      setApiStatus("不可用或未配置");
    }
  };

  const uploadVisibleRecords = async () => {
    setSyncStatus("上传中...");
    const candidates = syncCandidateRecords;
    try {
      const syncedAt = new Date().toISOString();
      const uploadedRecords = await Promise.all(candidates.map((record) => uploadRecord({ ...record, syncStatus: "synced", lastSyncedAt: syncedAt })));
      await markRecordsSynced(uploadedRecords, syncedAt);
      setSyncStatus(`已上传 ${candidates.length} 条到开发 API`);
    } catch {
      await markRecordsSyncFailed(candidates);
      setSyncStatus("上传失败，请确认 API 地址和服务状态");
    }
  };

  const pullRemoteRecords = async () => {
    setPullStatus("拉取中...");
    try {
      const remoteRecords = await fetchRecords({ userId: "guest", deviceId });
      const result = await mergeRemoteRecords(remoteRecords);
      setPullStatus(`拉取 ${result.remoteCount} 条，新增 ${result.addedRemote} 条，更新 ${result.usedRemote} 条，保留本机 ${result.keptLocal} 条`);
    } catch {
      setPullStatus("拉取失败，请确认 API 地址和服务状态");
    }
  };

  return (
    <Screen>
      <Text style={styles.title}>我的</Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>游客模式</Text>
        <Text style={styles.body}>当前记录只保存在本机 SQLite。登录和云端同步会在后续阶段加入。</Text>
        <Text style={styles.body}>本机可见记录：{visibleCount} 条</Text>
        <Text style={styles.body}>设备 ID：{deviceId}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>健康说明</Text>
        <Text style={styles.body}>拉了吗只做个人记录和趋势观察，不提供疾病诊断、治疗建议或医疗结论。</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>照片与上传</Text>
        <Text style={styles.body}>拍照或相册记录默认先保存在本机。只有在记录页勾选上传授权并点击 Mock 识别时，才会发送到本地开发 API。</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>开发 API</Text>
        <Text style={styles.body}>Mock 识别需要先启动 API，并配置 `EXPO_PUBLIC_API_BASE_URL`。真机调试应使用电脑局域网 IP，而不是 127.0.0.1。</Text>
        <Text style={styles.body}>状态：{apiStatus}</Text>
        <Pressable onPress={() => void checkApi()} style={styles.secondaryButton}>
          <Text style={styles.secondaryText}>检查 API 状态</Text>
        </Pressable>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>本地数据</Text>
        <Text style={styles.body}>当前删除为本机软删除。账号删除、云端删除和远程原图删除会在同步阶段实现。</Text>
        <Text style={styles.body}>待同步记录：{syncCandidateRecords.length} 条</Text>
        <Text style={styles.body}>开发同步：{syncStatus}</Text>
        <Text style={styles.body}>开发拉取：{pullStatus}</Text>
        <Pressable onPress={() => void uploadVisibleRecords()} style={styles.secondaryButton}>
          <Text style={styles.secondaryText}>上传本机记录到开发 API</Text>
        </Pressable>
        <Pressable onPress={() => void pullRemoteRecords()} style={styles.secondaryButton}>
          <Text style={styles.secondaryText}>从开发 API 拉取记录</Text>
        </Pressable>
        <Pressable onPress={clearAllRecords} style={styles.deleteButton}>
          <Text style={styles.deleteText}>清空本机记录</Text>
        </Pressable>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    color: colors.text,
    fontSize: 28,
    fontWeight: "800",
  },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    gap: spacing.sm,
    padding: spacing.lg,
  },
  cardTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: "800",
  },
  body: {
    color: colors.muted,
    fontSize: 15,
    lineHeight: 22,
  },
  deleteButton: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.danger,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    padding: spacing.md,
  },
  secondaryButton: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.primary,
    borderRadius: 8,
    borderWidth: 1,
    padding: spacing.md,
  },
  secondaryText: {
    color: colors.primary,
    fontSize: 15,
    fontWeight: "800",
  },
  deleteText: {
    color: colors.danger,
    fontSize: 15,
    fontWeight: "800",
  },
});
