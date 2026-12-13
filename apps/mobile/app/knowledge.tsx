import { Bot, ChevronDown, ChevronRight, Circle, ClipboardCheck, Salad, ShieldCheck, TextSearch } from "lucide-react-native";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SecondaryPage, SecondaryLeadCard } from "../src/components/SecondaryPage";
import { colors, radii, spacing } from "../src/theme";

const items = [
  {
    title: "Bristol 分型怎么看",
    body: "了解 3-5 型、1-2 型、6-7 型分别代表什么。",
    detail: "3-5 型通常更接近日常理想范围；1-2 型偏干，可能和饮水少、纤维少、久坐有关；6-7 型偏稀，可能和饮食刺激、压力或作息变化有关。单次变化不一定说明问题，连续变化更值得留意。",
    Icon: TextSearch,
    tone: "green" as const,
  },
  {
    title: "颜色变化要怎么记录",
    body: "认识黄褐色、棕色，并留意明显变化。",
    detail: "黄褐色、棕色较常见。偶尔颜色变化可能和饮食有关，比如深色食物、绿叶菜或补充剂。记录时重点看是否连续几天明显不同，以及是否伴随不适。",
    Icon: Circle,
    tone: "yellow" as const,
  },
  {
    title: "哪些习惯可能相关",
    body: "饮水、蔬果、辛辣、熬夜、压力、运动等。",
    detail: "建议只记录你当天最明显的 1-3 个因素，例如饮水较少、辛辣、熬夜、压力或运动。记录不用追求完整，连续几天后更容易看到哪些因素经常一起出现。",
    Icon: Salad,
    tone: "green" as const,
  },
  {
    title: "AI 识别只是辅助",
    body: "辅助识别类型、颜色、状态，不替代判断。",
    detail: "照片角度、光线和清晰度都会影响识别。AI 结果只用于帮你更快填写，保存前请按真实观察修改。低置信度或识别失败时，手动记录依然是主路径。",
    Icon: Bot,
    tone: "green" as const,
  },
];

export default function KnowledgeScreen() {
  const [expandedTitle, setExpandedTitle] = useState(items[0].title);

  return (
    <SecondaryPage title="知识" subtitle="用简单语言理解身体信号" backHref="/profile">
      <SecondaryLeadCard Icon={ShieldCheck} title="轻量观察，不做诊断" body="把零散感受变成可回看的记录，发现规律比一次判断更重要。" />

      {items.map((item) => {
        const expanded = expandedTitle === item.title;

        return (
          <Pressable key={item.title} onPress={() => setExpandedTitle(expanded ? "" : item.title)} style={styles.itemCard}>
            <View style={[styles.itemIcon, item.tone === "yellow" && styles.itemIconYellow]}>
              <item.Icon color={item.tone === "yellow" ? colors.warning : colors.primary} size={34} strokeWidth={2.5} fill={item.tone === "yellow" ? colors.yellow : "none"} />
            </View>
            <View style={styles.itemCopy}>
              <Text style={styles.itemTitle}>{item.title}</Text>
              <Text style={styles.itemBody}>{item.body}</Text>
              {expanded ? <Text style={styles.itemDetail}>{item.detail}</Text> : null}
            </View>
            {expanded ? <ChevronDown color={colors.primary} size={25} strokeWidth={2.4} /> : <ChevronRight color={colors.navInactive} size={25} strokeWidth={2.4} />}
          </Pressable>
        );
      })}

      <View style={styles.notice}>
        <View style={styles.noticeIcon}>
          <ClipboardCheck color={colors.primary} size={42} strokeWidth={2.3} />
        </View>
        <View style={styles.noticeCopy}>
          <Text style={styles.noticeTitle}>本产品不做疾病诊断</Text>
          <Text style={styles.noticeBody}>如不适持续或加重，请及时咨询医生，获得专业建议。</Text>
        </View>
        <Pressable onPress={() => router.push("/about")} style={styles.learnButton}>
          <Text style={styles.learnText}>了解更多</Text>
        </Pressable>
      </View>
    </SecondaryPage>
  );
}

const styles = StyleSheet.create({
  itemCard: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.card,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    gap: spacing.md,
    padding: spacing.md,
  },
  itemIcon: {
    alignItems: "center",
    backgroundColor: colors.primaryMuted,
    borderRadius: 18,
    height: 56,
    justifyContent: "center",
    width: 56,
  },
  itemIconYellow: {
    backgroundColor: colors.yellowMuted,
  },
  itemCopy: {
    flex: 1,
  },
  itemTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: "900",
  },
  itemBody: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 22,
    marginTop: spacing.xs,
  },
  itemDetail: {
    color: colors.text,
    fontSize: 13,
    lineHeight: 21,
    marginTop: spacing.sm,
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
    fontSize: 17,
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
