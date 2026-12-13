import { MessageCircle, Send } from "lucide-react-native";
import { useState } from "react";
import { Platform, Pressable, StyleSheet, Text, TextInput } from "react-native";
import { submitFeedback } from "../src/api/appClient";
import { SecondaryCard, SecondaryLeadCard, SecondaryPage } from "../src/components/SecondaryPage";
import { appFeedbackVersion } from "../src/config/appVersion";
import { useRecordsStore } from "../src/store/recordsStore";
import { colors, radii, spacing } from "../src/theme";

const backHref = "/profile" as const;

export default function SupportScreen() {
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
        appVersion: appFeedbackVersion,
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
    <SecondaryPage backHref={backHref} title="反馈与支持" subtitle="把不好用的地方告诉我们">
      <SecondaryLeadCard Icon={MessageCircle} title="反馈时带上这些信息" body="手机型号、系统版本、问题页面和操作步骤，会帮助我们更快定位。" />
      <SecondaryCard title="不要发送敏感照片" body="反馈问题时不建议发送排便照片。多数问题只需要截图、描述和操作步骤。" />
      <SecondaryCard title="数据问题先导出备份" body="清空数据或重新安装前，建议先导出 JSON 或 CSV，避免误删本地记录。" />
      <SecondaryCard title="当前联系方式" body="正式上架前可以先通过这里提交反馈，上架资料里会补充支持邮箱或网页。" />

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
    </SecondaryPage>
  );
}

const styles = StyleSheet.create({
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
