import type { BristolType, HabitTag, PhotoRetention, VisionAnalyzeResult } from "@lalema/shared";
import { BRISTOL_TYPES } from "@lalema/shared";
import { Directory, File, Paths } from "expo-file-system";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Image, Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { analyzeUploadedPhoto } from "../src/api/visionClient";
import { Screen } from "../src/components/Screen";
import { useRecordsStore } from "../src/store/recordsStore";
import { colors, spacing } from "../src/theme";

const colorOptions = ["黄色", "黄褐色", "深棕色", "偏绿"];
const tendencyOptions = ["正常", "稍干", "偏稀", "便秘倾向"];
const habitOptions: HabitTag[] = ["饮水较少", "辛辣", "熬夜", "压力", "运动"];
const retentionOptions: Array<{ value: PhotoRetention; label: string }> = [
  { value: "no_upload", label: "识别后不保存照片" },
  { value: "keep_for_history", label: "保留到历史记录" },
];

const persistPhotoToAppStorage = async (sourceUri: string) => {
  if (Platform.OS === "web") {
    return sourceUri;
  }

  const directory = new Directory(Paths.document, "record-photos");
  directory.create({ idempotent: true, intermediates: true });
  const extension = sourceUri.split(".").pop()?.split("?")[0] || "jpg";
  const sourceFile = new File(sourceUri);
  const targetFile = new File(directory, `${Date.now()}_${Math.random().toString(36).slice(2, 10)}.${extension}`);
  sourceFile.copy(targetFile);
  return targetFile.uri;
};

export default function RecordScreen() {
  const router = useRouter();
  const addManualRecord = useRecordsStore((state) => state.addManualRecord);
  const addPhotoRecord = useRecordsStore((state) => state.addPhotoRecord);
  const [bristolType, setBristolType] = useState<BristolType>(4);
  const [color, setColor] = useState("黄褐色");
  const [notes, setNotes] = useState("");
  const [habits, setHabits] = useState<HabitTag[]>([]);
  const [privacyAccepted, setPrivacyAccepted] = useState(true);
  const [photoLocalUri, setPhotoLocalUri] = useState<string | null>(null);
  const [photoRetention, setPhotoRetention] = useState<PhotoRetention>("no_upload");
  const [isSaving, setIsSaving] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisExplanation, setAnalysisExplanation] = useState("");
  const [analysisResult, setAnalysisResult] = useState<VisionAnalyzeResult | null>(null);
  const [photoRemoteKey, setPhotoRemoteKey] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState("");

  const toggleHabit = (habit: HabitTag) => {
    setHabits((current) => (current.includes(habit) ? current.filter((item) => item !== habit) : [...current, habit]));
  };

  const pickImage = async () => {
    setPhotoError("");

    if (!privacyAccepted) {
      setPhotoError("请先确认照片隐私说明。");
      return;
    }

    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      setPhotoError("需要相机权限才能拍照记录。");
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: false,
      quality: 0.8,
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
    });

    if (!result.canceled) {
      setPhotoLocalUri(result.assets[0]?.uri ?? null);
      setPhotoRemoteKey(null);
      setAnalysisExplanation("");
      setAnalysisResult(null);
    }
  };

  const runPhotoAnalysis = async () => {
    if (!photoLocalUri) {
      setPhotoError("请先拍照或选择一张照片。");
      return;
    }

    setPhotoError("");
    setIsAnalyzing(true);

    try {
      const result = await analyzeUploadedPhoto(photoLocalUri);
      setBristolType(result.bristolType);
      setColor(result.color);
      setAnalysisExplanation(result.explanation);
      setAnalysisResult(result);
      setPhotoRemoteKey(result.photoRemoteKey);
    } catch {
      setPhotoError("AI 识别服务暂不可用，仍可手动保存记录。");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const save = async () => {
    if (isSaving) {
      return;
    }

    setPhotoError("");
    const payload = {
      bristolType,
      color,
      recordedAt: new Date().toISOString(),
      notes,
      habits,
    };

    try {
      setIsSaving(true);
      if (photoLocalUri) {
        const storedPhotoUri = photoRetention === "keep_for_history" ? await persistPhotoToAppStorage(photoLocalUri) : photoLocalUri;
        addPhotoRecord({
          ...payload,
          photoLocalUri: storedPhotoUri,
          photoRemoteKey,
          photoRetention,
          confidence: analysisResult?.confidence,
          aiExplanation: analysisResult?.explanation,
        });
      } else {
        addManualRecord(payload);
      }
      router.replace("/");
    } catch {
      setPhotoError("保存失败，请稍后再试。");
      setIsSaving(false);
    }
  };

  return (
    <Screen>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backText}>‹</Text>
        </Pressable>
        <View style={styles.headerCopy}>
          <Text style={styles.title}>记录一次</Text>
          <Text style={styles.subtitle}>快速记一下，不用很复杂</Text>
        </View>
      </View>

      <View style={styles.photoCard}>
        <View style={styles.photoText}>
          <View style={styles.titleRow}>
            <Text style={styles.cardTitle}>拍照识别</Text>
            <Text style={styles.safePill}>更省心</Text>
          </View>
          <Text style={styles.cardBody}>拍一张便便照片，AI 帮你识别类型、颜色和状态</Text>
          <Pressable onPress={() => void pickImage()} style={styles.photoButton}>
            <Text style={styles.photoButtonText}>拍照识别</Text>
          </Pressable>
          <Text style={styles.privacyHint}>照片仅用于识别，可选择不保存</Text>
        </View>
        <View style={styles.photoArt}>
          {photoLocalUri ? <Image source={{ uri: photoLocalUri }} style={styles.photoPreview} /> : <View style={styles.cameraArt} />}
        </View>
      </View>

      <Pressable onPress={() => setPrivacyAccepted((value) => !value)} style={styles.retentionRow}>
        <View style={styles.shield} />
        <Text style={styles.retentionText}>识别后不保存照片</Text>
        <View style={[styles.switchTrack, privacyAccepted && styles.switchTrackActive]}>
          <View style={[styles.switchThumb, privacyAccepted && styles.switchThumbActive]} />
        </View>
      </Pressable>

      {photoLocalUri ? (
        <View style={styles.card}>
          <View style={styles.titleRow}>
            <Text style={styles.cardTitle}>AI 识别结果</Text>
            <Pressable onPress={() => void runPhotoAnalysis()} style={styles.analyzeButton}>
              <Text style={styles.analyzeText}>{isAnalyzing ? "识别中" : "重新识别"}</Text>
            </Pressable>
          </View>
          {analysisExplanation ? <Text style={styles.analysisBox}>{analysisExplanation}</Text> : <Text style={styles.cardBody}>点击重新识别后，会自动填入下方类型与颜色。</Text>}
          <View style={styles.optionGrid}>
            {retentionOptions.map((item) => (
              <Pressable
                key={item.value}
                onPress={() => setPhotoRetention(item.value)}
                style={[styles.choice, photoRetention === item.value && styles.choiceActive]}
              >
                <Text style={[styles.choiceText, photoRetention === item.value && styles.choiceTextActive]}>{item.label}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      ) : null}

      <View style={styles.card}>
        <View style={styles.titleRow}>
          <Text style={styles.cardTitle}>手动记录</Text>
          <Text style={styles.cardBody}>手动选择信息，快速完成记录</Text>
        </View>

        <View style={styles.formBlock}>
          <View style={styles.fieldHeader}>
            <Text style={styles.label}>便便类型</Text>
            <Text style={styles.hint}>Bristol 分型</Text>
          </View>
          <View style={styles.bristolRow}>
            {BRISTOL_TYPES.map((item) => (
              <Pressable
                key={item.value}
                onPress={() => setBristolType(item.value)}
                style={[styles.bristolOption, bristolType === item.value && styles.bristolActive]}
              >
                <Text style={styles.stoolShape}>{item.value <= 2 ? "•••" : item.value <= 5 ? "━━" : "⋯"}</Text>
                <Text style={[styles.bristolText, bristolType === item.value && styles.choiceTextActive]}>{item.value}型</Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.formBlock}>
          <Text style={styles.label}>颜色</Text>
          <View style={styles.optionGrid}>
            {colorOptions.map((item) => (
              <Pressable key={item} onPress={() => setColor(item)} style={[styles.choice, color === item && styles.choiceActive]}>
                <Text style={[styles.choiceText, color === item && styles.choiceTextActive]}>{item}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.formBlock}>
          <Text style={styles.label}>状态倾向</Text>
          <View style={styles.optionGrid}>
            {tendencyOptions.map((item) => {
              const active = item === (bristolType <= 2 ? "稍干" : bristolType >= 6 ? "偏稀" : "正常");
              return (
                <View key={item} style={[styles.choice, active && styles.choiceActive]}>
                  <Text style={[styles.choiceText, active && styles.choiceTextActive]}>{item}</Text>
                </View>
              );
            })}
          </View>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>◷ 时间</Text>
          <Text style={styles.infoValue}>{new Date().toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" })} ›</Text>
        </View>

        <View style={styles.formBlock}>
          <Text style={styles.infoLabel}>▱ 备注</Text>
          <TextInput
            multiline
            maxLength={120}
            onChangeText={setNotes}
            placeholder="备注一下今天的感受或情况（选填）"
            placeholderTextColor={colors.subtle}
            style={styles.input}
            value={notes}
          />
          <Text style={styles.count}>{notes.length}/120</Text>
        </View>

        <View style={styles.formBlock}>
          <Text style={styles.label}>今天可能相关</Text>
          <View style={styles.habitRow}>
            {habitOptions.map((item) => (
              <Pressable key={item} onPress={() => toggleHabit(item)} style={[styles.habit, habits.includes(item) && styles.habitActive]}>
                <Text style={[styles.habitText, habits.includes(item) && styles.habitTextActive]}>{item}</Text>
              </Pressable>
            ))}
          </View>
          <Text style={styles.hint}>选择可能相关的生活习惯，帮助你更好了解自己</Text>
        </View>
      </View>

      {photoError ? <Text style={styles.error}>{photoError}</Text> : null}

      <Pressable onPress={() => void save()} style={styles.saveButton}>
        <Text style={styles.saveText}>{isSaving ? "保存中" : "保存记录"}</Text>
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
  },
  backButton: {
    left: 0,
    position: "absolute",
  },
  backText: {
    color: colors.text,
    fontSize: 42,
    fontWeight: "500",
  },
  headerCopy: {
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
  photoCard: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    flexDirection: "row",
    gap: spacing.lg,
    padding: spacing.lg,
    shadowColor: colors.shadow,
    shadowOpacity: 0.16,
    shadowRadius: 16,
  },
  photoText: {
    flex: 1,
    gap: spacing.md,
  },
  titleRow: {
    alignItems: "center",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  cardTitle: {
    color: colors.text,
    fontSize: 20,
    fontWeight: "900",
  },
  safePill: {
    backgroundColor: colors.primaryMuted,
    borderRadius: 999,
    color: colors.primaryDark,
    fontSize: 13,
    fontWeight: "800",
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  cardBody: {
    color: colors.muted,
    flexShrink: 1,
    fontSize: 14,
    lineHeight: 21,
  },
  photoButton: {
    alignItems: "center",
    backgroundColor: colors.primary,
    borderRadius: 999,
    paddingVertical: spacing.md,
  },
  photoButtonText: {
    color: colors.surface,
    fontSize: 17,
    fontWeight: "900",
  },
  privacyHint: {
    color: colors.subtle,
    fontSize: 12,
  },
  photoArt: {
    alignItems: "center",
    backgroundColor: colors.primaryMuted,
    borderRadius: 16,
    height: 132,
    justifyContent: "center",
    width: 132,
  },
  cameraArt: {
    borderColor: colors.primary,
    borderRadius: 14,
    borderWidth: 2,
    height: 52,
    width: 64,
  },
  photoPreview: {
    borderRadius: 16,
    height: "100%",
    width: "100%",
  },
  retentionRow: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderRadius: 18,
    flexDirection: "row",
    gap: spacing.md,
    padding: spacing.lg,
  },
  shield: {
    borderColor: colors.primary,
    borderRadius: 10,
    borderWidth: 2,
    height: 24,
    width: 20,
  },
  retentionText: {
    color: colors.text,
    flex: 1,
    fontSize: 17,
    fontWeight: "800",
  },
  switchTrack: {
    backgroundColor: "#E2E2E2",
    borderRadius: 999,
    height: 34,
    padding: 3,
    width: 60,
  },
  switchTrackActive: {
    backgroundColor: colors.primary,
  },
  switchThumb: {
    backgroundColor: colors.surface,
    borderRadius: 999,
    height: 28,
    width: 28,
  },
  switchThumbActive: {
    marginLeft: 26,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    gap: spacing.lg,
    padding: spacing.lg,
    shadowColor: colors.shadow,
    shadowOpacity: 0.12,
    shadowRadius: 14,
  },
  analyzeButton: {
    backgroundColor: colors.primaryMuted,
    borderRadius: 999,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  analyzeText: {
    color: colors.primaryDark,
    fontSize: 13,
    fontWeight: "800",
  },
  analysisBox: {
    backgroundColor: colors.primaryMuted,
    borderRadius: 12,
    color: colors.text,
    fontSize: 14,
    lineHeight: 22,
    padding: spacing.md,
  },
  formBlock: {
    gap: spacing.md,
  },
  fieldHeader: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.sm,
  },
  label: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "900",
  },
  hint: {
    color: colors.muted,
    fontSize: 13,
  },
  bristolRow: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  bristolOption: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 12,
    borderWidth: 1,
    flex: 1,
    gap: spacing.xs,
    minHeight: 86,
    paddingVertical: spacing.sm,
  },
  bristolActive: {
    backgroundColor: colors.primaryMuted,
    borderColor: colors.primary,
  },
  stoolShape: {
    color: colors.brown,
    fontSize: 16,
    fontWeight: "900",
  },
  bristolText: {
    color: colors.text,
    fontSize: 12,
    fontWeight: "800",
  },
  optionGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.md,
  },
  choice: {
    alignItems: "center",
    backgroundColor: "#FBFAF7",
    borderColor: colors.border,
    borderRadius: 12,
    borderWidth: 1,
    flexGrow: 1,
    minWidth: 132,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  choiceActive: {
    backgroundColor: colors.primaryMuted,
    borderColor: colors.primary,
  },
  choiceText: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "800",
  },
  choiceTextActive: {
    color: colors.primaryDark,
  },
  infoRow: {
    alignItems: "center",
    borderTopColor: "#EFEAE1",
    borderTopWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: spacing.md,
  },
  infoLabel: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "900",
  },
  infoValue: {
    color: colors.text,
    fontSize: 16,
  },
  input: {
    backgroundColor: "#FBFAF7",
    borderColor: colors.border,
    borderRadius: 14,
    borderWidth: 1,
    color: colors.text,
    fontSize: 15,
    minHeight: 96,
    padding: spacing.lg,
    textAlignVertical: "top",
  },
  count: {
    color: colors.subtle,
    fontSize: 12,
    textAlign: "right",
  },
  habitRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  habit: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  habitActive: {
    backgroundColor: colors.primaryMuted,
    borderColor: colors.primary,
  },
  habitText: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "700",
  },
  habitTextActive: {
    color: colors.primaryDark,
  },
  error: {
    color: colors.danger,
    fontSize: 14,
  },
  saveButton: {
    alignItems: "center",
    backgroundColor: colors.primary,
    borderRadius: 999,
    paddingVertical: spacing.lg,
    shadowColor: colors.primary,
    shadowOpacity: 0.25,
    shadowRadius: 14,
  },
  saveText: {
    color: colors.surface,
    fontSize: 22,
    fontWeight: "900",
  },
});
