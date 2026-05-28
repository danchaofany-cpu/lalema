import type { BristolType, HabitTag, PhotoRetention, StoolTendency, VisionAnalyzeResult } from "@lalema/shared";
import { BRISTOL_TYPES } from "@lalema/shared";
import { Directory, File, Paths } from "expo-file-system";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { Camera, Check, Clock3, NotebookPen, ShieldCheck } from "lucide-react-native";
import { useState } from "react";
import { Image, Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { analyzeUploadedPhoto } from "../src/api/visionClient";
import { Screen } from "../src/components/Screen";
import { useRecordsStore } from "../src/store/recordsStore";
import { colors, radii, spacing } from "../src/theme";

const colorOptions = ["黄色", "黄褐色", "深棕色", "偏绿"];
const tendencyOptions: StoolTendency[] = ["正常", "偏干", "偏稀", "需留意"];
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

const needsManualReview = (result: VisionAnalyzeResult | null) => {
  if (!result) {
    return true;
  }

  const explanation = result.explanation.toLowerCase();
  return result.failureReason !== "none"
    || !result.targetMatched
    || result.confidence < 0.35
    || result.color.includes("待确认")
    || result.warnings.length > 0
    || explanation.includes("无法识别")
    || explanation.includes("不可用")
    || explanation.includes("手动确认");
};

const qualityIssueLabels: Record<string, string> = {
  blur: "画面模糊",
  too_dark: "光线太暗",
  too_far: "距离太远",
  blocked: "主体被遮挡",
  overexposed: "画面过曝",
  low_resolution: "清晰度不足",
  unknown: "画面质量不足",
};

const describePhotoAnalysis = (result: VisionAnalyzeResult) => {
  if (result.failureReason === "service_unavailable") {
    return "AI 识别服务暂不可用。你仍然可以手动选择信息并保存。";
  }
  if (result.failureReason === "wrong_subject" || !result.targetMatched) {
    return `AI 已识别图片主体：${result.detectedSubject || "非目标内容"}。这不是排便记录目标，请重新拍摄或手动确认。`;
  }
  if (result.failureReason === "low_quality") {
    const issues = (result.qualityIssues ?? []).map((issue) => qualityIssueLabels[issue] ?? issue).join("、") || "画面质量不足";
    return `AI 识别到：${result.detectedSubject || "疑似目标内容"}，但${issues}，无法可靠判断类型。`;
  }
  return result.explanation;
};

export default function RecordScreen() {
  const router = useRouter();
  const addManualRecord = useRecordsStore((state) => state.addManualRecord);
  const addPhotoRecord = useRecordsStore((state) => state.addPhotoRecord);
  const [bristolType, setBristolType] = useState<BristolType>(4);
  const [color, setColor] = useState("黄褐色");
  const [tendency, setTendency] = useState<StoolTendency>("正常");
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
  const [photoNotice, setPhotoNotice] = useState("");

  const toggleHabit = (habit: HabitTag) => {
    setHabits((current) => (current.includes(habit) ? current.filter((item) => item !== habit) : [...current, habit]));
  };

  const pickImage = async () => {
    setPhotoError("");
    setPhotoNotice("");

    if (!privacyAccepted) {
      setPhotoError("请先打开“识别后不保存照片”确认开关，再使用拍照辅助。你也可以直接手动记录。");
      return;
    }

    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        setPhotoError(permission.canAskAgain ? "需要相机权限才能拍照识别。你仍然可以继续手动记录。" : "相机权限已被拒绝，请在系统设置中开启；现在仍可手动记录。");
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: false,
        quality: 0.8,
        mediaTypes: "images",
      });

      if (!result.canceled) {
        setSelectedPhoto(result.assets[0]?.uri ?? null);
      }
    } catch {
      setPhotoError("无法打开相机。你可以从相册选择照片，或继续手动记录。");
    }
  };

  const chooseImage = async () => {
    setPhotoError("");
    setPhotoNotice("");

    if (!privacyAccepted) {
      setPhotoError("请先打开“识别后不保存照片”确认开关，再使用照片辅助。你也可以直接手动记录。");
      return;
    }

    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        setPhotoError(permission.canAskAgain ? "需要相册权限才能选择照片。你仍然可以继续手动记录。" : "相册权限已被拒绝，请在系统设置中开启；现在仍可手动记录。");
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        allowsEditing: false,
        quality: 0.8,
        mediaTypes: "images",
      });

      if (!result.canceled) {
        setSelectedPhoto(result.assets[0]?.uri ?? null);
      }
    } catch {
      setPhotoError("无法打开相册。你仍然可以继续手动记录。");
    }
  };

  const setSelectedPhoto = (uri: string | null) => {
    if (!uri) {
      setPhotoError("没有读取到照片，请重新选择，或继续手动记录。");
      return;
    }
    setPhotoLocalUri(uri);
    setPhotoRemoteKey(null);
    setAnalysisExplanation("");
    setAnalysisResult(null);
    setPhotoNotice("照片已准备好。可以点击“开始识别”，也可以直接手动调整后保存。");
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
      setAnalysisExplanation(result.explanation);
      setAnalysisResult(result);
      setPhotoRemoteKey(result.photoRemoteKey);
      if (needsManualReview(result)) {
        setPhotoNotice(describePhotoAnalysis(result));
        return;
      }
      setBristolType(result.bristolType);
      setColor(result.color);
      setTendency(result.tendency);
      setPhotoNotice("识别完成。请按实际观察确认下方信息后保存。");
    } catch (error) {
      const message = error instanceof Error && error.message.includes("not configured")
        ? "AI 识别服务还没有配置完成。你仍然可以手动选择信息并保存。"
        : "AI 识别服务暂不可用。你仍然可以手动选择信息并保存。";
      setPhotoError(message);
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
      tendency,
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
        <Pressable accessibilityLabel="返回今日" accessibilityRole="button" hitSlop={10} onPress={() => router.replace("/")} style={styles.backButton}>
          <Text style={styles.backText}>‹</Text>
        </Pressable>
        <View style={styles.headerCopy}>
          <Text style={styles.title}>记一下</Text>
          <Text style={styles.subtitle}>顺手记录身体信号</Text>
        </View>
      </View>

      <View style={styles.photoCard}>
        <View style={styles.photoText}>
          <View style={styles.titleRow}>
            <Text style={styles.cardTitle}>拍照识别</Text>
            <Text style={styles.safePill}>更省心</Text>
          </View>
          <Text style={styles.cardBody}>拍照辅助填写类型、颜色和状态，保存前都可以自己调整。</Text>
          <Pressable onPress={() => void pickImage()} style={[styles.photoButton, !privacyAccepted && styles.disabledButton]}>
            <Camera color={colors.surfacePure} size={20} strokeWidth={2.6} />
            <Text style={styles.photoButtonText}>拍照识别</Text>
          </Pressable>
          <Pressable onPress={() => void chooseImage()} style={[styles.albumButton, !privacyAccepted && styles.disabledButton]}>
            <Text style={styles.albumButtonText}>从相册选择</Text>
          </Pressable>
          <Text style={styles.privacyHint}>照片仅用于识别，可选择不保存</Text>
        </View>
        <View style={styles.photoArt}>
          {photoLocalUri ? <Image source={{ uri: photoLocalUri }} style={styles.photoPreview} /> : <Camera color={colors.primary} size={42} strokeWidth={2.2} />}
        </View>
      </View>

      <Pressable onPress={() => setPrivacyAccepted((value) => !value)} style={styles.retentionRow}>
        <View style={styles.retentionIcon}>
          <ShieldCheck color={colors.primary} size={24} strokeWidth={2.4} />
        </View>
        <Text style={styles.retentionText}>识别后不保存照片</Text>
        <View style={[styles.switchTrack, privacyAccepted && styles.switchTrackActive]}>
          <View style={[styles.switchThumb, privacyAccepted && styles.switchThumbActive]} />
        </View>
      </Pressable>

      {photoNotice ? <Text style={styles.noticeText}>{photoNotice}</Text> : null}
      {photoError ? <Text style={styles.error}>{photoError}</Text> : null}

      {photoLocalUri ? (
        <View style={styles.card}>
          <View style={styles.titleRow}>
            <Text style={styles.cardTitle}>AI 识别结果</Text>
            <Pressable disabled={isAnalyzing} onPress={() => void runPhotoAnalysis()} style={[styles.analyzeButton, isAnalyzing && styles.disabledButton]}>
              <Text style={styles.analyzeText}>{isAnalyzing ? "识别中" : analysisResult ? "重新识别" : "开始识别"}</Text>
            </Pressable>
          </View>
          {analysisExplanation ? <Text style={styles.analysisBox}>{analysisExplanation}</Text> : <Text style={styles.cardBody}>点击开始识别后，会自动填入下方类型、颜色和状态。结果保存前都可以修改。</Text>}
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
            <Text style={styles.label}>Bristol 类型</Text>
            <Text style={styles.hint}>选择最接近的一种</Text>
          </View>
          <View style={styles.bristolRow}>
            {BRISTOL_TYPES.map((item) => (
              <Pressable
                key={item.value}
                onPress={() => {
                  setBristolType(item.value);
                  setTendency(item.tendency);
                }}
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
            {tendencyOptions.map((item) => (
              <Pressable key={item} onPress={() => setTendency(item)} style={[styles.choice, tendency === item && styles.choiceActive]}>
                <Text style={[styles.choiceText, tendency === item && styles.choiceTextActive]}>{item}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.infoRow}>
          <View style={styles.inlineLabel}>
            <Clock3 color={colors.primary} size={20} strokeWidth={2.5} />
            <Text style={styles.infoLabel}>时间</Text>
          </View>
          <Text style={styles.infoValue}>{new Date().toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" })} ›</Text>
        </View>

        <View style={styles.formBlock}>
          <View style={styles.inlineLabel}>
            <NotebookPen color={colors.primary} size={20} strokeWidth={2.5} />
            <Text style={styles.infoLabel}>备注</Text>
          </View>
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
          <Text style={styles.hint}>选择可能相关的生活习惯，后续趋势会更容易看懂。</Text>
        </View>
      </View>

      <Pressable disabled={isSaving} onPress={() => void save()} style={[styles.saveButton, isSaving && styles.disabledButton]}>
        <Check color={colors.surfacePure} size={23} strokeWidth={3} />
        <Text style={styles.saveText}>{isSaving ? "保存中" : "保存记录"}</Text>
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "flex-start",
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
  backText: {
    color: colors.text,
    fontSize: 38,
    fontWeight: "500",
    lineHeight: 42,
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
    marginTop: spacing.xs,
  },
  photoCard: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.card,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    gap: spacing.md,
    overflow: "hidden",
    padding: spacing.lg,
    shadowColor: colors.shadow,
    shadowOpacity: 0.1,
    shadowRadius: 18,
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
    borderRadius: radii.pill,
    flexDirection: "row",
    gap: spacing.sm,
    justifyContent: "center",
    paddingVertical: spacing.md,
  },
  photoButtonText: {
    color: colors.surface,
    fontSize: 17,
    fontWeight: "900",
  },
  albumButton: {
    alignItems: "center",
    backgroundColor: colors.primaryMuted,
    borderRadius: radii.pill,
    paddingVertical: spacing.md,
  },
  albumButtonText: {
    color: colors.primaryDark,
    fontSize: 15,
    fontWeight: "900",
  },
  privacyHint: {
    color: colors.subtle,
    fontSize: 12,
  },
  photoArt: {
    alignItems: "center",
    backgroundColor: colors.primaryMuted,
    borderRadius: 22,
    height: 112,
    justifyContent: "center",
    width: 108,
  },
  photoPreview: {
    borderRadius: 16,
    height: "100%",
    width: "100%",
  },
  retentionRow: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.card,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    gap: spacing.md,
    padding: spacing.md,
  },
  retentionIcon: {
    alignItems: "center",
    backgroundColor: colors.primaryMuted,
    borderRadius: 20,
    height: 40,
    justifyContent: "center",
    width: 40,
  },
  retentionText: {
    color: colors.text,
    flex: 1,
    fontSize: 15,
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
    borderColor: colors.border,
    borderRadius: radii.card,
    borderWidth: StyleSheet.hairlineWidth,
    gap: spacing.lg,
    padding: spacing.lg,
    shadowColor: colors.shadow,
    shadowOpacity: 0.08,
    shadowRadius: 16,
  },
  analyzeButton: {
    backgroundColor: colors.primaryMuted,
    borderRadius: 999,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  disabledButton: {
    opacity: 0.65,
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
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  bristolOption: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 12,
    borderWidth: 1,
    flexBasis: "30%",
    flexGrow: 1,
    gap: spacing.xs,
    minHeight: 74,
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
    gap: spacing.sm,
  },
  choice: {
    alignItems: "center",
    backgroundColor: "#FBFAF7",
    borderColor: colors.border,
    borderRadius: 12,
    borderWidth: 1,
    flexBasis: "47%",
    flexGrow: 1,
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
  inlineLabel: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.sm,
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
    paddingHorizontal: spacing.lg,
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
    backgroundColor: "#FFF1EF",
    borderColor: "#F4C8C1",
    borderRadius: radii.md,
    borderWidth: StyleSheet.hairlineWidth,
    color: colors.danger,
    fontSize: 14,
    fontWeight: "800",
    lineHeight: 21,
    padding: spacing.md,
  },
  noticeText: {
    backgroundColor: colors.primaryMuted,
    borderColor: "#D7EECF",
    borderRadius: radii.md,
    borderWidth: StyleSheet.hairlineWidth,
    color: colors.primaryDark,
    fontSize: 14,
    fontWeight: "800",
    lineHeight: 21,
    padding: spacing.md,
  },
  saveButton: {
    alignItems: "center",
    backgroundColor: colors.primary,
    borderRadius: radii.pill,
    flexDirection: "row",
    gap: spacing.sm,
    justifyContent: "center",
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
