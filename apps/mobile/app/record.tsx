import type { BristolType, HabitTag } from "@lalema/shared";
import { BRISTOL_TYPES } from "@lalema/shared";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { Screen } from "../src/components/Screen";
import { useRecordsStore } from "../src/store/recordsStore";
import { colors, spacing } from "../src/theme";

const colorOptions = ["棕色", "深棕", "偏黄", "偏绿", "偏黑", "偏红"];
const habitOptions: HabitTag[] = ["饮水充足", "饮水较少", "辛辣", "油腻", "蔬果", "运动", "熬夜", "压力"];

export default function RecordScreen() {
  const router = useRouter();
  const addManualRecord = useRecordsStore((state) => state.addManualRecord);
  const [bristolType, setBristolType] = useState<BristolType>(4);
  const [color, setColor] = useState("棕色");
  const [notes, setNotes] = useState("");
  const [habits, setHabits] = useState<HabitTag[]>([]);

  const toggleHabit = (habit: HabitTag) => {
    setHabits((current) => (current.includes(habit) ? current.filter((item) => item !== habit) : [...current, habit]));
  };

  const save = () => {
    addManualRecord({
      bristolType,
      color,
      recordedAt: new Date().toISOString(),
      notes,
      habits,
    });
    router.replace("/");
  };

  return (
    <Screen>
      <View>
        <Text style={styles.title}>手动记录</Text>
        <Text style={styles.subtitle}>第一版先记录结构化信息。拍照 AI 识别会在下一阶段加入。</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>Bristol 类型</Text>
        <View style={styles.grid}>
          {BRISTOL_TYPES.map((item) => (
            <Pressable
              key={item.value}
              onPress={() => setBristolType(item.value)}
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
        <Text style={styles.saveText}>保存记录</Text>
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
});
