import type { BristolType, HabitTag, StoolTendency, VisionAnalyzeResult } from "@lalema/shared";
import { BRISTOL_TYPES } from "@lalema/shared";
import { Check } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import { Animated, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import { BottomSheetModal } from "./BottomSheetModal";
import { useRecordsStore } from "../store/recordsStore";
import { colors, radii, spacing } from "../theme";

type RecordSheetProps = {
  aiPrefill?: boolean;
  durationSeconds?: number | null;
  photoLocalUri?: string | null;
  visionResult?: VisionAnalyzeResult | null;
  visible: boolean;
  onClose: () => void;
};

const colorOptions = [
  { label: "棕色", value: "#A67C52" },
  { label: "偏黄", value: "#D9A05B" },
  { label: "偏绿", value: "#879A6B" },
  { label: "偏深", value: "#4A4A4A" },
  { label: "偏红", value: "#C44D4D" },
];

const habitOptions: HabitTag[] = ["辛辣", "熬夜", "压力", "运动", "饮水较少", "蔬果", "油腻", "饮水充足"];

const bristolMeta: Record<BristolType, { label: string; color: string; bg: string; shadow: string }> = {
  1: { label: "偏干结", color: "#C2A878", bg: "#F9F7F3", shadow: "rgba(194,168,120,0.2)" },
  2: { label: "略干结", color: "#B8A175", bg: "#F7F5F0", shadow: "rgba(184,161,117,0.2)" },
  3: { label: "正常", color: "#98B58B", bg: "#F2F7F0", shadow: "rgba(152,181,139,0.2)" },
  4: { label: "理想", color: "#89B59A", bg: "#EBF3EE", shadow: "rgba(137,181,154,0.2)" },
  5: { label: "略松散", color: "#E8C396", bg: "#FCF8F2", shadow: "rgba(232,195,150,0.2)" },
  6: { label: "糊状", color: "#DEAA7D", bg: "#FDF5EF", shadow: "rgba(222,170,125,0.2)" },
  7: { label: "水状", color: "#D18E66", bg: "#FBF1EA", shadow: "rgba(209,142,102,0.2)" },
};

const formatDuration = (seconds: number) => {
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  if (minutes === 0) {
    return `${rest} 秒`;
  }
  return `${minutes} 分 ${rest.toString().padStart(2, "0")} 秒`;
};

const matchColorOption = (label?: string) => {
  if (!label) {
    return colorOptions[0];
  }
  return colorOptions.find((item) => label.includes(item.label) || item.label.includes(label)) ?? colorOptions[0];
};

export function RecordSheet({ aiPrefill = false, durationSeconds = null, onClose, photoLocalUri = null, visionResult = null, visible }: RecordSheetProps) {
  const addManualRecord = useRecordsStore((state) => state.addManualRecord);
  const addPhotoRecord = useRecordsStore((state) => state.addPhotoRecord);
  const [bristolType, setBristolType] = useState<BristolType>(4);
  const [color, setColor] = useState(colorOptions[0]);
  const [habits, setHabits] = useState<HabitTag[]>([]);
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (!visible) {
      return;
    }
    setBristolType(visionResult?.bristolType ?? 4);
    setColor(matchColorOption(visionResult?.color));
    setHabits([]);
    setNotes(durationSeconds ? `计时 ${formatDuration(durationSeconds)}` : "");
  }, [durationSeconds, visible, visionResult]);

  const selectedMeta = bristolMeta[bristolType];
  const tendency = BRISTOL_TYPES.find((item) => item.value === bristolType)?.tendency ?? "正常";

  const toggleHabit = (habit: HabitTag) => {
    setHabits((current) => (current.includes(habit) ? current.filter((item) => item !== habit) : [...current, habit]));
  };

  const save = () => {
    const payload = {
      bristolType,
      color: color.label,
      tendency: tendency as StoolTendency,
      recordedAt: new Date().toISOString(),
      notes,
      habits,
    };

    if (aiPrefill) {
      addPhotoRecord({
        ...payload,
        aiExplanation: visionResult?.explanation ?? "AI 已根据照片预填 Bristol 类型、颜色和状态，请以你的确认结果为准。",
        confidence: visionResult?.confidence ?? 0.68,
        photoLocalUri: photoLocalUri ?? "ai-prefill://temporary-photo",
        photoRemoteKey: visionResult?.photoRemoteKey ?? null,
        photoRetention: "delete_after_analysis",
      });
    } else {
      addManualRecord(payload);
    }

    onClose();
  };

  return (
    <BottomSheetModal onClose={onClose} sheetStyle={styles.sheet} visible={visible}>
        <View style={styles.handle} />
        {aiPrefill ? (
          <View style={styles.aiBanner}>
            <Check color={colors.primary} size={16} strokeWidth={2.6} />
            <Text style={styles.aiBannerText}>识别完成，保存前请核对</Text>
          </View>
        ) : (
          <Text style={styles.title}>记录信号</Text>
        )}

        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={styles.formGroup}>
            <Text style={styles.label}>Bristol 类型</Text>
            <View style={styles.bristolGrid}>
              {BRISTOL_TYPES.map((item) => (
                <BristolOption key={item.value} selected={item.value === bristolType} type={item.value} onSelect={() => setBristolType(item.value)} />
              ))}
            </View>
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>颜色倾向</Text>
            <View style={styles.colorRow}>
              {colorOptions.map((item) => (
                <Pressable
                  accessibilityLabel={item.label}
                  key={item.label}
                  onPress={() => setColor(item)}
                  style={[styles.swatchButton, color.label === item.label && styles.swatchButtonSelected]}
                >
                  <View style={[styles.swatch, { backgroundColor: item.value }]} />
                  {color.label === item.label ? (
                    <View style={styles.swatchCheck}>
                      <Check color={colors.surfacePure} size={10} strokeWidth={3} />
                    </View>
                  ) : null}
                </Pressable>
              ))}
            </View>
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>饮食与习惯</Text>
            <View style={styles.tagGroup}>
              {habitOptions.map((item) => (
                <Pressable key={item} onPress={() => toggleHabit(item)} style={[styles.tag, habits.includes(item) && styles.tagSelected]}>
                  <Text style={[styles.tagText, habits.includes(item) && styles.tagTextSelected]}>{item}</Text>
                </Pressable>
              ))}
            </View>
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>其他备注</Text>
            <TextInput
              multiline
              onChangeText={setNotes}
              placeholder="比如：今天水喝得太少了..."
              placeholderTextColor={colors.subtle}
              style={styles.input}
              value={notes}
            />
          </View>

          <View style={[styles.previewCard, { backgroundColor: selectedMeta.bg }]}>
            <Text style={[styles.previewTitle, { color: selectedMeta.color }]}>类型 {bristolType} · {selectedMeta.label}</Text>
            <Text style={styles.previewText}>状态倾向：{tendency}。保存前你可以继续调整所有字段。</Text>
          </View>

          <Pressable onPress={save} style={styles.saveButton}>
            <Text style={styles.saveText}>保存记录</Text>
          </Pressable>
        </ScrollView>
    </BottomSheetModal>
  );
}

function BristolOption({ onSelect, selected, type }: { onSelect: () => void; selected: boolean; type: BristolType }) {
  const scale = useRef(new Animated.Value(1)).current;
  const meta = bristolMeta[type];

  useEffect(() => {
    Animated.spring(scale, {
      damping: selected ? 8 : 12,
      mass: 0.75,
      stiffness: 180,
      toValue: selected ? 1.02 : 1,
      useNativeDriver: true,
    }).start();
  }, [scale, selected]);

  const pressIn = () => {
    Animated.spring(scale, {
      damping: 10,
      stiffness: 260,
      toValue: 0.88,
      useNativeDriver: true,
    }).start();
  };

  const pressOut = () => {
    onSelect();
  };

  return (
    <Animated.View style={[styles.bristolOptionWrap, { transform: [{ scale }] }]}>
      <Pressable onPressIn={pressIn} onPressOut={pressOut} style={[styles.bristolItem, selected && { borderColor: meta.color }]}>
        <StoolShape color={meta.color} type={type} selected={selected} />
        <Text style={[styles.bristolText, selected && { color: meta.color }]}>{type} {meta.label}</Text>
      </Pressable>
    </Animated.View>
  );
}

function StoolShape({ color, selected, type }: { color: string; selected: boolean; type: BristolType }) {
  const opacity = selected ? 1 : 0.64;

  if (type === 1) {
    return (
      <Svg height={24} viewBox="0 0 40 40" width={24}>
        <Circle cx={14} cy={18} fill={color} opacity={opacity} r={4} />
        <Circle cx={26} cy={14} fill={color} opacity={opacity} r={5} />
        <Circle cx={22} cy={26} fill={color} opacity={opacity} r={4.5} />
      </Svg>
    );
  }

  if (type === 4) {
    return (
      <Svg height={24} viewBox="0 0 40 40" width={24}>
        <Rect fill={color} height={10} opacity={opacity} rx={5} width={24} x={8} y={15} />
      </Svg>
    );
  }

  return (
    <Svg height={24} viewBox="0 0 40 40" width={24}>
      <Path d={type <= 3 ? "M10 20c0-3.3 2.7-6 6-6h8c3.3 0 6 2.7 6 6s-2.7 6-6 6h-8c-3.3 0-6-2.7-6-6z" : type <= 5 ? "M10 20a5 5 0 1 0 10 0 5 5 0 1 0-10 0zM22 18a6 6 0 1 0 12 0 6 6 0 1 0-12 0z" : "M20 12c-4 0-7 2.5-8 6-3 0-5 2-5 5s2.5 4 5 4h16c3 0 5-1.5 5-4s-2-5-5-5c0-3.5-3.5-6-8-6z"} fill={color} opacity={opacity} />
    </Svg>
  );
}

const styles = StyleSheet.create({
  sheet: {
    backgroundColor: colors.background,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    bottom: 0,
    left: 0,
    maxHeight: "94%",
    paddingHorizontal: spacing.xl,
    paddingTop: 18,
    position: "absolute",
    right: 0,
  },
  handle: {
    alignSelf: "center",
    backgroundColor: "#D1D1D6",
    borderRadius: 2,
    height: 4,
    marginBottom: spacing.lg,
    width: 40,
  },
  title: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "700",
    marginBottom: spacing.lg,
    textAlign: "center",
  },
  aiBanner: {
    alignItems: "center",
    backgroundColor: colors.primaryMuted,
    borderRadius: 16,
    flexDirection: "row",
    gap: spacing.xs,
    justifyContent: "center",
    marginBottom: spacing.xl,
    padding: spacing.md,
  },
  aiBannerText: {
    color: colors.primaryDark,
    fontSize: 13,
    fontWeight: "700",
  },
  formGroup: {
    marginBottom: spacing.lg,
  },
  label: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "600",
    marginBottom: spacing.sm,
  },
  bristolGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    justifyContent: "center",
    overflow: "visible",
    paddingVertical: 4,
  },
  bristolOptionWrap: {
    width: "23.2%",
  },
  bristolItem: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: "transparent",
    borderRadius: 14,
    borderWidth: 2,
    gap: 4,
    height: 56,
    justifyContent: "center",
    overflow: "hidden",
    width: "100%",
  },
  bristolText: {
    color: colors.muted,
    fontSize: 10,
    fontWeight: "700",
  },
  colorRow: {
    flexDirection: "row",
    gap: spacing.lg,
    justifyContent: "center",
  },
  swatchButton: {
    alignItems: "center",
    borderColor: "transparent",
    borderRadius: 23,
    borderWidth: 2,
    height: 46,
    justifyContent: "center",
    position: "relative",
    width: 46,
  },
  swatchButtonSelected: {
    borderColor: colors.primary,
  },
  swatch: {
    borderRadius: 17,
    height: 34,
    width: 34,
  },
  swatchCheck: {
    alignItems: "center",
    backgroundColor: colors.primary,
    borderColor: colors.background,
    borderRadius: 9,
    borderWidth: 2,
    bottom: 0,
    height: 18,
    justifyContent: "center",
    position: "absolute",
    right: 0,
    width: 18,
  },
  tagGroup: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    justifyContent: "center",
  },
  tag: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.pill,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  tagSelected: {
    backgroundColor: colors.text,
    borderColor: colors.text,
  },
  tagText: {
    color: colors.muted,
    fontSize: 13,
  },
  tagTextSelected: {
    color: colors.surfacePure,
  },
  input: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    color: colors.text,
    fontSize: 14,
    minHeight: 64,
    padding: 14,
    textAlignVertical: "top",
  },
  previewCard: {
    borderRadius: 16,
    marginBottom: spacing.md,
    padding: 14,
  },
  previewTitle: {
    fontSize: 14,
    fontWeight: "800",
  },
  previewText: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 20,
    marginTop: spacing.xs,
  },
  saveButton: {
    alignItems: "center",
    backgroundColor: colors.text,
    borderRadius: 20,
    marginBottom: spacing.md,
    padding: 16,
  },
  saveText: {
    color: colors.surfacePure,
    fontSize: 16,
    fontWeight: "700",
  },
});
