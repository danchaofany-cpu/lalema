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

const colorOptions = ["棕色", "深棕", "偏黄", "偏绿", "偏黑", "偏红"];
const habitOptions: HabitTag[] = ["饮水充足", "饮水较少", "辛辣", "油腻", "蔬果", "运动", "熬夜", "压力"];
const retentionOptions: Array<{ value: PhotoRetention; label: string }> = [
  { value: "no_upload", label: "只本机保存" },
  { value: "delete_after_analysis", label: "上传识别后删除" },
  { value: "keep_for_history", label: "保留到历史" },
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
  const [mode, setMode] = useState<"manual" | "photo">("manual");
  const [bristolType, setBristolType] = useState<BristolType>(4);
  const [color, setColor] = useState("棕色");
  const [notes, setNotes] = useState("");
  const [habits, setHabits] = useState<HabitTag[]>([]);
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [photoLocalUri, setPhotoLocalUri] = useState<string | null>(null);
  const [photoRetention, setPhotoRetention] = useState<PhotoRetention>("no_upload");
  const [isSaving, setIsSaving] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisExplanation, setAnalysisExplanation] = useState("");
  const [analysisResult, setAnalysisResult] = useState<VisionAnalyzeResult | null>(null);
  const [uploadAccepted, setUploadAccepted] = useState(false);
  const [photoRemoteKey, setPhotoRemoteKey] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState("");

  const toggleHabit = (habit: HabitTag) => {
    setHabits((current) => (current.includes(habit) ? current.filter((item) => item !== habit) : [...current, habit]));
  };

  const pickImage = async (source: "camera" | "library") => {
    setPhotoError("");

    if (!privacyAccepted) {
      setPhotoError("请先确认照片隐私说明。");
      return;
    }

    const permission =
      source === "camera"
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      setPhotoError(source === "camera" ? "需要相机权限才能拍照记录。" : "需要相册权限才能选择照片。");
      return;
    }

    const result =
      source === "camera"
        ? await ImagePicker.launchCameraAsync({
            allowsEditing: false,
            quality: 0.8,
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
          })
        : await ImagePicker.launchImageLibraryAsync({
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

    if (mode === "photo") {
      if (!photoLocalUri) {
        setPhotoError("请先拍照或选择一张照片。");
        return;
      }

      try {
        setIsSaving(true);
        const storedPhotoUri = photoRetention === "keep_for_history" ? await persistPhotoToAppStorage(photoLocalUri) : photoLocalUri;
      addPhotoRecord({
        ...payload,
          photoLocalUri: storedPhotoUri,
          photoRemoteKey,
          photoRetention,
          confidence: analysisResult?.confidence,
          aiExplanation: analysisResult?.explanation,
        });
      } catch {
        setPhotoError("照片保存失败，请重新选择照片后再试。");
        setIsSaving(false);
        return;
      }
    } else {
      addManualRecord(payload);
    }

    router.replace("/");
  };

  const runMockAnalysis = async () => {
    if (!photoLocalUri) {
      setPhotoError("请先拍照或选择一张照片。");
      return;
    }

    setPhotoError("");
    setIsAnalyzing(true);

    try {
      if (!uploadAccepted) {
        setPhotoError("请先确认上传授权，再进行 Mock 识别。");
        return;
      }

      const result = await analyzeUploadedPhoto(photoLocalUri);
      setBristolType(result.bristolType);
      setColor(result.color);
      setAnalysisExplanation(result.explanation);
      setAnalysisResult(result);
      setPhotoRemoteKey(result.photoRemoteKey);
    } catch {
      setPhotoError("Mock 识别服务暂不可用。请确认 API 已启动，并配置 EXPO_PUBLIC_API_BASE_URL。");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <Screen>
      <View>
        <Text style={styles.title}>记录一次</Text>
        <Text style={styles.subtitle}>可以手动记录，也可以先把照片保存在本机。Mock 识别只用于开发调试。</Text>
      </View>

      <View style={styles.segment}>
        <Pressable onPress={() => setMode("manual")} style={[styles.segmentButton, mode === "manual" && styles.segmentActive]}>
          <Text style={[styles.segmentText, mode === "manual" && styles.segmentTextActive]}>手动</Text>
        </Pressable>
        <Pressable onPress={() => setMode("photo")} style={[styles.segmentButton, mode === "photo" && styles.segmentActive]}>
          <Text style={[styles.segmentText, mode === "photo" && styles.segmentTextActive]}>拍照</Text>
        </Pressable>
      </View>

      {mode === "photo" ? (
        <View style={styles.section}>
          <Text style={styles.label}>照片隐私</Text>
          <Pressable onPress={() => setPrivacyAccepted((value) => !value)} style={styles.privacyBox}>
            <View style={[styles.checkbox, privacyAccepted && styles.checkboxActive]}>
              {privacyAccepted ? <Text style={styles.checkmark}>✓</Text> : null}
            </View>
            <Text style={styles.privacyText}>
              我理解照片当前只用于本机记录。点击 Mock 识别时只会发送本地 URI 做开发调试，不上传图片文件。
            </Text>
          </Pressable>

          <Pressable onPress={() => setUploadAccepted((value) => !value)} style={styles.privacyBox}>
            <View style={[styles.checkbox, uploadAccepted && styles.checkboxActive]}>
              {uploadAccepted ? <Text style={styles.checkmark}>✓</Text> : null}
            </View>
            <Text style={styles.privacyText}>
              我同意将本次照片上传到本地开发 API 做 Mock 识别。当前仅用于调试，真实模型和云存储尚未接入。
            </Text>
          </Pressable>

          <View style={styles.photoActions}>
            <Pressable onPress={() => void pickImage("camera")} style={styles.secondaryButton}>
              <Text style={styles.secondaryText}>拍照</Text>
            </Pressable>
            <Pressable onPress={() => void pickImage("library")} style={styles.secondaryButton}>
              <Text style={styles.secondaryText}>从相册选择</Text>
            </Pressable>
          </View>

          {photoError ? <Text style={styles.error}>{photoError}</Text> : null}
          {photoLocalUri ? <Image source={{ uri: photoLocalUri }} style={styles.preview} /> : null}
          {photoLocalUri ? (
            <Pressable onPress={() => void runMockAnalysis()} style={styles.secondaryButton}>
              <Text style={styles.secondaryText}>{isAnalyzing ? "识别中..." : "AI 初步识别（Mock）"}</Text>
            </Pressable>
          ) : null}
          {analysisExplanation ? <Text style={styles.analysisBox}>{analysisExplanation}</Text> : null}

          <Text style={styles.label}>原图保留策略</Text>
          <View style={styles.grid}>
            {retentionOptions.map((item) => (
              <Pressable
                key={item.value}
                onPress={() => setPhotoRetention(item.value)}
                style={[styles.option, photoRetention === item.value && styles.optionActive]}
              >
                <Text style={[styles.optionText, photoRetention === item.value && styles.optionTextActive]}>{item.label}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      ) : null}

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

      <Pressable onPress={() => void save()} style={styles.saveButton}>
        <Text style={styles.saveText}>{isSaving ? "保存中..." : "保存记录"}</Text>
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
  segment: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    padding: spacing.xs,
  },
  segmentButton: {
    alignItems: "center",
    borderRadius: 6,
    flex: 1,
    paddingVertical: spacing.md,
  },
  segmentActive: {
    backgroundColor: colors.primary,
  },
  segmentText: {
    color: colors.muted,
    fontSize: 15,
    fontWeight: "800",
  },
  segmentTextActive: {
    color: colors.surface,
  },
  privacyBox: {
    alignItems: "flex-start",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    gap: spacing.md,
    padding: spacing.lg,
  },
  checkbox: {
    alignItems: "center",
    borderColor: colors.border,
    borderRadius: 4,
    borderWidth: 1,
    height: 22,
    justifyContent: "center",
    width: 22,
  },
  checkboxActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  checkmark: {
    color: colors.surface,
    fontSize: 14,
    fontWeight: "800",
  },
  privacyText: {
    color: colors.text,
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
  photoActions: {
    flexDirection: "row",
    gap: spacing.md,
  },
  secondaryButton: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.primary,
    borderRadius: 8,
    borderWidth: 1,
    flex: 1,
    padding: spacing.md,
  },
  secondaryText: {
    color: colors.primary,
    fontSize: 15,
    fontWeight: "800",
  },
  error: {
    color: colors.danger,
    fontSize: 14,
  },
  preview: {
    aspectRatio: 1,
    backgroundColor: colors.border,
    borderRadius: 8,
    width: "100%",
  },
  analysisBox: {
    backgroundColor: colors.primaryMuted,
    borderRadius: 8,
    color: colors.text,
    fontSize: 14,
    lineHeight: 20,
    padding: spacing.lg,
  },
});
