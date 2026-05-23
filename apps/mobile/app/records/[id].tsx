import type { BristolType, HabitTag, StoolTendency } from "@lalema/shared";
import { BRISTOL_TYPES } from "@lalema/shared";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { Image, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { Screen } from "../../src/components/Screen";
import { useRecordsStore } from "../../src/store/recordsStore";
import { colors, spacing } from "../../src/theme";

const colorOptions = ["棕色", "深棕", "偏黄", "偏绿", "偏黑", "偏红"];
const tendencyOptions: StoolTendency[] = ["正常", "偏干", "偏稀", "需留意"];
const habitOptions: HabitTag[] = ["饮水充足", "饮水较少", "辛辣", "油腻", "蔬果", "运动", "熬夜", "压力"];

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

  if (!id || !record || record.deletedAt !== null) {
    return (
      <Screen>
        <Text style={styles.title}>记录不存在</Text>
        <Text style={styles.subtitle}>这条记录可能已经被删除。</Text>
        <Pressable onPress={() => router.replace("/history")} style={styles.saveButton}>
          <Text style={styles.saveText}>返回历史</Text>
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
    router.replace("/history");
  };

  const remove = () => {
    deleteRecord(id);
    router.replace("/history");
  };

  return (
    <Screen>
      <View>
        <Text style={styles.title}>编辑记录</Text>
        <Text style={styles.subtitle}>修改后会更新本地 SQLite 记录。</Text>
      </View>

      {record.inputType === "photo" && record.photoLocalUri ? (
        <View style={styles.section}>
          <Text style={styles.label}>本地照片</Text>
          <Image source={{ uri: record.photoLocalUri }} style={styles.preview} />
          <Text style={styles.subtitle}>
            {record.photoRetention === "keep_for_history" ? "已选择保留到历史。" : "此记录未选择长期保留原图。"}
          </Text>
        </View>
      ) : null}

      {record.aiExplanation ? (
        <View style={styles.aiCard}>
          <Text style={styles.label}>AI 初步判断</Text>
          <Text style={styles.aiBody}>{record.aiExplanation}</Text>
          <Text style={styles.aiMeta}>置信度 {Math.round(record.confidence * 100)}%</Text>
        </View>
      ) : null}

      <View style={styles.section}>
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

      <View style={styles.section}>
        <Text style={styles.label}>颜色</Text>
        <View style={styles.grid}>
          {colorOptions.map((item) => (
            <Pressable key={item} onPress={() => setColor(item)} style={[styles.option, color === item && styles.optionActive]}>
              <Text style={[styles.optionText, color === item && styles.optionTextActive]}>{item}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>状态倾向</Text>
        <View style={styles.grid}>
          {tendencyOptions.map((item) => (
            <Pressable key={item} onPress={() => setTendency(item)} style={[styles.option, tendency === item && styles.optionActive]}>
              <Text style={[styles.optionText, tendency === item && styles.optionTextActive]}>{item}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>生活备注</Text>
        <View style={styles.grid}>
          {habitOptions.map((item) => (
            <Pressable key={item} onPress={() => toggleHabit(item)} style={[styles.option, habits.includes(item) && styles.optionActive]}>
              <Text style={[styles.optionText, habits.includes(item) && styles.optionTextActive]}>{item}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.section}>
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
        <Text style={styles.saveText}>保存修改</Text>
      </Pressable>

      <Pressable onPress={remove} style={styles.deleteButton}>
        <Text style={styles.deleteText}>删除记录</Text>
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    color: colors.text,
    fontSize: 28,
    fontWeight: "800",
  },
  subtitle: {
    color: colors.muted,
    fontSize: 15,
    lineHeight: 22,
    marginTop: spacing.sm,
  },
  section: {
    gap: spacing.md,
  },
  label: {
    color: colors.text,
    fontSize: 17,
    fontWeight: "800",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  option: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    minWidth: 96,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  optionActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  optionText: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "700",
  },
  optionMeta: {
    color: colors.muted,
    fontSize: 12,
    marginTop: spacing.xs,
  },
  optionTextActive: {
    color: colors.surface,
  },
  input: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    color: colors.text,
    fontSize: 15,
    minHeight: 96,
    padding: spacing.lg,
    textAlignVertical: "top",
  },
  saveButton: {
    alignItems: "center",
    backgroundColor: colors.primary,
    borderRadius: 8,
    padding: spacing.lg,
  },
  saveText: {
    color: colors.surface,
    fontSize: 17,
    fontWeight: "800",
  },
  deleteButton: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.danger,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    padding: spacing.lg,
  },
  deleteText: {
    color: colors.danger,
    fontSize: 17,
    fontWeight: "800",
  },
  preview: {
    aspectRatio: 1,
    backgroundColor: colors.border,
    borderRadius: 8,
    width: "100%",
  },
  aiCard: {
    backgroundColor: colors.primaryMuted,
    borderRadius: 8,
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
