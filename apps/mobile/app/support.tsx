import { type Href } from "expo-router";
import { ChevronLeft, MessageCircle, Send } from "lucide-react-native";
import { useState } from "react";
import { Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { submitFeedback } from "../src/api/appClient";
import { Card } from "../src/components/ui";
import { returnToMainHref, useAndroidBackHref } from "../src/hooks/useAndroidBackHref";
import { useRecordsStore } from "../src/store/recordsStore";
import { colors, radii, spacing } from "../src/theme";

const appVersion = "0.1.0";
const backHref = "/profile" as Href;

export default function SupportScreen() {
  useAndroidBackHref(backHref);

  const deviceId = useRecordsStore((state) => state.deviceId);
  const [contact, setContact] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState("");

  const sendFeedback = async () => {
    if (isSubmitting) {
      return;
    }
    const trimmed = message.trim();
    if (!trimmed) {
      setStatus("先写一点反馈内容吧");
      return;
    }

    setIsSubmitting(true);
    setStatus("");
    try {
      await submitFeedback({
        appVersion,
        contact,
        deviceId,
        message: trimmed,
        page: "support",
        platform: Platform.OS,
      });
      setMessage("");
      setContact("");
      setStatus("反馈已收到，谢谢你");
    } catch {
      setStatus("反馈提交失败，请稍后再试");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.screen} style={styles.scroll} showsVerticalScrollIndicator={false}>
      <View style={styles.headerRow}>
        <Pressable accessibilityLabel="返回我的" accessibilityRole="button" hitSlop={10} onPress={() => returnToMainHref(backHref)} style={styles.backButton}>
          <ChevronLeft color={colors.text} size={25} strokeWidth={2.5} />
        </Pressable>
        <View style={styles.headerCopy}>
          <Text style={styles.title}>反馈与支持</Text>
          <Text style={styles.subtitle}>把不好用的地方告诉我们</Text>
        </View>
      </View>

      <Card style={styles.leadCard}>
        <View style={styles.leadIcon}>
          <MessageCircle color={colors.primary} size={34} strokeWidth={2.4} />
        </View>
        <View style={styles.leadCopy}>
          <Text style={styles.leadTitle}>反馈时带上这些信息</Text>
          <Text style={styles.leadBody}>手机型号、系统版本、App 版本、问题发生页面和大致操作步骤，会帮助我们更快定位。</Text>
        </View>
      </Card>

      <Card style={styles.itemCard}>
        <Text style={styles.itemTitle}>不要发送敏感照片</Text>
        <Text style={styles.itemBody}>反馈问题时不建议发送排便照片。大多数问题只需要页面截图、错误描述和操作步骤就能定位。</Text>
      </Card>

      <Card style={styles.itemCard}>
        <Text style={styles.itemTitle}>数据问题先导出备份</Text>
        <Text style={styles.itemBody}>如果准备清空数据或重新安装，建议先在“我的”页面导出 JSON 或 CSV，避免误删本地记录。</Text>
      </Card>

      <Card style={styles.itemCard}>
        <Text style={styles.itemTitle}>当前联系方式</Text>
        <Text style={styles.itemBody}>正式上架前可以先通过这里提交反馈；上架资料中会补充支持邮箱或支持网页。</Text>
      </Card>

      <TextInput
        multiline
        onChangeText={setMessage}
        placeholder="想增加什么新功能？或者遇到了什么问题？在此输入告诉我们..."
        placeholderTextColor={colors.subtle}
        style={styles.feedbackInput}
        value={message}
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

      <Pressable onPress={sendFeedback} style={[styles.primaryButton, isSubmitting && styles.disabledButton]}>
        <Send color={colors.surfacePure} size={17} strokeWidth={2.4} />
        <Text style={styles.primaryButtonText}>{isSubmitting ? "发送中..." : "发送反馈"}</Text>
      </Pressable>
      {status ? <Text style={styles.statusText}>{status}</Text> : null}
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
    paddingHorizontal: 16,
    paddingTop: 58,
  },
  headerRow: {
    alignItems: "center",
    flexDirection: "row",
    minHeight: 72,
  },
  backButton: {
    alignItems: "center",
    backgroundColor: colors.surfacePure,
    borderRadius: 22,
    height: 44,
    justifyContent: "center",
    width: 44,
  },
  headerCopy: {
    flex: 1,
    marginLeft: spacing.md,
  },
  title: {
    color: colors.primary,
    fontSize: 33,
    fontWeight: "900",
    letterSpacing: 0,
  },
  subtitle: {
    color: colors.muted,
    fontSize: 15,
    lineHeight: 22,
    marginTop: spacing.xs,
  },
  leadCard: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.lg,
  },
  leadIcon: {
    alignItems: "center",
    backgroundColor: colors.primaryMuted,
    borderRadius: 28,
    height: 56,
    justifyContent: "center",
    width: 56,
  },
  leadCopy: {
    flex: 1,
  },
  leadTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "900",
  },
  leadBody: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 22,
    marginTop: spacing.xs,
  },
  itemCard: {
    gap: spacing.sm,
  },
  itemTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "900",
  },
  itemBody: {
    color: colors.muted,
    fontSize: 15,
    lineHeight: 24,
  },
  feedbackInput: {
    backgroundColor: colors.surfacePure,
    borderColor: colors.border,
    borderRadius: radii.card,
    borderWidth: StyleSheet.hairlineWidth,
    color: colors.text,
    fontSize: 15,
    lineHeight: 22,
    minHeight: 150,
    padding: spacing.lg,
    textAlignVertical: "top",
  },
  contactInput: {
    backgroundColor: colors.surfacePure,
    borderColor: colors.border,
    borderRadius: radii.card,
    borderWidth: StyleSheet.hairlineWidth,
    color: colors.text,
    fontSize: 15,
    padding: spacing.lg,
  },
  primaryButton: {
    alignItems: "center",
    backgroundColor: colors.text,
    borderRadius: radii.pill,
    flexDirection: "row",
    gap: spacing.sm,
    justifyContent: "center",
    paddingVertical: 15,
  },
  primaryButtonText: {
    color: colors.surfacePure,
    fontSize: 15,
    fontWeight: "900",
  },
  disabledButton: {
    opacity: 0.58,
  },
  statusText: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 20,
    textAlign: "center",
  },
});
