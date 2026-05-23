import { Bot, ChevronRight, Circle, ClipboardCheck, Salad, ShieldCheck, Sparkles, TextSearch } from "lucide-react-native";
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Card } from "../src/components/ui";
import { colors, radii, spacing } from "../src/theme";

const knowledgeMascot = require("../assets/mascot/knowledge.png");

const items = [
  {
    title: "Bristol 分型怎么看",
    body: "了解 3-5 型、1-2 型、6-7 型分别代表什么。",
    Icon: TextSearch,
    tone: "green" as const,
  },
  {
    title: "颜色变化要怎么记录",
    body: "认识黄褐色、棕色，并留意明显变化。",
    Icon: Circle,
    tone: "yellow" as const,
  },
  {
    title: "哪些习惯可能相关",
    body: "饮水、蔬果、辛辣、熬夜、压力、运动等。",
    Icon: Salad,
    tone: "green" as const,
  },
  {
    title: "AI 识别只是辅助",
    body: "辅助识别类型、颜色、状态，不替代判断。",
    Icon: Bot,
    tone: "green" as const,
  },
];

export default function KnowledgeScreen() {
  return (
    <ScrollView contentContainerStyle={styles.screen} style={styles.scroll} showsVerticalScrollIndicator={false}>
      <View style={styles.hero}>
        <View>
          <Text style={styles.title}>知识</Text>
          <Text style={styles.subtitle}>用简单语言理解身体信号</Text>
        </View>
        <View style={styles.sparkle}>
          <Sparkles color={colors.warning} size={22} strokeWidth={2.6} />
        </View>
        <View style={styles.mascotFrame}>
          <Image source={knowledgeMascot} style={styles.mascot} />
        </View>
        <View style={styles.bgShape} />
      </View>

      <Card style={styles.leadCard}>
        <View style={styles.leadIcon}>
          <ShieldCheck color={colors.primary} size={50} strokeWidth={2.3} />
        </View>
        <View style={styles.leadCopy}>
          <Text style={styles.leadTitle}>轻量观察，不做诊断</Text>
          <Text style={styles.leadBody}>拉了吗帮助你把零散感受变成可回看的记录，发现规律比一次判断更重要。</Text>
        </View>
      </Card>

      {items.map((item) => (
        <Pressable key={item.title} style={styles.itemCard}>
          <View style={[styles.itemIcon, item.tone === "yellow" && styles.itemIconYellow]}>
            <item.Icon color={item.tone === "yellow" ? colors.warning : colors.primary} size={34} strokeWidth={2.5} fill={item.tone === "yellow" ? colors.yellow : "none"} />
          </View>
          <View style={styles.itemCopy}>
            <Text style={styles.itemTitle}>{item.title}</Text>
            <Text style={styles.itemBody}>{item.body}</Text>
          </View>
          <ChevronRight color={colors.navInactive} size={25} strokeWidth={2.4} />
        </Pressable>
      ))}

      <View style={styles.notice}>
        <View style={styles.noticeIcon}>
          <ClipboardCheck color={colors.primary} size={42} strokeWidth={2.3} />
        </View>
        <View style={styles.noticeCopy}>
          <Text style={styles.noticeTitle}>本产品不做疾病诊断</Text>
          <Text style={styles.noticeBody}>如不适持续或加重，请及时咨询医生，获得专业建议。</Text>
        </View>
        <Pressable style={styles.learnButton}>
          <Text style={styles.learnText}>了解更多</Text>
        </Pressable>
      </View>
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
    paddingHorizontal: 18,
    paddingTop: 58,
  },
  hero: {
    minHeight: 246,
  },
  title: {
    color: colors.primary,
    fontSize: 46,
    fontWeight: "900",
    letterSpacing: 0,
  },
  subtitle: {
    color: colors.muted,
    fontSize: 19,
    lineHeight: 26,
    marginTop: spacing.md,
  },
  sparkle: {
    left: 238,
    position: "absolute",
    top: 82,
  },
  mascotFrame: {
    height: 150,
    position: "absolute",
    right: -4,
    top: 42,
    width: 150,
  },
  mascot: {
    height: "100%",
    resizeMode: "contain",
    width: "100%",
  },
  bgShape: {
    backgroundColor: colors.primaryMuted,
    borderRadius: 92,
    bottom: 0,
    height: 160,
    opacity: 0.85,
    position: "absolute",
    right: -48,
    width: 210,
    zIndex: -1,
  },
  leadCard: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.lg,
    marginTop: -26,
  },
  leadIcon: {
    alignItems: "center",
    backgroundColor: colors.primaryMuted,
    borderRadius: 24,
    height: 82,
    justifyContent: "center",
    width: 82,
  },
  leadCopy: {
    flex: 1,
  },
  leadTitle: {
    color: colors.text,
    fontSize: 22,
    fontWeight: "900",
  },
  leadBody: {
    color: colors.muted,
    fontSize: 16,
    lineHeight: 24,
    marginTop: spacing.sm,
  },
  itemCard: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.card,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    gap: spacing.lg,
    padding: spacing.lg,
  },
  itemIcon: {
    alignItems: "center",
    backgroundColor: colors.primaryMuted,
    borderRadius: 18,
    height: 64,
    justifyContent: "center",
    width: 64,
  },
  itemIconYellow: {
    backgroundColor: colors.yellowMuted,
  },
  itemCopy: {
    flex: 1,
  },
  itemTitle: {
    color: colors.text,
    fontSize: 19,
    fontWeight: "900",
  },
  itemBody: {
    color: colors.muted,
    fontSize: 15,
    lineHeight: 22,
    marginTop: spacing.xs,
  },
  notice: {
    alignItems: "center",
    backgroundColor: colors.primaryMuted,
    borderColor: "#D7EECF",
    borderRadius: 22,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    gap: spacing.md,
    padding: spacing.lg,
  },
  noticeIcon: {
    alignItems: "center",
    justifyContent: "center",
    width: 54,
  },
  noticeCopy: {
    flex: 1,
  },
  noticeTitle: {
    color: colors.primaryDark,
    fontSize: 19,
    fontWeight: "900",
  },
  noticeBody: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 21,
    marginTop: spacing.xs,
  },
  learnButton: {
    borderColor: colors.primary,
    borderRadius: radii.pill,
    borderWidth: 1.5,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  learnText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: "900",
  },
});
