import { ScrollView, StyleSheet, Text, View } from "react-native";
import { colors, spacing } from "../src/theme";

const items = [
  {
    title: "Bristol 分型怎么看",
    body: "3-5 型通常更接近日常理想状态，1-2 型偏干，6-7 型偏稀。这里只用于自我观察。",
    icon: "▦",
  },
  {
    title: "颜色变化要怎么记录",
    body: "黄褐色、棕色通常更常见；如果连续出现明显异常颜色，建议结合身体感受留意。",
    icon: "◒",
  },
  {
    title: "哪些习惯可能相关",
    body: "饮水、蔬果、辛辣、熬夜、压力和运动都可能影响排便状态，连续记录更容易看出规律。",
    icon: "⌁",
  },
  {
    title: "AI 识别只是辅助",
    body: "拍照识别帮助快速填写类型、颜色和状态，不替代专业意见，也不会直接做疾病诊断。",
    icon: "AI",
  },
];

export default function KnowledgeScreen() {
  return (
    <ScrollView contentContainerStyle={styles.screen} style={styles.scroll}>
      <View style={styles.header}>
        <Text style={styles.title}>知识</Text>
        <Text style={styles.subtitle}>用简单语言理解身体信号</Text>
      </View>

      <View style={styles.hero}>
        <Text style={styles.heroIcon}>▥</Text>
        <View style={styles.heroCopy}>
          <Text style={styles.heroTitle}>轻量观察，不做诊断</Text>
          <Text style={styles.heroText}>拉了吗帮助你把零散感受变成可回看的记录，发现规律比一次判断更重要。</Text>
        </View>
      </View>

      {items.map((item) => (
        <View key={item.title} style={styles.card}>
          <Text style={styles.icon}>{item.icon}</Text>
          <View style={styles.cardCopy}>
            <Text style={styles.cardTitle}>{item.title}</Text>
            <Text style={styles.body}>{item.body}</Text>
          </View>
        </View>
      ))}

      <View style={styles.notice}>
        <Text style={styles.noticeTitle}>本产品不做疾病诊断</Text>
        <Text style={styles.noticeText}>如果你持续感到不适，请结合自身情况及时关注身体状态。</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.background,
    gap: spacing.lg,
    padding: spacing.lg,
    paddingBottom: 104,
    paddingTop: 70,
  },
  scroll: {
    backgroundColor: colors.background,
    flex: 1,
  },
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
  hero: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderRadius: 18,
    flexDirection: "row",
    gap: spacing.lg,
    padding: spacing.xl,
  },
  heroIcon: {
    color: colors.primary,
    fontSize: 54,
    fontWeight: "900",
  },
  heroCopy: {
    flex: 1,
  },
  heroTitle: {
    color: colors.text,
    fontSize: 20,
    fontWeight: "900",
  },
  heroText: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 21,
    marginTop: spacing.sm,
  },
  card: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderRadius: 16,
    flexDirection: "row",
    gap: spacing.lg,
    padding: spacing.lg,
  },
  icon: {
    color: colors.primary,
    fontSize: 28,
    fontWeight: "900",
    width: 38,
  },
  cardCopy: {
    flex: 1,
  },
  cardTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: "900",
  },
  body: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 21,
    marginTop: spacing.xs,
  },
  notice: {
    backgroundColor: colors.primaryMuted,
    borderColor: "#CBE6B9",
    borderRadius: 16,
    borderWidth: 1,
    padding: spacing.lg,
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
