import { type Href, useRouter } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { createMockVisionAnalysis, type BowelRecord, type DailyCopyResponse, type RecentAdviceResponse, type VisionAnalyzeResult } from "@lalema/shared";
import { Camera, Edit3, ImagePlus, Smile, Trash2, X } from "lucide-react-native";
import { useEffect, useMemo, useRef, useState } from "react";
import { ActivityIndicator, Animated, PanResponder, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { fetchDailyCopy, fetchRecentAdvice } from "../src/api/aiClient";
import { analyzeUploadedPhoto } from "../src/api/visionClient";
import { BottomSheetModal } from "../src/components/BottomSheetModal";
import { HistorySheet } from "../src/components/HistorySheet";
import { MagicCameraOverlay, type MagicCameraOutcome } from "../src/components/MagicCameraOverlay";
import { RecordSheet } from "../src/components/RecordSheet";
import { TimerCard } from "../src/components/TimerCard";
import { Card } from "../src/components/ui";
import { useProcessingOverlayStore } from "../src/store/processingOverlayStore";
import { useRecordsStore } from "../src/store/recordsStore";
import { colors, spacing } from "../src/theme";

const weekdays = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
const deleteActionWidth = 112;
const contentRevealOffset = deleteActionWidth;
const swipeOpenThreshold = 28;

const formatDate = (date = new Date()) => `${date.getMonth() + 1}月${date.getDate()}日`;
const formatTime = (value: string) => new Date(value).toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" });
const isSameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();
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
  const deleteRecord = useRecordsStore((state) => state.deleteRecord);
  const records = useMemo(() => allRecords.filter((record) => record.deletedAt === null), [allRecords]);
  const today = new Date();
  const todayRecords = useMemo(() => records.filter((record) => isSameDay(new Date(record.recordedAt), today)), [records, today]);
  const adviceRecords = useMemo(() => {
    const end = Date.now();
    const start = end - 7 * 24 * 60 * 60 * 1000;
    return records
      .filter((record) => {
        const recordedAt = new Date(record.recordedAt).getTime();
        return recordedAt >= start && recordedAt <= end;
      })
      .map((record) => ({
        bristolType: record.bristolType,
        color: record.color,
        habits: record.habits,
        recordedAt: record.recordedAt,
        shape: record.shape,
        tendency: record.tendency,
      }));
  }, [records]);
  const hideProcessing = useProcessingOverlayStore((state) => state.hide);
  const showProcessing = useProcessingOverlayStore((state) => state.show);
  const [recordSheetVisible, setRecordSheetVisible] = useState(false);
  const [aiPrefill, setAiPrefill] = useState(false);
  const [scannerVisible, setScannerVisible] = useState(false);
  const [historyVisible, setHistoryVisible] = useState(false);
  const [selectedHistoryRecordId, setSelectedHistoryRecordId] = useState<string | null>(null);
  const [photoChoiceVisible, setPhotoChoiceVisible] = useState(false);
  const [magicCameraVisible, setMagicCameraVisible] = useState(false);
  const [photoError, setPhotoError] = useState("");
  const [isPickingPhoto, setIsPickingPhoto] = useState(false);
  const [photoPickStatus, setPhotoPickStatus] = useState("正在打开...");
  const [selectedPhotoUri, setSelectedPhotoUri] = useState<string | null>(null);
  const [visionResult, setVisionResult] = useState<VisionAnalyzeResult | null>(null);
  const [dailyCopy, setDailyCopy] = useState<DailyCopyResponse | null>(null);
  const [recentAdvice, setRecentAdvice] = useState<RecentAdviceResponse | null>(null);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerDuration, setTimerDuration] = useState<number | null>(null);
  const depth = useRef(new Animated.Value(0)).current;
  const customCameraEnabled = Platform.OS === "web" || process.env.EXPO_PUBLIC_ENABLE_CUSTOM_CAMERA === "true";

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

  useEffect(() => {
    let active = true;
    fetchRecentAdvice({ records: adviceRecords, windowDays: 7 })
      .then((advice) => {
        if (active) {
          setRecentAdvice(advice);
        }
      })
      .catch(() => {
        if (active) {
          setRecentAdvice(null);
        }
      });

    return () => {
      active = false;
    };
  }, [adviceRecords]);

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
    setDepth(timerRunning || recordSheetVisible || scannerVisible || magicCameraVisible);
  };

  const openPhotoChoice = () => {
    setPhotoError("");
    setIsPickingPhoto(false);
    setPhotoChoiceVisible(true);
    setDepth(true);
  };

  const openMagicCamera = () => {
    if (isPickingPhoto) {
      return;
    }

    setPhotoChoiceVisible(false);
    setPhotoError("");
    setIsPickingPhoto(false);
    setMagicCameraVisible(true);
    setDepth(true);
  };

  const closeMagicCamera = () => {
    setMagicCameraVisible(false);
    setDepth(timerRunning || recordSheetVisible || scannerVisible || photoChoiceVisible);
  };

  const startAiFlow = async (photoUri: string) => {
    const recordId = `photo_${Date.now()}`;
    setSelectedPhotoUri(photoUri);
    setPhotoChoiceVisible(false);
    showProcessing({
      message: "正在压缩并上传照片，保存前你仍然可以手动确认。",
      title: "正在识别照片...",
    });
    const progressTimers = [
      setTimeout(() => {
        showProcessing({
          message: "线上视觉模型还在分析，稍等一下；超过上限会自动进入手动确认。",
          title: "还在识别照片...",
        });
      }, 12_000),
      setTimeout(() => {
        showProcessing({
          message: "如果模型继续超时，会先给你打开确认页，不会一直卡在这里。",
          title: "准备兜底处理...",
        });
      }, 34_000),
    ];
    setScannerVisible(true);
    setDepth(true);
    await waitForProcessingOverlay();

    try {
      const result = await analyzeUploadedPhoto(photoUri, {
        recordId,
      });
      hideProcessing();
      setScannerVisible(false);
      setVisionResult(result);
      setAiPrefill(true);
      setTimerDuration(null);
      setRecordSheetVisible(true);
    } catch {
      const fallback = createMockVisionAnalysis({ photoLocalUri: photoUri, recordId });
      hideProcessing();
      setScannerVisible(false);
      setVisionResult({
        ...fallback,
        confidence: 0,
        imageUnderstood: false,
        detectedSubject: "服务未返回识别结果",
        targetMatched: false,
        failureReason: "service_unavailable",
        qualityIssues: [],
        explanation: "AI 识别服务暂不可用。已先进入确认页，请手动选择类型、颜色和状态后保存。",
      });
      setAiPrefill(true);
      setTimerDuration(null);
      setRecordSheetVisible(true);
      setPhotoError("");
    } finally {
      progressTimers.forEach((timer) => clearTimeout(timer));
    }
  };

  const pickPhotoWithImagePicker = async (source: "camera" | "library"): Promise<MagicCameraOutcome> => {
    try {
      const permission = source === "camera" && Platform.OS !== "web"
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        return {
          message: source === "camera" ? "需要相机权限才能拍照辅助。也可以从相册选择。" : "需要相册权限才能上传照片。也可以直接手动记录。",
          status: "error",
        };
      }

      const result = source === "camera" && Platform.OS !== "web"
        ? await ImagePicker.launchCameraAsync({ allowsEditing: false, mediaTypes: "images", quality: 0.82 })
        : await ImagePicker.launchImageLibraryAsync({ allowsEditing: false, mediaTypes: "images", quality: 0.82 });

      if (result.canceled) {
        return { status: "cancelled" };
      }

      const uri = result.assets[0]?.uri;
      if (!uri) {
        return { message: "没有读取到照片，请重新选择，或先手动记录。", status: "error" };
      }

      return { status: "captured", uri };
    } catch {
      return {
        message: source === "camera" ? "无法打开相机，请试试从相册选择。" : "无法打开相册，请稍后再试。",
        status: "error",
      };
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
    const outcome = await pickPhotoWithImagePicker(source);

    if (outcome.status === "captured") {
      setPhotoPickStatus("正在读取照片，马上进入识别...");
      await waitForStatusPaint();
      await startAiFlow(outcome.uri);
    } else if (outcome.status === "error") {
      setPhotoError(outcome.message);
    }

    if (outcome.status !== "captured") {
      setDepth(timerRunning || recordSheetVisible || scannerVisible || photoChoiceVisible || source === "library");
    }

    try {
      return outcome;
    } finally {
      setIsPickingPhoto(false);
    }
  };

  const finishMagicCamera = (outcome: MagicCameraOutcome) => {
    setMagicCameraVisible(false);

    if (outcome.status === "captured") {
      void startAiFlow(outcome.uri);
      return;
    }

    if (outcome.status === "error") {
      setPhotoError(outcome.message);
      setPhotoChoiceVisible(true);
      setDepth(true);
      return;
    }

    setDepth(timerRunning || recordSheetVisible || scannerVisible || photoChoiceVisible);
  };

  const openLibraryFromMagicCamera = () => {
    setMagicCameraVisible(false);
    setPhotoChoiceVisible(true);
    setDepth(true);
    void choosePhoto("library");
  };

  const onTimerRunningChange = (running: boolean) => {
    setTimerRunning(running);
    setDepth(running || recordSheetVisible || scannerVisible || photoChoiceVisible || magicCameraVisible);
  };

  const deleteTodayRecord = (recordId: string) => {
    deleteRecord(recordId);
    if (selectedHistoryRecordId === recordId) {
      setSelectedHistoryRecordId(null);
    }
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
              <Text style={styles.headerHint}>{recentAdvice?.todayHint ?? dailyCopy?.home.subtitle ?? "顺手记一下身体信号"}</Text>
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
                <TodayHistoryItem
                  key={record.id}
                  isLast={index === todayRecords.length - 1}
                  record={record}
                  onDelete={() => deleteTodayRecord(record.id)}
                  onPress={() => openHistorySheet(record.id)}
                />
              ))
            ) : (
              <View style={styles.emptyState}>
                <Smile color={colors.primary} size={32} strokeWidth={2.3} />
                <Text style={styles.emptyText}>{recentAdvice?.todayHint ?? dailyCopy?.home.emptyState ?? "今天还没有记录。可以手动记一次，或先开启计时器。"}</Text>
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
        onPickCamera={customCameraEnabled ? openMagicCamera : () => void choosePhoto("camera")}
        onPickLibrary={() => void choosePhoto("library")}
        pickStatus={photoPickStatus}
        visible={photoChoiceVisible}
      />
      {customCameraEnabled ? (
        <MagicCameraOverlay
          visible={magicCameraVisible}
          onClose={closeMagicCamera}
          onFallbackCamera={() => pickPhotoWithImagePicker("camera")}
          onFinish={finishMagicCamera}
          onOpenLibrary={openLibraryFromMagicCamera}
        />
      ) : null}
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
      <RecordSheet aiPrefill={aiPrefill} durationSeconds={timerDuration} onClose={closeRecordSheet} photoLocalUri={selectedPhotoUri} visionResult={visionResult} visible={recordSheetVisible} />
    </>
  );
}

function TodayHistoryItem({ isLast, onDelete, onPress, record }: { isLast: boolean; onDelete: () => void; onPress: () => void; record: BowelRecord }) {
  const translateX = useRef(new Animated.Value(0)).current;
  const startX = useRef(0);
  const [revealed, setRevealed] = useState(false);

  const animateTo = (toValue: number) => {
    startX.current = toValue;
    setRevealed(toValue < 0);
    Animated.spring(translateX, {
      damping: 18,
      mass: 0.8,
      stiffness: 230,
      toValue,
      useNativeDriver: true,
    }).start();
  };

  const closeActions = () => animateTo(0);
  const revealActions = () => animateTo(-deleteActionWidth);

  const finishSwipe = (dx: number, vx: number) => {
    const nextX = Math.min(0, Math.max(-deleteActionWidth, startX.current + dx));
    if (vx < -0.3 || nextX < -swipeOpenThreshold || dx < -swipeOpenThreshold) {
      revealActions();
      return;
    }
    if (vx > 0.3 || dx > swipeOpenThreshold) {
      closeActions();
      return;
    }
    if (startX.current < -swipeOpenThreshold) {
      revealActions();
      return;
    }
    closeActions();
  };

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_event, gesture) => {
        const isHorizontalSwipe = Math.abs(gesture.dx) > 8 && Math.abs(gesture.dx) > Math.abs(gesture.dy) * 1.2;
        return isHorizontalSwipe;
      },
      onPanResponderGrant: () => {
        translateX.stopAnimation((value) => {
          startX.current = value;
        });
      },
      onPanResponderMove: (_event, gesture) => {
        const nextX = Math.min(0, Math.max(-deleteActionWidth, startX.current + gesture.dx));
        translateX.setValue(nextX);
      },
      onPanResponderRelease: (_event, gesture) => {
        finishSwipe(gesture.dx, gesture.vx);
      },
      onPanResponderTerminationRequest: () => false,
      onPanResponderTerminate: (_event, gesture) => {
        finishSwipe(gesture.dx, gesture.vx);
      },
    }),
  ).current;

  const handlePress = () => {
    if (revealed) {
      closeActions();
      return;
    }
    onPress();
  };

  const handleDelete = () => {
    closeActions();
    onDelete();
  };

  const contentTranslateX = translateX.interpolate({
    inputRange: [-deleteActionWidth, 0],
    outputRange: [-contentRevealOffset, 0],
    extrapolate: "clamp",
  });
  const actionTranslateX = translateX.interpolate({
    inputRange: [-deleteActionWidth, 0],
    outputRange: [0, deleteActionWidth],
    extrapolate: "clamp",
  });

  return (
    <View style={styles.historySwipeRow}>
      <Animated.View style={[styles.deleteActionLayer, { transform: [{ translateX: actionTranslateX }] }]}>
        <Pressable accessibilityRole="button" onPress={handleDelete} style={styles.deleteAction}>
          <Trash2 color={colors.surfacePure} size={16} strokeWidth={2.5} />
          <Text style={styles.deleteActionText}>删除记录</Text>
        </Pressable>
      </Animated.View>
      <Animated.View {...panResponder.panHandlers} style={[styles.historyForeground, !isLast && styles.historyItemBorder, { transform: [{ translateX: contentTranslateX }] }]}>
        <Pressable onPress={handlePress} style={styles.historyItem}>
          <View style={styles.historyInfo}>
            <View style={styles.historyMainRow}>
              <View style={[styles.colorDot, { backgroundColor: record.color.includes("绿") ? "#879A6B" : "#A67C52" }]} />
              <Text style={styles.historyMainText}>Bristol {record.bristolType}型 · {record.tendency}</Text>
            </View>
            <Text style={styles.historyTags}>{record.habits.length ? record.habits.join(" · ") : record.color}</Text>
          </View>
          <Text style={styles.historyTime}>{formatTime(record.recordedAt)}</Text>
        </Pressable>
      </Animated.View>
    </View>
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
        <Text style={styles.photoScope}>清晰排便照更准，其他内容会请你确认。</Text>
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
    overflow: "hidden",
    padding: 0,
    paddingVertical: 0,
  },
  historySwipeRow: {
    backgroundColor: colors.surface,
    minHeight: 72,
    overflow: "hidden",
    position: "relative",
  },
  deleteActionLayer: {
    bottom: 0,
    elevation: 2,
    position: "absolute",
    right: 0,
    top: 0,
    width: deleteActionWidth,
    zIndex: 2,
  },
  deleteAction: {
    alignItems: "center",
    backgroundColor: colors.danger,
    flexDirection: "row",
    gap: 6,
    height: "100%",
    justifyContent: "center",
    paddingHorizontal: 12,
    width: "100%",
  },
  deleteActionText: {
    color: colors.surfacePure,
    fontSize: 13,
    fontWeight: "800",
  },
  historyForeground: {
    backgroundColor: colors.surface,
    zIndex: 1,
  },
  historyItem: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    minHeight: 72,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
  },
  historyItemBorder: {
    borderBottomColor: colors.border,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  historyInfo: {
    flex: 1,
    gap: 6,
    paddingRight: spacing.md,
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
