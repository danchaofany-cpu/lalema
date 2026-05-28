import { type Href, useRouter } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { createMockVisionAnalysis, type DailyCopyResponse, type VisionAnalyzeResult } from "@lalema/shared";
import LottieView from "lottie-react-native";
import { Camera, Edit3, ImagePlus, Smile, X } from "lucide-react-native";
import { useEffect, useMemo, useRef, useState } from "react";
import { ActivityIndicator, Animated, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { fetchDailyCopy } from "../src/api/aiClient";
import { analyzeUploadedPhoto } from "../src/api/visionClient";
import { BottomSheetModal } from "../src/components/BottomSheetModal";
import { HistorySheet } from "../src/components/HistorySheet";
import { RecordSheet } from "../src/components/RecordSheet";
import { TimerCard } from "../src/components/TimerCard";
import { Card } from "../src/components/ui";
import { useRecordsStore } from "../src/store/recordsStore";
import { colors, spacing } from "../src/theme";

const weekdays = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];

const formatDate = (date = new Date()) => `${date.getMonth() + 1}月${date.getDate()}日`;
const formatTime = (value: string) => new Date(value).toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" });
const isSameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();
const loadingAnimation = require("../assets/loading/pacman-loading.json");
const waitForStatusPaint = () =>
  new Promise<void>((resolve) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setTimeout(resolve, 120);
      });
    });
  });
const waitForProcessingOverlay = () =>
  new Promise<void>((resolve) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setTimeout(resolve, 260);
      });
    });
  });

export default function HomeScreen() {
  const router = useRouter();
  const allRecords = useRecordsStore((state) => state.records);
  const records = useMemo(() => allRecords.filter((record) => record.deletedAt === null), [allRecords]);
  const today = new Date();
  const todayRecords = useMemo(() => records.filter((record) => isSameDay(new Date(record.recordedAt), today)).slice(0, 3), [records, today]);
  const [recordSheetVisible, setRecordSheetVisible] = useState(false);
  const [aiPrefill, setAiPrefill] = useState(false);
  const [scannerVisible, setScannerVisible] = useState(false);
  const [historyVisible, setHistoryVisible] = useState(false);
  const [selectedHistoryRecordId, setSelectedHistoryRecordId] = useState<string | null>(null);
  const [photoChoiceVisible, setPhotoChoiceVisible] = useState(false);
  const [photoError, setPhotoError] = useState("");
  const [isPickingPhoto, setIsPickingPhoto] = useState(false);
  const [photoPickStatus, setPhotoPickStatus] = useState("正在打开...");
  const [selectedPhotoUri, setSelectedPhotoUri] = useState<string | null>(null);
  const [visionResult, setVisionResult] = useState<VisionAnalyzeResult | null>(null);
  const [scannerCopy, setScannerCopy] = useState({
    message: "正在提取图像特征，请稍候",
    title: "AI 分析中...",
  });
  const [dailyCopy, setDailyCopy] = useState<DailyCopyResponse | null>(null);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerDuration, setTimerDuration] = useState<number | null>(null);
  const depth = useRef(new Animated.Value(0)).current;

  const setDepth = (active: boolean) => {
    Animated.timing(depth, {
      duration: 420,
      toValue: active ? 1 : 0,
      useNativeDriver: true,
    }).start();
  };

  useEffect(() => {
    let active = true;
    fetchDailyCopy()
      .then((copy) => {
        if (active) {
          setDailyCopy(copy);
        }
      })
      .catch(() => {
        if (active) {
          setDailyCopy(null);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const openManualSheet = (durationSeconds: number | null = null) => {
    setAiPrefill(false);
    setTimerDuration(durationSeconds);
    setVisionResult(null);
    setSelectedPhotoUri(null);
    setRecordSheetVisible(true);
    setDepth(true);
  };

  const openHistorySheet = (recordId: string | null = null) => {
    setSelectedHistoryRecordId(recordId);
    setHistoryVisible(true);
    setDepth(true);
  };

  const closeHistorySheet = () => {
    setHistoryVisible(false);
    setSelectedHistoryRecordId(null);
    setDepth(timerRunning || recordSheetVisible || scannerVisible || photoChoiceVisible);
  };

  const closeRecordSheet = () => {
    setRecordSheetVisible(false);
    setTimerDuration(null);
    setSelectedPhotoUri(null);
    setVisionResult(null);
    setDepth(timerRunning);
  };

  const closePhotoChoice = () => {
    setPhotoChoiceVisible(false);
    setPhotoError("");
    setIsPickingPhoto(false);
    setDepth(timerRunning || recordSheetVisible || scannerVisible);
  };

  const openPhotoChoice = () => {
    setPhotoError("");
    setIsPickingPhoto(false);
    setPhotoChoiceVisible(true);
    setDepth(true);
  };

  const startAiFlow = async (photoUri: string) => {
    const recordId = `photo_${Date.now()}`;
    setSelectedPhotoUri(photoUri);
    setPhotoChoiceVisible(false);
    setScannerCopy({
      message: "正在压缩并上传照片，保存前你仍然可以手动确认。",
      title: "正在识别照片...",
    });
    setScannerVisible(true);
    setDepth(true);
    await waitForProcessingOverlay();

    try {
      const result = await analyzeUploadedPhoto(photoUri, {
        recordId,
      });
      setScannerVisible(false);
      setVisionResult(result);
      setAiPrefill(true);
      setTimerDuration(null);
      setRecordSheetVisible(true);
    } catch {
      const fallback = createMockVisionAnalysis({ photoLocalUri: photoUri, recordId });
      setScannerVisible(false);
      setVisionResult({
        ...fallback,
        confidence: 0,
        explanation: "AI 识别服务暂不可用。已先进入确认页，请手动选择类型、颜色和状态后保存。",
      });
      setAiPrefill(true);
      setTimerDuration(null);
      setRecordSheetVisible(true);
      setPhotoError("");
    }
  };

  const choosePhoto = async (source: "camera" | "library") => {
    if (isPickingPhoto) {
      return;
    }

    setPhotoError("");
    setIsPickingPhoto(true);
    setPhotoPickStatus(source === "camera" ? "正在打开系统相机..." : "正在打开相册...");
    await waitForStatusPaint();
    try {
      const permission = source === "camera" && Platform.OS !== "web"
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        setPhotoError(source === "camera" ? "需要相机权限才能拍照辅助。也可以从相册选择。" : "需要相册权限才能上传照片。也可以直接手动记录。");
        return;
      }

      const result = source === "camera" && Platform.OS !== "web"
        ? await ImagePicker.launchCameraAsync({ allowsEditing: false, mediaTypes: "images", quality: 0.82 })
        : await ImagePicker.launchImageLibraryAsync({ allowsEditing: false, mediaTypes: "images", quality: 0.82 });

      if (!result.canceled) {
        const uri = result.assets[0]?.uri;
        if (uri) {
          setPhotoPickStatus("正在读取照片，马上进入识别...");
          await waitForStatusPaint();
          await startAiFlow(uri);
        } else {
          setPhotoError("没有读取到照片，请重新选择，或先手动记录。");
        }
      }
    } catch {
      setPhotoChoiceVisible(true);
      setPhotoError(source === "camera" ? "无法打开相机，请试试从相册选择。" : "无法打开相册，请稍后再试。");
    } finally {
      setIsPickingPhoto(false);
    }
  };

  const onTimerRunningChange = (running: boolean) => {
    setTimerRunning(running);
    setDepth(running || recordSheetVisible || scannerVisible);
  };

  const scale = depth.interpolate({ inputRange: [0, 1], outputRange: [1, 0.96] });
  const translateY = depth.interpolate({ inputRange: [0, 1], outputRange: [0, -4] });

  return (
    <>
      <Animated.View style={[styles.depthWrapper, { transform: [{ scale }, { translateY }] }]}>
        <ScrollView contentContainerStyle={styles.screen} style={styles.scroll} showsVerticalScrollIndicator={false}>
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>今日</Text>
              <Text style={styles.subtitle}>{formatDate(today)} / {weekdays[today.getDay()]}</Text>
            </View>
            <View style={styles.headerRight}>
              <Text style={styles.greeting}>上午好</Text>
              <Text style={styles.headerHint}>{dailyCopy?.home.subtitle ?? "顺手记一下身体信号"}</Text>
              <View style={styles.weekDots}>
                {Array.from({ length: 7 }).map((_, index) => (
                  <View key={index} style={[styles.weekDot, index < Math.min(records.length, 2) && styles.weekDotActive]} />
                ))}
              </View>
            </View>
          </View>

          <View style={styles.actionGrid}>
            <ActionCard
              Icon={Edit3}
              description="特征、饮食与习惯"
              tone="manual"
              title="手动记录"
              onPress={() => openManualSheet()}
            />
            <ActionCard
              Icon={Camera}
              description="AI 预填，本地核对"
              tone="ai"
              title="拍照辅助"
              onPress={openPhotoChoice}
            />
          </View>

          <TimerCard onFinish={openManualSheet} onRunningChange={onTimerRunningChange} />

          <View style={styles.sectionTitle}>
            <Text style={styles.sectionText}>今日回顾</Text>
            <Pressable hitSlop={8} onPress={() => openHistorySheet()}>
              <Text style={styles.sectionAction}>最近记录 ›</Text>
            </Pressable>
          </View>

          <Card style={styles.historyCard}>
            {todayRecords.length ? (
              todayRecords.map((record, index) => (
                <Pressable
                  key={record.id}
                  onPress={() => openHistorySheet(record.id)}
                  style={[styles.historyItem, index < todayRecords.length - 1 && styles.historyItemBorder]}
                >
                  <View style={styles.historyInfo}>
                    <View style={styles.historyMainRow}>
                      <View style={[styles.colorDot, { backgroundColor: record.color.includes("绿") ? "#879A6B" : "#A67C52" }]} />
                      <Text style={styles.historyMainText}>Bristol {record.bristolType}型 · {record.tendency}</Text>
                    </View>
                    <Text style={styles.historyTags}>{record.habits.length ? record.habits.join(" · ") : record.color}</Text>
                  </View>
                  <Text style={styles.historyTime}>{formatTime(record.recordedAt)}</Text>
                </Pressable>
              ))
            ) : (
              <View style={styles.emptyState}>
                <Smile color={colors.primary} size={32} strokeWidth={2.3} />
                <Text style={styles.emptyText}>{dailyCopy?.home.emptyState ?? "今天还没有记录。可以手动记一次，或先开启计时器。"}</Text>
              </View>
            )}
          </Card>
        </ScrollView>
      </Animated.View>

      <PhotoAssistSheet
        error={photoError}
        hint={dailyCopy?.home.photoAssistHint}
        isPicking={isPickingPhoto}
        onClose={closePhotoChoice}
        onPickCamera={() => void choosePhoto("camera")}
        onPickLibrary={() => void choosePhoto("library")}
        pickStatus={photoPickStatus}
        visible={photoChoiceVisible}
      />
      <HistorySheet
        records={records}
        selectedRecordId={selectedHistoryRecordId}
        visible={historyVisible}
        onClose={closeHistorySheet}
        onEditRecord={(record) => {
          setHistoryVisible(false);
          setSelectedHistoryRecordId(null);
          setDepth(timerRunning);
          router.push(`/records/${record.id}` as Href);
        }}
        onSelectRecord={setSelectedHistoryRecordId}
      />
      <PhotoProcessingOverlay message={scannerCopy.message} title={scannerCopy.title} visible={scannerVisible} />
      <RecordSheet aiPrefill={aiPrefill} durationSeconds={timerDuration} onClose={closeRecordSheet} photoLocalUri={selectedPhotoUri} visionResult={visionResult} visible={recordSheetVisible} />
    </>
  );
}

function ActionCard({ Icon, description, onPress, title, tone }: { Icon: typeof Edit3; description: string; onPress: () => void; title: string; tone: "manual" | "ai" }) {
  const scale = useRef(new Animated.Value(1)).current;

  const pressIn = () => {
    Animated.spring(scale, { damping: 10, stiffness: 260, toValue: 0.92, useNativeDriver: true }).start();
  };

  const pressOut = () => {
    Animated.spring(scale, { damping: 9, stiffness: 180, toValue: 1, useNativeDriver: true }).start();
  };

  return (
    <Animated.View style={{ flex: 1, transform: [{ scale }] }}>
      <Pressable onPress={onPress} onPressIn={pressIn} onPressOut={pressOut} style={[styles.actionCard, tone === "manual" ? styles.actionManual : styles.actionAi]}>
        <View style={styles.actionIcon}>
          <Icon color={colors.text} size={17} strokeWidth={2.2} />
        </View>
        <Text style={styles.actionTitle}>{title}</Text>
        <Text style={styles.actionDesc}>{description}</Text>
      </Pressable>
    </Animated.View>
  );
}

function PhotoProcessingOverlay({ message, title, visible }: { message: string; title: string; visible: boolean }) {
  const pulse = useRef(new Animated.Value(0)).current;
  const [lottieFailed, setLottieFailed] = useState(false);

  useEffect(() => {
    if (!visible) {
      pulse.stopAnimation();
      pulse.setValue(0);
      setLottieFailed(false);
      return;
    }

    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          duration: 760,
          toValue: 1,
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          duration: 760,
          toValue: 0,
          useNativeDriver: true,
        }),
      ]),
    );
    animation.start();
    return () => animation.stop();
  }, [pulse, visible]);

  if (!visible) {
    return null;
  }

  const scale = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.94, 1.08] });
  const opacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.42, 0.9] });

  return (
    <Modal animationType="fade" onRequestClose={() => {}} statusBarTranslucent transparent visible={visible}>
      <View onStartShouldSetResponder={() => true} style={styles.processingOverlay}>
        <View style={styles.processingCard}>
          <View style={styles.processingIconWrap}>
            <Animated.View style={[styles.processingPulse, { opacity, transform: [{ scale }] }]} />
            <PacmanFallback active={visible} />
            {!lottieFailed ? (
              <LottieView
                autoPlay
                loop
                onAnimationFailure={() => setLottieFailed(true)}
                source={loadingAnimation}
                style={styles.processingLottie}
              />
            ) : null}
          </View>
          <Text style={styles.processingTitle}>{title}</Text>
          <Text style={styles.processingMessage}>{message}</Text>
        </View>
      </View>
    </Modal>
  );
}

function PacmanFallback({ active }: { active: boolean }) {
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!active) {
      progress.stopAnimation();
      progress.setValue(0);
      return;
    }

    const animation = Animated.loop(
      Animated.timing(progress, {
        duration: 720,
        toValue: 1,
        useNativeDriver: true,
      }),
    );
    animation.start();
    return () => animation.stop();
  }, [active, progress]);

  const mouthScale = progress.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.2, 1, 0.2] });
  const dotOneX = progress.interpolate({ inputRange: [0, 1], outputRange: [0, -28] });
  const dotTwoX = progress.interpolate({ inputRange: [0, 1], outputRange: [0, -28] });
  const dotThreeX = progress.interpolate({ inputRange: [0, 1], outputRange: [0, -28] });
  const dotOneOpacity = progress.interpolate({ inputRange: [0, 0.72, 1], outputRange: [1, 1, 0] });
  const dotTwoOpacity = progress.interpolate({ inputRange: [0, 0.44, 0.78, 1], outputRange: [0.2, 1, 1, 0] });
  const dotThreeOpacity = progress.interpolate({ inputRange: [0, 0.2, 0.58, 1], outputRange: [0, 1, 1, 0.25] });

  return (
    <View style={styles.fallbackPacman}>
      <View style={styles.fallbackBody}>
        <Animated.View style={[styles.fallbackMouth, { transform: [{ scaleY: mouthScale }] }]} />
      </View>
      <Animated.View style={[styles.fallbackDot, styles.fallbackDotOne, { opacity: dotOneOpacity, transform: [{ translateX: dotOneX }] }]} />
      <Animated.View style={[styles.fallbackDot, styles.fallbackDotTwo, { opacity: dotTwoOpacity, transform: [{ translateX: dotTwoX }] }]} />
      <Animated.View style={[styles.fallbackDot, styles.fallbackDotThree, { opacity: dotThreeOpacity, transform: [{ translateX: dotThreeX }] }]} />
    </View>
  );
}

function PhotoAssistSheet({
  error,
  hint,
  isPicking,
  onClose,
  onPickCamera,
  onPickLibrary,
  pickStatus,
  visible,
}: {
  error: string;
  hint?: string;
  isPicking: boolean;
  onClose: () => void;
  onPickCamera: () => void;
  onPickLibrary: () => void;
  pickStatus: string;
  visible: boolean;
}) {
  return (
    <BottomSheetModal dimOpacity={0.2} onClose={onClose} sheetStyle={styles.photoSheet} visible={visible}>
        <View style={styles.photoSheetHeader}>
          <View>
            <Text style={styles.photoSheetTitle}>拍照辅助</Text>
            <Text style={styles.photoSheetSub}>选择来源，识别后还可以自己确认</Text>
          </View>
          <Pressable hitSlop={10} onPress={onClose} style={styles.photoClose}>
            <X color={colors.muted} size={20} strokeWidth={2.3} />
          </Pressable>
        </View>
        <View style={styles.photoActions}>
          <Pressable disabled={isPicking} onPress={onPickCamera} style={[styles.photoAction, isPicking && styles.photoActionDisabled]}>
            <Camera color={colors.text} size={22} strokeWidth={2.4} />
            <Text style={styles.photoActionTitle}>{isPicking ? "打开中..." : "拍一张"}</Text>
            <Text style={styles.photoActionHint}>唤醒相机</Text>
          </Pressable>
          <Pressable disabled={isPicking} onPress={onPickLibrary} style={[styles.photoAction, isPicking && styles.photoActionDisabled]}>
            <ImagePlus color={colors.text} size={22} strokeWidth={2.4} />
            <Text style={styles.photoActionTitle}>{isPicking ? "打开中..." : "相册上传"}</Text>
            <Text style={styles.photoActionHint}>选择已有照片</Text>
          </Pressable>
        </View>
        {isPicking ? (
          <View style={styles.photoLoadingRow}>
            <ActivityIndicator color={colors.primary} size="small" />
            <Text style={styles.photoLoadingText}>{pickStatus}</Text>
          </View>
        ) : null}
        <Text style={styles.photoScope}>目前只适合识别清晰的排便照片；屏幕、包装、食物等普通物体会要求手动确认。</Text>
        {error ? <Text style={styles.photoError}>{error}</Text> : <Text style={styles.photoPrivacy}>{hint ?? "照片仅用于辅助填写，保存前你可以继续调整所有字段。"}</Text>}
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  depthWrapper: {
    backgroundColor: colors.background,
    flex: 1,
  },
  scroll: {
    backgroundColor: colors.background,
    flex: 1,
  },
  screen: {
    paddingBottom: 120,
    paddingHorizontal: 20,
    paddingTop: 50,
  },
  header: {
    alignItems: "flex-end",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: spacing.xl,
  },
  title: {
    color: colors.text,
    fontSize: 32,
    fontWeight: "700",
    letterSpacing: 0,
    lineHeight: 38,
  },
  subtitle: {
    color: colors.muted,
    fontSize: 13,
    marginTop: spacing.xs,
  },
  headerRight: {
    alignItems: "flex-end",
  },
  greeting: {
    color: colors.text,
    fontSize: 13,
    fontWeight: "600",
  },
  headerHint: {
    color: colors.muted,
    fontSize: 13,
    marginTop: 4,
  },
  weekDots: {
    flexDirection: "row",
    gap: 4,
    marginTop: spacing.sm,
  },
  weekDot: {
    backgroundColor: "#E0E0E0",
    borderRadius: 3,
    height: 6,
    width: 6,
  },
  weekDotActive: {
    backgroundColor: colors.primary,
  },
  actionGrid: {
    flexDirection: "row",
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  actionCard: {
    borderRadius: 20,
    padding: spacing.lg,
  },
  actionManual: {
    backgroundColor: colors.manual,
  },
  actionAi: {
    backgroundColor: colors.ai,
  },
  actionIcon: {
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.5)",
    borderRadius: 12,
    height: 32,
    justifyContent: "center",
    marginBottom: spacing.md,
    width: 32,
  },
  actionTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "700",
    marginBottom: spacing.xs,
  },
  actionDesc: {
    color: "rgba(51,51,51,0.6)",
    fontSize: 11,
  },
  sectionTitle: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: spacing.md,
    paddingHorizontal: spacing.xs,
  },
  sectionText: {
    color: colors.muted,
    fontSize: 14,
  },
  sectionAction: {
    color: colors.muted,
    fontSize: 12,
  },
  historyCard: {
    marginBottom: spacing.xl,
    paddingVertical: 0,
  },
  historyItem: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: spacing.lg,
  },
  historyItemBorder: {
    borderBottomColor: colors.border,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  historyInfo: {
    gap: 6,
  },
  historyMainRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.md,
  },
  colorDot: {
    borderRadius: 6,
    height: 12,
    width: 12,
  },
  historyMainText: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "600",
  },
  historyTags: {
    color: colors.muted,
    fontSize: 11,
    paddingLeft: 24,
  },
  historyTime: {
    color: colors.muted,
    fontSize: 12,
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    paddingVertical: spacing.xl,
  },
  emptyText: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 20,
    textAlign: "center",
  },
  processingOverlay: {
    alignItems: "center",
    backgroundColor: "rgba(31,31,31,0.5)",
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: spacing.xl,
  },
  processingCard: {
    alignItems: "center",
    backgroundColor: colors.surfacePure,
    borderRadius: 24,
    gap: spacing.sm,
    maxWidth: 320,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xl,
    shadowColor: colors.shadow,
    shadowOffset: { height: 10, width: 0 },
    shadowOpacity: 0.22,
    shadowRadius: 24,
    width: "100%",
  },
  processingIconWrap: {
    alignItems: "center",
    height: 96,
    justifyContent: "center",
    marginBottom: spacing.xs,
    position: "relative",
    width: 96,
  },
  processingPulse: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.primaryMuted,
    borderRadius: 48,
  },
  processingLottie: {
    position: "absolute",
    height: 88,
    width: 88,
  },
  fallbackPacman: {
    height: 88,
    position: "relative",
    width: 88,
  },
  fallbackBody: {
    backgroundColor: colors.primary,
    borderRadius: 25,
    height: 50,
    left: 8,
    overflow: "hidden",
    position: "absolute",
    top: 19,
    width: 50,
  },
  fallbackMouth: {
    borderBottomColor: "transparent",
    borderBottomWidth: 14,
    borderLeftColor: colors.primaryMuted,
    borderLeftWidth: 24,
    borderTopColor: "transparent",
    borderTopWidth: 14,
    height: 0,
    position: "absolute",
    right: -2,
    top: 11,
    width: 0,
  },
  fallbackDot: {
    backgroundColor: colors.primaryDark,
    borderRadius: 4,
    height: 8,
    position: "absolute",
    width: 8,
  },
  fallbackDotOne: {
    right: 18,
    top: 40,
  },
  fallbackDotTwo: {
    right: 2,
    top: 40,
  },
  fallbackDotThree: {
    right: -14,
    top: 40,
  },
  processingTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "900",
    textAlign: "center",
  },
  processingMessage: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 19,
    textAlign: "center",
  },
  photoSheet: {
    backgroundColor: colors.background,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    bottom: 0,
    gap: spacing.lg,
    left: 0,
    padding: spacing.xl,
    position: "absolute",
    right: 0,
  },
  photoSheetHeader: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  photoSheetTitle: {
    color: colors.text,
    fontSize: 20,
    fontWeight: "800",
  },
  photoSheetSub: {
    color: colors.muted,
    fontSize: 12,
    marginTop: 4,
  },
  photoClose: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderRadius: 18,
    height: 36,
    justifyContent: "center",
    width: 36,
  },
  photoActions: {
    flexDirection: "row",
    gap: spacing.md,
  },
  photoAction: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 20,
    borderWidth: StyleSheet.hairlineWidth,
    flex: 1,
    gap: 6,
    padding: spacing.lg,
  },
  photoActionDisabled: {
    opacity: 0.58,
  },
  photoActionTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "800",
  },
  photoActionHint: {
    color: colors.muted,
    fontSize: 11,
  },
  photoLoadingRow: {
    alignItems: "center",
    backgroundColor: colors.primaryMuted,
    borderRadius: 16,
    flexDirection: "row",
    gap: spacing.sm,
    justifyContent: "center",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  photoLoadingText: {
    color: colors.primaryDark,
    fontSize: 12,
    fontWeight: "800",
  },
  photoScope: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 18,
    textAlign: "center",
  },
  photoError: {
    color: colors.danger,
    fontSize: 12,
    lineHeight: 18,
    textAlign: "center",
  },
  photoPrivacy: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 18,
    textAlign: "center",
  },
});
