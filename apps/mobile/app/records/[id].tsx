import type { BristolType, HabitTag, StoolTendency } from "@lalema/shared";
import { BRISTOL_TYPES } from "@lalema/shared";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Check, ChevronLeft, Glasses, Trash2 } from "lucide-react-native";
import { useMemo, useState } from "react";
import { Alert, Image, Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { Screen } from "../../src/components/Screen";
import { useRecordsStore } from "../../src/store/recordsStore";
import { colors, radii, spacing } from "../../src/theme";

const colorOptions = ["棕色", "深棕", "偏黄", "偏绿", "偏黑", "偏红"];
const tendencyOptions: StoolTendency[] = ["正常", "偏干", "偏稀", "需留意"];
const habitOptions: HabitTag[] = ["饮水充足", "饮水较少", "辛辣", "油腻", "蔬果", "运动", "熬夜", "压力"];
const formatAiTitle = (confidence: number) => (confidence <= 0 ? "AI 辅助未完成" : "AI 初步判断");
const formatAiMeta = (confidence: number) => (confidence <= 0 ? "已手动确认" : `置信度 ${Math.round(confidence * 100)}%`);

export default function RecordDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const record = useRecordsStore((state) => (id ? state.findRecord(id) : null));
  const updateRecord = useRecordsStore((state) => state.updateManualRecord);
  const deleteRecord = useRecordsStore((state) => state.deleteRecord);

  const initial = useMemo(() => record, [record]);
  const [bristolType, setBristolType] = useState<BristolType>(initial?.bristolType ?? 4);
  const [color, setColor] = useState(initial?.color ?? "棕色");
  const [tendency, setTendency] = useState<StoolTendency>(initial?.tendency ?? "正常");
  const [notes, setNotes] = useState(initial?.notes ?? "");
  const [habits, setHabits] = useState<HabitTag[]>(initial?.habits ?? []);
  const [photoRevealed, setPhotoRevealed] = useState(false);
  const goBack = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace("/");
  };

  if (!id || !record || record.deletedAt !== null) {
    return (
      <Screen>
        <View style={styles.header}>
          <Text style={styles.title}>记录不存在</Text>
          <Text style={styles.subtitle}>这条记录可能已经被删除。</Text>
        </View>
        <Pressable onPress={goBack} style={styles.saveButton}>
          <Text style={styles.saveText}>返回</Text>
        </Pressable>
      </Screen>
    );
  }

  const toggleHabit = (habit: HabitTag) => {
    setHabits((current) => (current.includes(habit) ? current.filter((item) => item !== habit) : [...current, habit]));
  };

  const save = () => {
    updateRecord(id, {
      bristolType,
      color,
      tendency,
      notes,
      habits,
    });
    goBack();
  };

  const remove = () => {
    deleteRecord(id);
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace("/");
  };

  const confirmRemove = () => {
    if (Platform.OS === "web" && typeof window !== "undefined") {
      if (window.confirm("确认删除这条记录吗？此操作无法撤销。")) {
        remove();
      }
      return;
    }

    Alert.alert("删除这条记录？", "删除后无法撤销，建议确认不再需要后再操作。", [
      { text: "取消", style: "cancel" },
      { text: "删除", style: "destructive", onPress: remove },
    ]);
  };

  return (
    <Screen>
      <View style={styles.headerRow}>
        <Pressable accessibilityLabel="返回上一页" accessibilityRole="button" hitSlop={10} onPress={goBack} style={styles.backButton}>
          <ChevronLeft color={colors.text} size={25} strokeWidth={2.5} />
        </Pressable>
        <View style={styles.headerCopy}>
          <Text style={styles.title}>记录详情</Text>
          <Text style={styles.subtitle}>{new Date(record.recordedAt).toLocaleString("zh-CN", { month: "long", day: "numeric", hour: "2-digit", minute: "2-digit" })}</Text>
        </View>
      </View>

      {record.inputType === "photo" && record.photoLocalUri ? (
        <View style={styles.card}>
          <Text style={styles.label}>本地照片</Text>
          <Pressable
            accessibilityLabel="长按查看真实图片"
            accessibilityRole="button"
            delayLongPress={180}
            onLongPress={() => setPhotoRevealed(true)}
            onPressOut={() => setPhotoRevealed(false)}
            style={styles.previewWrap}
          >
            <Image blurRadius={photoRevealed ? 0 : 18} source={{ uri: record.photoLocalUri }} style={styles.preview} />
            {!photoRevealed ? (
              <View style={styles.previewPrivacyOverlay}>
                <View style={styles.previewPrivacyIcon}>
                  <Glasses color={colors.surfacePure} size={28} strokeWidth={2.4} />
                </View>
                <Text style={styles.previewPrivacyText}>长按查看真实图片</Text>
              </View>
            ) : null}
          </Pressable>
          <Text style={styles.subtitle}>
            {record.photoRetention === "keep_for_history" ? "已选择保留到历史。" : "此记录未选择长期保留原图。"}
          </Text>
        </View>
      ) : null}

      {record.aiExplanation ? (
        <View style={styles.aiCard}>
          <Text style={styles.label}>{formatAiTitle(record.confidence)}</Text>
          <Text style={styles.aiBody}>{record.aiExplanation}</Text>
          <Text style={styles.aiMeta}>{formatAiMeta(record.confidence)}</Text>
        </View>
      ) : null}

      <View style={styles.card}>
        <Text style={styles.label}>Bristol 类型</Text>
        <View style={styles.grid}>
          {BRISTOL_TYPES.map((item) => (
            <Pressable
              key={item.value}
              onPress={() => {
                setBristolType(item.value);
                setTendency(item.tendency);
              }}
              style={[styles.option, bristolType === item.value && styles.optionActive]}
            >
              <Text style={[styles.optionText, bristolType === item.value && styles.optionTextActive]}>{item.value} 型</Text>
              <Text style={[styles.optionMeta, bristolType === item.value && styles.optionTextActive]}>{item.label}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>颜色</Text>
        <View style={styles.grid}>
          {colorOptions.map((item) => (
            <Pressable key={item} onPress={() => setColor(item)} style={[styles.option, color === item && styles.optionActive]}>
              <Text style={[styles.optionText, color === item && styles.optionTextActive]}>{item}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>状态倾向</Text>
        <View style={styles.grid}>
          {tendencyOptions.map((item) => (
            <Pressable key={item} onPress={() => setTendency(item)} style={[styles.option, tendency === item && styles.optionActive]}>
              <Text style={[styles.optionText, tendency === item && styles.optionTextActive]}>{item}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>生活备注</Text>
        <View style={styles.grid}>
          {habitOptions.map((item) => (
            <Pressable key={item} onPress={() => toggleHabit(item)} style={[styles.option, habits.includes(item) && styles.optionActive]}>
              <Text style={[styles.optionText, habits.includes(item) && styles.optionTextActive]}>{item}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>补充说明</Text>
        <TextInput
          multiline
          onChangeText={setNotes}
          placeholder="例如：早餐后、昨晚熬夜、今天喝水少"
          placeholderTextColor={colors.muted}
          style={styles.input}
          value={notes}
        />
      </View>

      <Pressable onPress={save} style={styles.saveButton}>
        <Check color={colors.surfacePure} size={22} strokeWidth={3} />
        <Text style={styles.saveText}>保存修改</Text>
      </Pressable>

      <Pressable onPress={confirmRemove} style={styles.deleteButton}>
        <Trash2 color={colors.danger} size={20} strokeWidth={2.5} />
        <Text style={styles.deleteText}>删除记录</Text>
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: spacing.xs,
  },
  headerRow: {
    alignItems: "center",
    flexDirection: "row",
    minHeight: 56,
  },
  backButton: {
    alignItems: "center",
    backgroundColor: colors.surfacePure,
    borderRadius: 18,
    height: 38,
    justifyContent: "center",
    width: 38,
  },
  headerCopy: {
    flex: 1,
    marginLeft: spacing.md,
  },
  title: {
    color: colors.text,
    fontSize: 24,
    fontWeight: "800",
    letterSpacing: 0,
  },
  subtitle: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 19,
    marginTop: spacing.xs,
  },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 20,
    borderWidth: StyleSheet.hairlineWidth,
    gap: spacing.sm,
    padding: 14,
  },
  label: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "800",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    justifyContent: "center",
  },
  option: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    minHeight: 46,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    width: "31%",
  },
  optionActive: {
    backgroundColor: colors.primaryMuted,
    borderColor: colors.primary,
  },
  optionText: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "700",
    textAlign: "center",
  },
  optionMeta: {
    color: colors.muted,
    fontSize: 10,
    marginTop: 2,
    textAlign: "center",
  },
  optionTextActive: {
    color: colors.primaryDark,
  },
  input: {
    backgroundColor: colors.surfacePure,
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    color: colors.text,
    fontSize: 15,
    minHeight: 74,
    padding: spacing.md,
    textAlignVertical: "top",
  },
  saveButton: {
    alignItems: "center",
    backgroundColor: colors.primary,
    borderRadius: radii.pill,
    flexDirection: "row",
    gap: spacing.sm,
    justifyContent: "center",
    padding: 14,
  },
  saveText: {
    color: colors.surface,
    fontSize: 15,
    fontWeight: "800",
  },
  deleteButton: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderColor: colors.danger,
    borderRadius: radii.pill,
    borderWidth: StyleSheet.hairlineWidth,
    justifyContent: "center",
    padding: 14,
  },
  deleteText: {
    color: colors.danger,
    fontSize: 15,
    fontWeight: "800",
  },
  previewWrap: {
    aspectRatio: 1,
    backgroundColor: colors.border,
    borderRadius: 18,
    overflow: "hidden",
    position: "relative",
    width: "100%",
  },
  preview: {
    height: "100%",
    width: "100%",
  },
  previewPrivacyOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.3)",
    gap: spacing.sm,
    justifyContent: "center",
  },
  previewPrivacyIcon: {
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.46)",
    borderRadius: 28,
    height: 56,
    justifyContent: "center",
    width: 56,
  },
  previewPrivacyText: {
    color: colors.surfacePure,
    fontSize: 12,
    fontWeight: "800",
  },
  aiCard: {
    backgroundColor: colors.primaryMuted,
    borderRadius: radii.card,
    borderColor: "#D7EECF",
    borderWidth: StyleSheet.hairlineWidth,
    gap: spacing.sm,
    padding: spacing.lg,
  },
  aiBody: {
    color: colors.text,
    fontSize: 15,
    lineHeight: 22,
  },
  aiMeta: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: "800",
  },
});
