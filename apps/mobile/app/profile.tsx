import { StyleSheet, Text, View } from "react-native";
import { Screen } from "../src/components/Screen";
import { colors, spacing } from "../src/theme";

export default function ProfileScreen() {
  return (
    <Screen>
      <Text style={styles.title}>我的</Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>游客模式</Text>
        <Text style={styles.body}>当前记录只保存在本机。登录和云端同步会在后续阶段加入。</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>健康说明</Text>
        <Text style={styles.body}>拉了吗只做个人记录和趋势观察，不提供疾病诊断、治疗建议或医疗结论。</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>隐私设置</Text>
        <Text style={styles.body}>拍照上传、识别后删除原图和数据删除请求会在 AI 识别阶段加入。</Text>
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
});
