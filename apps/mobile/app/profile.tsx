import { buildRecordsCsv, buildRecordsExportPayload } from "@lalema/shared";
import { Camera, ChevronLeft, ChevronRight, Dices, Download, FileText, LockKeyhole, MessageCircle, Pencil, RefreshCw, Sparkles, Trash2, X } from "lucide-react-native";
import { Directory, File, Paths } from "expo-file-system";
import { manipulateAsync, SaveFormat } from "expo-image-manipulator";
import * as ImagePicker from "expo-image-picker";
import type { ReactNode } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Animated, Image, Linking, Modal, Platform, Pressable, ScrollView, Share, StyleSheet, Text, TextInput, View, type GestureResponderEvent, type ImageSourcePropType } from "react-native";
import { fetchAppVersion, submitFeedback } from "../src/api/appClient";
import { getUserProfile, saveUserProfile, type BuiltinAvatarId, type UserProfile } from "../src/data/userProfileRepository";
import { useRecordsStore } from "../src/store/recordsStore";
import { colors, radii, spacing } from "../src/theme";

type SubPageId = "export" | "privacy" | "ai" | "feedback" | null;

const appVersion = "0.1.0";
const avatarCropSize = 292;
const maxAvatarScale = 4;

const defaultProfile: UserProfile = {
  avatarUri: null,
  builtinAvatarId: "blue",
  displayName: "便便观察员",
};

const nicknamePresets = [
  "今日顺顺",
  "肚肚记录官",
  "肠道小侦探",
  "身体小信使",
  "便便小管家",
  "健康小雷达",
  "顺畅小记者",
  "拉拉小队员",
  "排便小队员",
  "肚肚情报员",
  "肠道记录员",
  "规律小能手",
];

const builtinAvatars: Array<{ id: BuiltinAvatarId; label: string; source: ImageSourcePropType }> = [
  { id: "blue", label: "蓝色", source: require("../assets/avatars/avatar-blue.png") },
  { id: "pink", label: "粉色", source: require("../assets/avatars/avatar-pink.png") },
  { id: "yellow", label: "黄色", source: require("../assets/avatars/avatar-yellow.png") },
  { id: "purple", label: "紫色", source: require("../assets/avatars/avatar-purple.png") },
  { id: "green", label: "绿色", source: require("../assets/avatars/avatar-green.png") },
  { id: "orange", label: "橙色", source: require("../assets/avatars/avatar-orange.png") },
];

const getBuiltinAvatarSource = (id: BuiltinAvatarId | null) => builtinAvatars.find((avatar) => avatar.id === (id ?? "blue"))?.source ?? builtinAvatars[0].source;

const getProfileAvatarSource = (profile: UserProfile): ImageSourcePropType => (profile.avatarUri ? { uri: profile.avatarUri } : getBuiltinAvatarSource(profile.builtinAvatarId));

const persistAvatarToAppStorage = async (sourceUri: string) => {
  if (Platform.OS === "web") {
    return sourceUri;
  }

  const directory = new Directory(Paths.document, "profile-avatars");
  directory.create({ idempotent: true, intermediates: true });
  const extension = sourceUri.split(".").pop()?.split("?")[0] || "jpg";
  const sourceFile = new File(sourceUri);
  const targetFile = new File(directory, `avatar_${Date.now()}.${extension}`);
  sourceFile.copy(targetFile);
  return targetFile.uri;
};

const getImageSize = (uri: string) =>
  new Promise<{ height: number; width: number }>((resolve, reject) => {
    Image.getSize(uri, (width, height) => resolve({ height, width }), reject);
  });

const getTouchDistance = (touches: Array<{ pageX: number; pageY: number }>) => {
  if (touches.length < 2) {
    return 0;
  }
  const [first, second] = touches;
  return Math.hypot(second.pageX - first.pageX, second.pageY - first.pageY);
};

const getTouchCenter = (touches: Array<{ pageX: number; pageY: number }>) => {
  const count = Math.max(1, touches.length);
  const total = touches.reduce(
    (sum, touch) => ({
      x: sum.x + touch.pageX,
      y: sum.y + touch.pageY,
    }),
    { x: 0, y: 0 },
  );
  return {
    x: total.x / count,
    y: total.y / count,
  };
};

const pageTitles: Record<Exclude<SubPageId, null>, string> = {
  ai: "AI 识别说明",
  export: "本地数据导出",
  feedback: "反馈与支持",
  privacy: "隐私说明",
};

export default function ProfileScreen() {
  const allRecords = useRecordsStore((state) => state.records);
  const visibleRecords = useMemo(() => allRecords.filter((record) => record.deletedAt === null), [allRecords]);
  const visibleCount = visibleRecords.length;
  const deviceId = useRecordsStore((state) => state.deviceId);
  const clearAllRecords = useRecordsStore((state) => state.clearAllRecords);
  const [subPage, setSubPage] = useState<SubPageId>(null);
  const [dialogVisible, setDialogVisible] = useState(false);
  const [isCheckingUpdate, setIsCheckingUpdate] = useState(false);
  const [isSubmittingFeedback, setIsSubmittingFeedback] = useState(false);
  const [profile, setProfile] = useState<UserProfile>(defaultProfile);
  const [profileDialogVisible, setProfileDialogVisible] = useState(false);
  const [toast, setToast] = useState("");
  const slide = useRef(new Animated.Value(390)).current;
  const toastAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let active = true;

    getUserProfile()
      .then((savedProfile) => {
        if (active) {
          setProfile(savedProfile);
        }
      })
      .catch(() => {
        if (active) {
          setProfile(defaultProfile);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const showToast = (message: string) => {
    setToast(message);
    Animated.sequence([
      Animated.spring(toastAnim, { damping: 13, stiffness: 180, toValue: 1, useNativeDriver: true }),
      Animated.delay(1600),
      Animated.timing(toastAnim, { duration: 220, toValue: 0, useNativeDriver: true }),
    ]).start();
  };

  const openSubPage = (page: Exclude<SubPageId, null>) => {
    setSubPage(page);
    slide.setValue(390);
    Animated.spring(slide, {
      damping: 13,
      mass: 0.85,
      stiffness: 170,
      toValue: 0,
      useNativeDriver: true,
    }).start();
  };

  const closeSubPage = () => {
    Animated.timing(slide, {
      duration: 260,
      toValue: 390,
      useNativeDriver: true,
    }).start(() => setSubPage(null));
  };

  const downloadWebFile = (content: string, fileName: string, type: string) => {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const exportCsv = async () => {
    const fileName = `lalema-records-${new Date().toISOString().slice(0, 10)}.csv`;
    const csv = `\uFEFF${buildRecordsCsv(visibleRecords)}`;
    if (Platform.OS === "web" && typeof document !== "undefined") {
      downloadWebFile(csv, fileName, "text/csv;charset=utf-8");
    } else {
      await Share.share({ message: csv, title: "导出拉了吗记录 CSV" });
    }
    showToast("正在生成 CSV 文件...");
    setTimeout(closeSubPage, 900);
  };

  const exportJson = async () => {
    const fileName = `lalema-records-${new Date().toISOString().slice(0, 10)}.json`;
    const payload = buildRecordsExportPayload(visibleRecords, deviceId);
    const json = JSON.stringify(payload, null, 2);
    if (Platform.OS === "web" && typeof document !== "undefined") {
      downloadWebFile(json, fileName, "application/json;charset=utf-8");
    } else {
      await Share.share({ message: json, title: "导出拉了吗记录 JSON" });
    }
    showToast("正在生成 JSON 文件...");
    setTimeout(closeSubPage, 900);
  };

  const confirmClearAllRecords = () => {
    clearAllRecords();
    setDialogVisible(false);
    showToast("数据已清空");
  };

  const updateProfile = async (nextProfile: UserProfile) => {
    try {
      const savedProfile = await saveUserProfile(nextProfile);
      setProfile(savedProfile);
      setProfileDialogVisible(false);
      showToast("个人资料已保存");
      return true;
    } catch {
      showToast("保存失败，请稍后再试");
      return false;
    }
  };

  const checkUpdate = async () => {
    if (isCheckingUpdate) {
      return;
    }
    setIsCheckingUpdate(true);
    try {
      const result = await fetchAppVersion(appVersion);
      const shouldUpdate = result.forceUpdate || result.updateAvailable;
      if (shouldUpdate && result.downloadUrl) {
        showToast(`${result.title}：正在打开 ${result.latestVersion}`);
        try {
          await Linking.openURL(result.downloadUrl);
        } catch {
          showToast("更新链接打不开，请稍后再试");
        }
      } else if (result.forceUpdate) {
        showToast(`${result.title}：请更新到 ${result.latestVersion}`);
      } else if (result.updateAvailable) {
        showToast(`发现新版本 ${result.latestVersion}，暂时没有下载链接`);
      } else {
        showToast(`当前已是最新的 v${result.currentVersion} 版本`);
      }
    } catch {
      showToast("暂时无法检查更新，请稍后再试");
    } finally {
      setIsCheckingUpdate(false);
    }
  };

  const sendFeedback = async (message: string, contact?: string) => {
    if (isSubmittingFeedback) {
      return;
    }
    const trimmed = message.trim();
    if (!trimmed) {
      showToast("先写一点反馈内容吧");
      return;
    }

    setIsSubmittingFeedback(true);
    try {
      await submitFeedback({
        appVersion,
        contact,
        deviceId,
        message: trimmed,
        page: "profile",
        platform: Platform.OS,
      });
      showToast("反馈已收到，谢谢你");
      setTimeout(closeSubPage, 650);
    } catch {
      showToast("反馈提交失败，请稍后再试");
    } finally {
      setIsSubmittingFeedback(false);
    }
  };

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={styles.screen} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>我的</Text>
            <Text style={styles.subtitle}>你的记录默认保存在本地</Text>
          </View>
        </View>

        <Pressable onPress={() => setProfileDialogVisible(true)} style={({ pressed }) => [styles.profileCard, pressed && styles.profileCardPressed]}>
          <View style={styles.avatarFrame}>
            <View style={styles.avatar}>
              <Image source={getProfileAvatarSource(profile)} style={styles.avatarImage} />
            </View>
          </View>
          <View style={styles.profileCopy}>
            <Text style={styles.profileName}>{profile.displayName}</Text>
            <Text style={styles.profileId}>ID: {deviceId.slice(0, 12).toUpperCase()} · {visibleCount} 条记录</Text>
          </View>
          <View style={styles.editProfileHint}>
            <Pencil color={colors.muted} size={16} strokeWidth={2.2} />
          </View>
        </Pressable>

        <SectionTitle title="数据与隐私" />
        <View style={styles.settingsGroup}>
          <SettingItem icon={<Download color={colors.text} size={20} />} title="本地数据导出" onPress={() => openSubPage("export")} />
          <SettingItem icon={<LockKeyhole color={colors.text} size={20} />} title="隐私说明" onPress={() => openSubPage("privacy")} />
          <SettingItem icon={<Sparkles color={colors.text} size={20} />} title="AI 识别说明" onPress={() => openSubPage("ai")} last />
        </View>

        <SectionTitle title="其他" />
        <View style={styles.settingsGroup}>
          <SettingItem icon={<RefreshCw color={colors.text} size={20} />} title="检查更新" rightText={isCheckingUpdate ? "检查中" : `v${appVersion}`} onPress={checkUpdate} />
          <SettingItem icon={<MessageCircle color={colors.text} size={20} />} title="反馈与支持" onPress={() => openSubPage("feedback")} />
          <SettingItem danger icon={<Trash2 color={colors.danger} size={20} />} title="清空本地数据" onPress={() => setDialogVisible(true)} last />
        </View>
      </ScrollView>

      {subPage ? (
        <Animated.View style={[styles.subPage, { transform: [{ translateX: slide }] }]}>
          <View style={styles.subHeader}>
            <Pressable onPress={closeSubPage} style={styles.backButton}>
              <ChevronLeft color={colors.text} size={20} strokeWidth={2.3} />
              <Text style={styles.backText}>返回</Text>
            </Pressable>
            <Text style={styles.subTitle}>{pageTitles[subPage]}</Text>
            <View style={styles.headerSpacer} />
          </View>
          <ScrollView contentContainerStyle={styles.subContent} showsVerticalScrollIndicator={false}>
            {subPage === "export" ? <ExportContent onExportCsv={exportCsv} onExportJson={exportJson} /> : null}
            {subPage === "privacy" ? <PrivacyContent /> : null}
            {subPage === "ai" ? <AiContent /> : null}
            {subPage === "feedback" ? <FeedbackContent isSubmitting={isSubmittingFeedback} onSubmit={sendFeedback} /> : null}
          </ScrollView>
        </Animated.View>
      ) : null}

      <Animated.View pointerEvents="none" style={[styles.toast, { opacity: toastAnim, transform: [{ translateY: toastAnim.interpolate({ inputRange: [0, 1], outputRange: [-20, 0] }) }] }]}>
        <Text style={styles.toastText}>{toast}</Text>
      </Animated.View>

      <Modal animationType="fade" transparent visible={dialogVisible}>
        <View style={styles.dialogOverlay}>
          <View style={styles.dialogBox}>
            <Text style={styles.dialogTitle}>确认清空数据？</Text>
            <Text style={styles.dialogDesc}>所有记录将被永久删除，不可恢复。</Text>
            <View style={styles.dialogButtons}>
              <Pressable onPress={() => setDialogVisible(false)} style={styles.cancelButton}>
                <Text style={styles.cancelText}>取消</Text>
              </Pressable>
              <Pressable onPress={confirmClearAllRecords} style={styles.dangerButton}>
                <Text style={styles.dangerText}>确认清空</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <ProfileEditorDialog
        onClose={() => setProfileDialogVisible(false)}
        onSave={updateProfile}
        profile={profile}
        visible={profileDialogVisible}
      />
    </View>
  );
}

function ProfileEditorDialog({
  onClose,
  onSave,
  profile,
  visible,
}: {
  onClose: () => void;
  onSave: (profile: UserProfile) => Promise<boolean>;
  profile: UserProfile;
  visible: boolean;
}) {
  const [avatarUri, setAvatarUri] = useState<string | null>(profile.avatarUri);
  const [builtinAvatarId, setBuiltinAvatarId] = useState<BuiltinAvatarId | null>(profile.builtinAvatarId);
  const [candidateAvatar, setCandidateAvatar] = useState<{ height: number; uri: string; width: number } | null>(null);
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [error, setError] = useState("");
  const [isCroppingAvatar, setIsCroppingAvatar] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [cropTransform, setCropTransform] = useState({ scale: 1, x: 0, y: 0 });
  const candidateAvatarRef = useRef(candidateAvatar);
  const cropTransformRef = useRef(cropTransform);
  const gestureStartRef = useRef({
    distance: 0,
    scale: 1,
    touchX: 0,
    touchY: 0,
    touchCount: 0,
    x: 0,
    y: 0,
  });

  useEffect(() => {
    candidateAvatarRef.current = candidateAvatar;
  }, [candidateAvatar]);

  useEffect(() => {
    if (visible) {
      setAvatarUri(profile.avatarUri);
      setBuiltinAvatarId(profile.builtinAvatarId);
      candidateAvatarRef.current = null;
      setCandidateAvatar(null);
      setDisplayName(profile.displayName);
      setError("");
      setIsSavingProfile(false);
      updateCropTransform({ scale: 1, x: 0, y: 0 });
    }
  }, [profile.avatarUri, profile.builtinAvatarId, profile.displayName, visible]);

  const getBoundedCropTransform = (nextTransform: { scale: number; x: number; y: number }) => {
    const currentCandidate = candidateAvatarRef.current;
    if (!currentCandidate) {
      return nextTransform;
    }

    const baseScale = Math.max(avatarCropSize / currentCandidate.width, avatarCropSize / currentCandidate.height);
    const displayWidth = currentCandidate.width * baseScale * nextTransform.scale;
    const displayHeight = currentCandidate.height * baseScale * nextTransform.scale;
    const maxX = Math.max(0, (displayWidth - avatarCropSize) / 2);
    const maxY = Math.max(0, (displayHeight - avatarCropSize) / 2);

    return {
      scale: Math.min(maxAvatarScale, Math.max(1, nextTransform.scale)),
      x: Math.min(maxX, Math.max(-maxX, nextTransform.x)),
      y: Math.min(maxY, Math.max(-maxY, nextTransform.y)),
    };
  };

  const updateCropTransform = (nextTransform: { scale: number; x: number; y: number }) => {
    const bounded = getBoundedCropTransform(nextTransform);
    cropTransformRef.current = bounded;
    setCropTransform(bounded);
  };

  const startCropGesture = (touches: Array<{ pageX: number; pageY: number }>) => {
    const center = getTouchCenter(touches);
    gestureStartRef.current = {
      distance: getTouchDistance(touches),
      scale: cropTransformRef.current.scale,
      touchX: center.x,
      touchY: center.y,
      touchCount: touches.length,
      x: cropTransformRef.current.x,
      y: cropTransformRef.current.y,
    };
  };

  const moveCropGesture = (touches: Array<{ pageX: number; pageY: number }>) => {
    if (touches.length === 0) {
      return;
    }

    if (touches.length >= 2) {
      const center = getTouchCenter(touches);
      const distance = getTouchDistance(touches);

      if (gestureStartRef.current.touchCount < 2 || gestureStartRef.current.distance <= 0) {
        startCropGesture(touches);
      }

      const nextScale =
        gestureStartRef.current.distance > 0 ? gestureStartRef.current.scale * (distance / gestureStartRef.current.distance) : cropTransformRef.current.scale;
      updateCropTransform({
        scale: nextScale,
        x: gestureStartRef.current.x + center.x - gestureStartRef.current.touchX,
        y: gestureStartRef.current.y + center.y - gestureStartRef.current.touchY,
      });
      return;
    }

    const [touch] = touches;
    if (gestureStartRef.current.touchCount !== 1) {
      startCropGesture(touches);
    }

    updateCropTransform({
      scale: cropTransformRef.current.scale,
      x: gestureStartRef.current.x + touch.pageX - gestureStartRef.current.touchX,
      y: gestureStartRef.current.y + touch.pageY - gestureStartRef.current.touchY,
    });
  };

  const endCropGesture = (touches: Array<{ pageX: number; pageY: number }>) => {
    if (touches.length > 0) {
      startCropGesture(touches);
      return;
    }

    gestureStartRef.current.touchCount = 0;
    gestureStartRef.current.distance = 0;
    updateCropTransform(cropTransformRef.current);
  };

  const handleCropTouchStart = (event: GestureResponderEvent) => {
    startCropGesture(event.nativeEvent.touches);
  };

  const handleCropTouchMove = (event: GestureResponderEvent) => {
    moveCropGesture(event.nativeEvent.touches);
  };

  const handleCropTouchEnd = (event: GestureResponderEvent) => {
    endCropGesture(event.nativeEvent.touches);
  };

  const chooseAvatar = async () => {
    setError("");

    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        setError(permission.canAskAgain ? "需要相册权限才能选择头像。" : "相册权限已关闭，请在系统设置中开启后再试。");
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        allowsEditing: false,
        mediaTypes: "images",
        quality: 0.85,
      });

      if (!result.canceled) {
        const uri = result.assets[0]?.uri;
        if (uri) {
          const size = await getImageSize(uri);
          const nextCandidate = { ...size, uri };
          candidateAvatarRef.current = nextCandidate;
          setCandidateAvatar(nextCandidate);
          updateCropTransform({ scale: 1, x: 0, y: 0 });
        }
      }
    } catch {
      setError("无法打开相册，请稍后再试。");
    }
  };

  const confirmAvatarCrop = async () => {
    if (!candidateAvatar || isCroppingAvatar) {
      return;
    }

    setIsCroppingAvatar(true);
    setError("");
    try {
      const baseScale = Math.max(avatarCropSize / candidateAvatar.width, avatarCropSize / candidateAvatar.height);
      const effectiveScale = baseScale * cropTransform.scale;
      const displayWidth = candidateAvatar.width * effectiveScale;
      const displayHeight = candidateAvatar.height * effectiveScale;
      const imageLeft = (avatarCropSize - displayWidth) / 2 + cropTransform.x;
      const imageTop = (avatarCropSize - displayHeight) / 2 + cropTransform.y;
      const cropSize = avatarCropSize / effectiveScale;
      const cropWidth = Math.min(candidateAvatar.width, cropSize);
      const cropHeight = Math.min(candidateAvatar.height, cropSize);
      const originX = Math.min(Math.max(0, -imageLeft / effectiveScale), candidateAvatar.width - cropWidth);
      const originY = Math.min(Math.max(0, -imageTop / effectiveScale), candidateAvatar.height - cropHeight);

      const cropped = await manipulateAsync(
        candidateAvatar.uri,
        [
          {
            crop: {
              height: cropHeight,
              originX,
              originY,
              width: cropWidth,
            },
          },
          {
            resize: {
              height: 512,
              width: 512,
            },
          },
        ],
        { base64: Platform.OS === "web", compress: 0.88, format: SaveFormat.JPEG },
      );
      const croppedUri = Platform.OS === "web" && cropped.base64 ? `data:image/jpeg;base64,${cropped.base64}` : cropped.uri;
      setAvatarUri(await persistAvatarToAppStorage(croppedUri));
      setBuiltinAvatarId(null);
      candidateAvatarRef.current = null;
      setCandidateAvatar(null);
      updateCropTransform({ scale: 1, x: 0, y: 0 });
    } catch {
      setError("头像裁剪失败，请重新选择一次。");
    } finally {
      setIsCroppingAvatar(false);
    }
  };

  const saveProfile = async () => {
    if (isSavingProfile) {
      return;
    }

    setError("");
    setIsSavingProfile(true);
    const saved = await onSave({ avatarUri, builtinAvatarId, displayName });
    setIsSavingProfile(false);
    if (!saved) {
      setError("保存失败，请稍后再试。");
    }
  };

  const rollNickname = () => {
    const availableNames = nicknamePresets.filter((name) => name !== displayName.trim());
    const names = availableNames.length > 0 ? availableNames : nicknamePresets;
    setDisplayName(names[Math.floor(Math.random() * names.length)]);
  };

  const cropImageStyle = candidateAvatar
    ? {
        height: candidateAvatar.height * Math.max(avatarCropSize / candidateAvatar.width, avatarCropSize / candidateAvatar.height),
        transform: [{ translateX: cropTransform.x }, { translateY: cropTransform.y }, { scale: cropTransform.scale }],
        width: candidateAvatar.width * Math.max(avatarCropSize / candidateAvatar.width, avatarCropSize / candidateAvatar.height),
      }
    : null;

  return (
    <Modal animationType="fade" transparent visible={visible}>
      {candidateAvatar ? (
        <View style={styles.avatarCropScreen}>
          <View style={styles.avatarCropHeader}>
            <Pressable
              hitSlop={12}
              onPress={() => {
                candidateAvatarRef.current = null;
                setCandidateAvatar(null);
              }}
              style={styles.avatarCropBack}
            >
              <ChevronLeft color={colors.surfacePure} size={34} strokeWidth={2.1} />
            </Pressable>
            <Text style={styles.avatarCropTitle}>移动和缩放</Text>
            <View style={styles.avatarCropBack} />
          </View>

          <View
            onTouchCancel={handleCropTouchEnd}
            onTouchEnd={handleCropTouchEnd}
            onTouchMove={handleCropTouchMove}
            onTouchStart={handleCropTouchStart}
            style={styles.avatarCropStage}
          >
            <View style={styles.avatarCropBox}>
              <Image
                source={{ uri: candidateAvatar.uri }}
                style={[styles.avatarCropImage, styles.avatarCropImageDimmed, cropImageStyle]}
              />
              <View pointerEvents="none" style={styles.avatarCropClearCircle}>
                <Image source={{ uri: candidateAvatar.uri }} style={[styles.avatarCropImage, cropImageStyle]} />
              </View>
              <View pointerEvents="none" style={styles.avatarCropCircle} />
            </View>
          </View>

          <View style={styles.avatarCropFooter}>
            <Pressable onPress={chooseAvatar} style={styles.avatarCropSecondaryButton}>
              <Text style={styles.avatarCropSecondaryText}>重新选择</Text>
            </Pressable>
            <Pressable onPress={confirmAvatarCrop} style={[styles.avatarCropDoneButton, isCroppingAvatar && styles.disabledButton]}>
              <Text style={styles.avatarCropDoneText}>{isCroppingAvatar ? "处理中..." : "完成"}</Text>
            </Pressable>
          </View>
        </View>
      ) : (
        <View style={styles.dialogOverlay}>
        <View style={styles.profileDialogBox}>
          <View style={styles.profileDialogHeader}>
            <View>
              <Text style={styles.dialogTitleLeft}>编辑个人资料</Text>
              <Text style={styles.dialogSub}>只保存在本机，可随时修改</Text>
            </View>
            <Pressable hitSlop={8} onPress={onClose} style={styles.dialogCloseButton}>
              <X color={colors.muted} size={18} strokeWidth={2.4} />
            </Pressable>
          </View>

              <View style={styles.avatarPreviewRow}>
                <Pressable onPress={chooseAvatar} style={styles.avatarLarge}>
                  <Image source={avatarUri ? { uri: avatarUri } : getBuiltinAvatarSource(builtinAvatarId)} style={styles.avatarLargeImage} />
                  <View style={styles.avatarCameraBadge}>
                    <Camera color={colors.surfacePure} size={14} strokeWidth={2.4} />
                  </View>
                </Pressable>
                <View style={styles.avatarPreviewCopy}>
                  <Text style={styles.previewName}>{displayName.trim() || defaultProfile.displayName}</Text>
                  <Text style={styles.previewDesc}>点击头像从相册选择照片</Text>
                </View>
              </View>

              <Text style={styles.inputLabel}>推荐头像</Text>
              <View style={styles.builtinAvatarGrid}>
                {builtinAvatars.map((avatar) => {
                  const selected = !avatarUri && builtinAvatarId === avatar.id;
                  return (
                    <Pressable
                      accessibilityRole="button"
                      key={avatar.id}
                      onPress={() => {
                        setAvatarUri(null);
                        setBuiltinAvatarId(avatar.id);
                      }}
                      style={[styles.builtinAvatarOption, selected && styles.builtinAvatarOptionActive]}
                    >
                      <Image source={avatar.source} style={styles.builtinAvatarImage} />
                    </Pressable>
                  );
                })}
              </View>

              <Text style={styles.inputLabel}>昵称</Text>
              <View style={styles.profileInputShell}>
                <TextInput
                  maxLength={16}
                  onChangeText={setDisplayName}
                  placeholder="输入一个昵称"
                  placeholderTextColor={colors.subtle}
                  style={styles.profileInput}
                  value={displayName}
                />
                <Pressable accessibilityLabel="随机昵称" hitSlop={8} onPress={rollNickname} style={styles.nicknameDiceButton}>
                  <Dices color={colors.primaryDark} size={20} strokeWidth={2.4} />
                </Pressable>
              </View>

              <Pressable onPress={chooseAvatar} style={styles.avatarPickButton}>
                <Camera color={colors.primaryDark} size={18} strokeWidth={2.4} />
                <Text style={styles.avatarPickText}>{avatarUri ? "重新选择头像" : "从相册选择头像"}</Text>
              </Pressable>
              {avatarUri ? (
                <Pressable
                  onPress={() => {
                    setAvatarUri(null);
                    setBuiltinAvatarId("blue");
                  }}
                  style={styles.avatarRemoveButton}
                >
                  <Text style={styles.avatarRemoveText}>恢复默认蓝色头像</Text>
                </Pressable>
              ) : null}
              {error ? <Text style={styles.profileErrorText}>{error}</Text> : null}

              <View style={styles.dialogButtons}>
                <Pressable onPress={onClose} style={styles.cancelButton}>
                  <Text style={styles.cancelText}>取消</Text>
                </Pressable>
                <Pressable onPress={saveProfile} style={[styles.saveProfileButton, isSavingProfile && styles.disabledButton]}>
                  <Text style={styles.saveProfileText}>{isSavingProfile ? "保存中..." : "保存资料"}</Text>
                </Pressable>
              </View>
        </View>
      </View>
      )}
    </Modal>
  );
}

function SectionTitle({ title }: { title: string }) {
  return (
    <View style={styles.sectionTitle}>
      <Text style={styles.sectionText}>{title}</Text>
    </View>
  );
}

function SettingItem({ danger = false, icon, last = false, onPress, rightText, title }: { danger?: boolean; icon?: ReactNode; last?: boolean; onPress: () => void; rightText?: string; title: string }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.settingItem, last && styles.settingItemLast, pressed && styles.settingPressed]}>
      <View style={styles.settingLeft}>
        {icon}
        <Text style={[styles.settingText, danger && styles.dangerSettingText]}>{title}</Text>
      </View>
      <View style={styles.settingRight}>
        {rightText ? <Text style={styles.settingRightText}>{rightText}</Text> : null}
        {!danger ? <ChevronRight color={colors.muted} size={17} strokeWidth={2.1} /> : null}
      </View>
    </Pressable>
  );
}

function ExportContent({ onExportCsv, onExportJson }: { onExportCsv: () => void; onExportJson: () => void }) {
  return (
    <>
      <View style={styles.exportIconBox}>
        <FileText color={colors.primary} size={40} strokeWidth={1.7} />
      </View>
      <View style={[styles.docCard, styles.centerDoc]}>
        <Text style={styles.docTitle}>你的数据你做主</Text>
        <Text style={styles.docText}>将所有本地记录导出为 JSON 或 CSV 文件，方便在电脑上查看，或在需要时作为个人记录参考。</Text>
      </View>
      <Pressable onPress={onExportJson} style={styles.primaryButton}>
        <Text style={styles.primaryButtonText}>导出 JSON</Text>
      </Pressable>
      <Pressable onPress={onExportCsv} style={styles.secondaryButton}>
        <Text style={styles.secondaryButtonText}>导出 CSV</Text>
      </Pressable>
    </>
  );
}

function PrivacyContent() {
  return (
    <View style={styles.docCard}>
      <DocBlock title="1. 数据本地保存" text="当前版本默认把记录保存在你的设备本地。记录包含时间、状态、习惯和备注，不登录也可以使用。" />
      <DocBlock title="2. 不需要注册" text="应用采用匿名设备档案机制，不需要绑定手机号或社交账号，也不会因为没有账号而影响记录。" />
      <DocBlock last title="3. 随时导出或清空" text="你可以导出 CSV 文件，也可以清空本地数据。清空前建议先导出备份。" />
    </View>
  );
}

function AiContent() {
  return (
    <View style={styles.docCard}>
      <DocBlock title="AI 是怎么工作的？" text="拍照辅助会尝试提取图像里的形态和颜色特征，帮助你减少手动点选步骤。" />
      <DocBlock title="图片会被保存吗？" text="当前产品强调保存前确认。照片只用于辅助识别，最终记录以你确认后的字段为准。" />
      <DocBlock last title="它不是诊断" text="AI 结果只用于预填记录，不替代你的判断，也不提供疾病诊断。" />
    </View>
  );
}

function FeedbackContent({ isSubmitting, onSubmit }: { isSubmitting: boolean; onSubmit: (message: string, contact?: string) => void }) {
  const [contact, setContact] = useState("");
  const [value, setValue] = useState("");
  return (
    <>
      <View style={styles.docCard}>
        <Text style={styles.docTitle}>告诉我们哪里不好用</Text>
        <Text style={styles.docText}>反馈会提交到服务端，帮助我们优先修复记录、拍照识别、趋势和导出问题。不要发送敏感照片。</Text>
      </View>
      <TextInput
        multiline
        onChangeText={setValue}
        placeholder="想增加什么新功能？或者遇到了什么问题？在此输入告诉我们..."
        placeholderTextColor={colors.subtle}
        style={styles.feedbackInput}
        value={value}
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
      <Pressable onPress={() => onSubmit(value, contact)} style={[styles.primaryButton, isSubmitting && styles.disabledButton]}>
        <Text style={styles.primaryButtonText}>{isSubmitting ? "发送中..." : "发送反馈"}</Text>
      </Pressable>
    </>
  );
}

function DocBlock({ last = false, text, title }: { last?: boolean; text: string; title: string }) {
  return (
    <View style={[styles.docBlock, last && styles.docBlockLast]}>
      <Text style={styles.docTitle}>{title}</Text>
      <Text style={styles.docText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    backgroundColor: colors.background,
    flex: 1,
  },
  screen: {
    paddingBottom: 120,
    paddingHorizontal: 20,
    paddingTop: 50,
  },
  header: {
    marginBottom: spacing.xl,
  },
  title: {
    color: colors.text,
    fontSize: 32,
    fontWeight: "700",
    lineHeight: 38,
  },
  subtitle: {
    color: colors.muted,
    fontSize: 13,
    marginTop: spacing.xs,
  },
  profileCard: {
    alignItems: "center",
    backgroundColor: colors.surfacePure,
    borderColor: colors.border,
    borderRadius: radii.card,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    gap: spacing.lg,
    marginBottom: 32,
    padding: spacing.lg,
    shadowColor: colors.shadow,
    shadowOpacity: 0.08,
    shadowRadius: 18,
  },
  profileCardPressed: {
    opacity: 0.72,
  },
  avatar: {
    alignItems: "center",
    backgroundColor: colors.primary,
    borderRadius: 28,
    height: 56,
    justifyContent: "center",
    overflow: "hidden",
    width: 56,
  },
  avatarFrame: {
    alignItems: "center",
    backgroundColor: colors.surfacePure,
    borderColor: colors.border,
    borderRadius: 34,
    borderWidth: StyleSheet.hairlineWidth,
    height: 68,
    justifyContent: "center",
    shadowColor: colors.shadow,
    shadowOpacity: 0.12,
    shadowRadius: 16,
    width: 68,
  },
  avatarImage: {
    height: "100%",
    width: "100%",
  },
  profileCopy: {
    flex: 1,
  },
  profileName: {
    color: colors.text,
    fontSize: 20,
    fontWeight: "700",
  },
  profileId: {
    color: colors.muted,
    fontSize: 13,
    marginTop: spacing.xs,
  },
  editProfileHint: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderRadius: 16,
    height: 32,
    justifyContent: "center",
    width: 32,
  },
  sectionTitle: {
    marginBottom: spacing.md,
    paddingHorizontal: spacing.xs,
  },
  sectionText: {
    color: colors.muted,
    fontSize: 14,
  },
  settingsGroup: {
    backgroundColor: colors.surface,
    borderRadius: radii.card,
    marginBottom: spacing.lg,
    paddingHorizontal: 20,
    paddingVertical: spacing.sm,
  },
  settingItem: {
    alignItems: "center",
    borderBottomColor: colors.border,
    borderBottomWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: spacing.lg,
  },
  settingItemLast: {
    borderBottomWidth: 0,
  },
  settingPressed: {
    opacity: 0.55,
  },
  settingLeft: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.md,
  },
  settingText: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "500",
  },
  dangerSettingText: {
    color: colors.danger,
  },
  settingRight: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.sm,
  },
  settingRightText: {
    color: colors.muted,
    fontSize: 13,
  },
  subPage: {
    backgroundColor: colors.background,
    bottom: 0,
    left: 0,
    position: "absolute",
    right: 0,
    top: 0,
    zIndex: 300,
  },
  subHeader: {
    alignItems: "center",
    flexDirection: "row",
    paddingBottom: spacing.lg,
    paddingHorizontal: 20,
    paddingTop: 50,
  },
  backButton: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.xs,
    width: 74,
  },
  backText: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "600",
  },
  subTitle: {
    color: colors.text,
    flex: 1,
    fontSize: 18,
    fontWeight: "700",
    textAlign: "center",
  },
  headerSpacer: {
    width: 74,
  },
  subContent: {
    padding: 20,
    paddingBottom: 140,
  },
  docCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.card,
    padding: spacing.xl,
    shadowColor: "#000000",
    shadowOpacity: 0.02,
    shadowRadius: 20,
  },
  centerDoc: {
    alignItems: "center",
  },
  docBlock: {
    borderBottomColor: colors.border,
    borderBottomWidth: StyleSheet.hairlineWidth,
    marginBottom: spacing.xl,
    paddingBottom: spacing.xl,
  },
  docBlockLast: {
    borderBottomWidth: 0,
    marginBottom: 0,
    paddingBottom: 0,
  },
  docTitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "700",
    lineHeight: 20,
    marginBottom: spacing.sm,
  },
  docText: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 21,
  },
  exportIconBox: {
    alignItems: "center",
    alignSelf: "center",
    backgroundColor: colors.primaryMuted,
    borderRadius: radii.card,
    height: 80,
    justifyContent: "center",
    marginBottom: spacing.xl,
    marginTop: 40,
    width: 80,
  },
  primaryButton: {
    alignItems: "center",
    backgroundColor: colors.text,
    borderRadius: 20,
    marginTop: spacing.xl,
    padding: spacing.lg,
  },
  primaryButtonText: {
    color: colors.surfacePure,
    fontSize: 16,
    fontWeight: "700",
  },
  secondaryButton: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 20,
    borderWidth: StyleSheet.hairlineWidth,
    marginTop: spacing.md,
    padding: spacing.lg,
  },
  secondaryButtonText: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "700",
  },
  feedbackInput: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    color: colors.text,
    fontSize: 15,
    marginTop: spacing.lg,
    minHeight: 160,
    padding: spacing.lg,
    textAlignVertical: "top",
  },
  contactInput: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    color: colors.text,
    fontSize: 15,
    marginTop: spacing.md,
    padding: spacing.lg,
  },
  disabledButton: {
    opacity: 0.55,
  },
  toast: {
    alignSelf: "center",
    backgroundColor: "rgba(51,51,51,0.9)",
    borderRadius: 20,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    position: "absolute",
    top: 100,
    zIndex: 400,
  },
  toastText: {
    color: colors.surfacePure,
    fontSize: 14,
    fontWeight: "600",
  },
  dialogOverlay: {
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.4)",
    flex: 1,
    justifyContent: "center",
  },
  dialogBox: {
    backgroundColor: colors.surface,
    borderRadius: radii.card,
    padding: spacing.xl,
    width: 280,
  },
  avatarCropScreen: {
    backgroundColor: "#000000",
    flex: 1,
  },
  avatarCropHeader: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    paddingTop: 54,
  },
  avatarCropBack: {
    alignItems: "center",
    height: 44,
    justifyContent: "center",
    width: 44,
  },
  avatarCropTitle: {
    color: colors.surfacePure,
    fontSize: 22,
    fontWeight: "700",
  },
  avatarCropStage: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
  },
  avatarCropBox: {
    alignItems: "center",
    height: avatarCropSize,
    justifyContent: "center",
    overflow: "visible",
    width: avatarCropSize,
  },
  avatarCropImage: {
    position: "absolute",
  },
  avatarCropImageDimmed: {
    opacity: 0.38,
  },
  avatarCropClearCircle: {
    alignItems: "center",
    borderRadius: avatarCropSize / 2,
    height: avatarCropSize,
    justifyContent: "center",
    overflow: "hidden",
    position: "absolute",
    width: avatarCropSize,
  },
  avatarCropCircle: {
    borderColor: "rgba(255,255,255,0.9)",
    borderRadius: avatarCropSize / 2,
    borderWidth: 1.5,
    height: avatarCropSize,
    width: avatarCropSize,
  },
  avatarCropFooter: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    paddingBottom: 48,
    paddingHorizontal: 24,
  },
  avatarCropSecondaryButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  avatarCropSecondaryText: {
    color: colors.surfacePure,
    fontSize: 17,
    fontWeight: "700",
  },
  avatarCropDoneButton: {
    alignItems: "center",
    backgroundColor: colors.primary,
    borderRadius: 22,
    minWidth: 92,
    paddingHorizontal: spacing.lg,
    paddingVertical: 12,
  },
  avatarCropDoneText: {
    color: colors.surfacePure,
    fontSize: 16,
    fontWeight: "800",
  },
  profileDialogBox: {
    backgroundColor: colors.surface,
    borderRadius: radii.card,
    padding: spacing.xl,
    width: 320,
  },
  profileDialogHeader: {
    alignItems: "flex-start",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: spacing.xl,
  },
  dialogTitleLeft: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "800",
  },
  dialogSub: {
    color: colors.muted,
    fontSize: 12,
    marginTop: spacing.xs,
  },
  dialogCloseButton: {
    alignItems: "center",
    backgroundColor: colors.background,
    borderRadius: 16,
    height: 32,
    justifyContent: "center",
    width: 32,
  },
  avatarPreviewRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  avatarLarge: {
    alignItems: "center",
    backgroundColor: colors.primary,
    borderRadius: 34,
    height: 68,
    justifyContent: "center",
    overflow: "hidden",
    width: 68,
  },
  avatarLargeImage: {
    height: "100%",
    width: "100%",
  },
  avatarConfirmArea: {
    alignItems: "center",
    alignSelf: "center",
    backgroundColor: colors.background,
    borderColor: colors.border,
    borderRadius: 82,
    borderWidth: StyleSheet.hairlineWidth,
    height: 164,
    justifyContent: "center",
    marginBottom: spacing.md,
    overflow: "hidden",
    width: 164,
  },
  avatarConfirmImage: {
    height: "100%",
    width: "100%",
  },
  avatarConfirmHint: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 20,
    marginBottom: spacing.xl,
    textAlign: "center",
  },
  avatarCameraBadge: {
    alignItems: "center",
    backgroundColor: colors.text,
    borderColor: colors.surface,
    borderRadius: 14,
    borderWidth: 2,
    bottom: 0,
    height: 28,
    justifyContent: "center",
    position: "absolute",
    right: 0,
    width: 28,
  },
  avatarPreviewCopy: {
    flex: 1,
  },
  previewName: {
    color: colors.text,
    fontSize: 20,
    fontWeight: "800",
  },
  previewDesc: {
    color: colors.muted,
    fontSize: 12,
    marginTop: spacing.xs,
  },
  inputLabel: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "700",
    marginBottom: spacing.sm,
  },
  profileInputShell: {
    backgroundColor: colors.background,
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  profileInput: {
    color: colors.text,
    flex: 1,
    fontSize: 16,
    paddingHorizontal: spacing.lg,
    paddingVertical: 14,
  },
  nicknameDiceButton: {
    alignItems: "center",
    borderRadius: 15,
    height: 38,
    justifyContent: "center",
    marginRight: spacing.sm,
    width: 38,
  },
  builtinAvatarGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  builtinAvatarOption: {
    alignItems: "center",
    backgroundColor: colors.background,
    borderColor: "transparent",
    borderRadius: 18,
    borderWidth: 2,
    height: 54,
    justifyContent: "center",
    width: 54,
  },
  builtinAvatarOptionActive: {
    backgroundColor: colors.primaryMuted,
    borderColor: colors.primary,
  },
  builtinAvatarImage: {
    borderRadius: 20,
    height: 40,
    width: 40,
  },
  avatarPickButton: {
    alignItems: "center",
    backgroundColor: colors.background,
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    justifyContent: "center",
    gap: spacing.sm,
    marginBottom: spacing.md,
    padding: 14,
  },
  avatarPickText: {
    color: colors.primaryDark,
    fontSize: 14,
    fontWeight: "700",
  },
  avatarRemoveButton: {
    alignItems: "center",
    marginBottom: spacing.md,
    paddingVertical: spacing.xs,
  },
  avatarRemoveText: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: "600",
  },
  profileErrorText: {
    color: colors.danger,
    fontSize: 12,
    lineHeight: 18,
    marginBottom: spacing.md,
    textAlign: "center",
  },
  dialogTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "700",
    marginBottom: spacing.sm,
    textAlign: "center",
  },
  dialogDesc: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 20,
    marginBottom: spacing.xl,
    textAlign: "center",
  },
  dialogButtons: {
    flexDirection: "row",
    gap: spacing.md,
  },
  cancelButton: {
    alignItems: "center",
    backgroundColor: colors.background,
    borderRadius: 16,
    flex: 1,
    padding: 14,
  },
  cancelText: {
    color: colors.text,
    fontWeight: "700",
  },
  saveProfileButton: {
    alignItems: "center",
    backgroundColor: colors.text,
    borderRadius: 16,
    flex: 1,
    padding: 14,
  },
  saveProfileText: {
    color: colors.surfacePure,
    fontWeight: "700",
  },
  dangerButton: {
    alignItems: "center",
    backgroundColor: "#FF6B6B",
    borderRadius: 16,
    flex: 1,
    padding: 14,
  },
  dangerText: {
    color: colors.surfacePure,
    fontWeight: "700",
  },
});
