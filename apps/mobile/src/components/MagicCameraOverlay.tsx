import { CameraView, type CameraType, type FlashMode, useCameraPermissions } from "expo-camera";
import { Camera, ImagePlus, RefreshCw, ShieldCheck, X, Zap } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Animated, Easing, Modal, Platform, Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { colors, spacing } from "../theme";

export type MagicCameraOutcome =
  | { status: "captured"; uri: string }
  | { status: "cancelled" }
  | { message: string; status: "error" };

type MagicCameraOverlayProps = {
  onClose: () => void;
  onFallbackCamera: () => Promise<MagicCameraOutcome>;
  onFinish: (outcome: MagicCameraOutcome) => void;
  onOpenLibrary: () => void;
  visible: boolean;
};

const wait = (duration: number) => new Promise((resolve) => setTimeout(resolve, duration));

export function MagicCameraOverlay({ onClose, onFallbackCamera, onFinish, onOpenLibrary, visible }: MagicCameraOverlayProps) {
  const { height, width } = useWindowDimensions();
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);
  const [mounted, setMounted] = useState(visible);
  const [isCapturing, setIsCapturing] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [cameraSurfaceReady, setCameraSurfaceReady] = useState(false);
  const [cameraAvailable, setCameraAvailable] = useState(true);
  const [cameraMountError, setCameraMountError] = useState("");
  const [facing, setFacing] = useState<CameraType>("back");
  const [flashMode, setFlashMode] = useState<FlashMode>("off");
  const [message, setMessage] = useState("镜头准备中");
  const slide = useRef(new Animated.Value(1)).current;
  const snap = useRef(new Animated.Value(0)).current;
  const flash = useRef(new Animated.Value(0)).current;
  const scan = useRef(new Animated.Value(0)).current;
  const shutterPress = useRef(new Animated.Value(0)).current;

  const hasPermission = permission?.granted === true;
  const canAskAgain = permission?.canAskAgain !== false;
  const cameraBlocked = permission && !permission.granted && !canAskAgain;
  const cameraStarting = hasPermission && cameraAvailable && !cameraMountError && !cameraSurfaceReady;
  const hasLiveCamera = visible && cameraSurfaceReady && cameraAvailable && hasPermission && !cameraMountError;
  const compactLayout = height < 720;
  const screenHeight = height + 80;
  const frameWidth = Math.min(width - 56, 330);
  const frameHeight = Math.min(height * 0.5, frameWidth * 1.34);

  useEffect(() => {
    if (visible) {
      setMounted(true);
      setIsCapturing(false);
      setCameraReady(false);
      setCameraSurfaceReady(false);
      setCameraMountError("");
      setMessage("镜头准备中");
      slide.setValue(1);
      snap.setValue(0);
      flash.setValue(0);
      scan.setValue(0);
      shutterPress.setValue(0);
      Animated.spring(slide, {
        damping: 20,
        mass: 0.9,
        stiffness: 180,
        toValue: 0,
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished) {
          setCameraSurfaceReady(true);
        }
      });
      return;
    }

    setCameraSurfaceReady(false);

    if (!mounted) {
      return;
    }

    Animated.timing(slide, {
      duration: 260,
      easing: Easing.out(Easing.cubic),
      toValue: 1,
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) {
        setMounted(false);
      }
    });
  }, [flash, mounted, scan, shutterPress, slide, snap, visible]);

  useEffect(() => {
    if (!visible) {
      return;
    }

    let active = true;

    if (Platform.OS !== "web") {
      setCameraAvailable(true);
      return () => {
        active = false;
      };
    }

    CameraView.isAvailableAsync()
      .then((available) => {
        if (active) {
          setCameraAvailable(available);
        }
      })
      .catch(() => {
        if (active) {
          setCameraAvailable(true);
        }
      });

    return () => {
      active = false;
    };
  }, [visible]);

  useEffect(() => {
    if (!hasLiveCamera || isCapturing) {
      scan.stopAnimation();
      scan.setValue(0);
      return;
    }

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(scan, {
          duration: 1850,
          easing: Easing.inOut(Easing.quad),
          toValue: 1,
          useNativeDriver: true,
        }),
        Animated.timing(scan, {
          duration: 0,
          toValue: 0,
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [hasLiveCamera, isCapturing, scan]);

  if (!mounted) {
    return null;
  }

  const animateShutter = () => {
    Animated.parallel([
      Animated.sequence([
        Animated.timing(shutterPress, {
          duration: 70,
          easing: Easing.out(Easing.quad),
          toValue: 1,
          useNativeDriver: true,
        }),
        Animated.spring(shutterPress, {
          damping: 12,
          mass: 0.6,
          stiffness: 220,
          toValue: 0,
          useNativeDriver: true,
        }),
      ]),
      Animated.sequence([
        Animated.timing(flash, {
          duration: 70,
          easing: Easing.out(Easing.quad),
          toValue: 1,
          useNativeDriver: true,
        }),
        Animated.timing(flash, {
          duration: 300,
          easing: Easing.out(Easing.cubic),
          toValue: 0,
          useNativeDriver: true,
        }),
      ]),
      Animated.spring(snap, {
        damping: 16,
        mass: 0.8,
        stiffness: 160,
        toValue: 1,
        useNativeDriver: false,
      }),
    ]).start();
  };

  const finishWithFallback = async () => {
    if (isCapturing) {
      return;
    }

    setIsCapturing(true);
    setMessage("正在打开系统相机");
    try {
      const outcome = await onFallbackCamera();
      onFinish(outcome);
    } finally {
      setIsCapturing(false);
    }
  };

  const fireShutter = () => {
    if (isCapturing) {
      return;
    }

    if (!hasLiveCamera) {
      setMessage(cameraBlocked || !cameraAvailable || cameraMountError ? "相机不可用，改用系统相机" : "先开启相机权限");
      return;
    }

    if (!cameraReady) {
      setMessage("镜头还在准备");
      return;
    }

    setIsCapturing(true);
    setMessage("正在拍照");
    animateShutter();
    void runCapture();
  };

  const runCapture = async () => {
    try {
      await wait(180);
      const photo = await cameraRef.current?.takePictureAsync({
        quality: 0.82,
        skipProcessing: false,
      });

      if (!photo?.uri) {
        throw new Error("empty photo uri");
      }

      setMessage("照片已收到");
      await wait(420);
      onFinish({ status: "captured", uri: photo.uri });
    } catch {
      setMessage("拍照失败，试试系统相机");
      await wait(500);
      onFinish({ message: "自定义相机暂时没有拍到照片，请试试系统相机或相册上传。", status: "error" });
    } finally {
      setIsCapturing(false);
    }
  };

  const requestCameraAccess = async () => {
    if (isCapturing) {
      return;
    }
    setMessage("正在请求相机权限");
    const nextPermission = await requestPermission();
    setMessage(nextPermission.granted ? "镜头准备中" : "相机权限未开启");
  };

  const toggleFacing = () => {
    if (isCapturing) {
      return;
    }
    setCameraReady(false);
    setFacing((current) => (current === "back" ? "front" : "back"));
  };

  const toggleFlash = () => {
    if (isCapturing) {
      return;
    }
    setFlashMode((current) => (current === "off" ? "auto" : "off"));
  };

  const translateY = slide.interpolate({ inputRange: [0, 1], outputRange: [0, screenHeight] });
  const viewfinderWidth = snap.interpolate({ inputRange: [0, 1], outputRange: [frameWidth, frameWidth - 28] });
  const viewfinderHeight = snap.interpolate({ inputRange: [0, 1], outputRange: [frameHeight, frameHeight - 42] });
  const viewfinderRadius = snap.interpolate({ inputRange: [0, 1], outputRange: [34, 22] });
  const screenScale = snap.interpolate({ inputRange: [0, 1], outputRange: [1, 0.965] });
  const scanTranslateY = scan.interpolate({ inputRange: [0, 1], outputRange: [0, Math.max(160, frameHeight - 46)] });
  const shutterScale = shutterPress.interpolate({ inputRange: [0, 1], outputRange: [1, 0.82] });

  return (
    <Modal animationType="none" onRequestClose={onClose} transparent visible={mounted}>
      <View style={styles.modalFill}>
        <Animated.View style={[styles.cameraRoot, { transform: [{ translateY }] }]}>
          <Animated.View pointerEvents="none" style={[styles.flash, { opacity: flash }]} />

          <View style={styles.topBar}>
            <Pressable disabled={isCapturing} hitSlop={10} onPress={onClose} style={[styles.closeButton, isCapturing && styles.disabledControl]}>
              <X color={colors.text} size={20} strokeWidth={2.3} />
            </Pressable>
            <View style={styles.brandBlock}>
              <View style={styles.brandMark}>
                <View style={[styles.brandArc, styles.brandArcGreen]} />
                <View style={[styles.brandArc, styles.brandArcYellow]} />
                <View style={[styles.brandArc, styles.brandArcRed]} />
              </View>
              <Text style={styles.docTitle}>拉了吗 Cam</Text>
            </View>
            <View style={styles.privacyBadge}>
              <ShieldCheck color={colors.primaryDark} size={15} strokeWidth={2.2} />
            </View>
          </View>

          <Animated.View
            style={[
              styles.viewfinder,
              {
                borderRadius: viewfinderRadius,
                height: viewfinderHeight,
                transform: [{ scale: screenScale }],
                width: viewfinderWidth,
              },
            ]}
          >
            <View style={styles.previewClip}>
              {hasLiveCamera ? (
                <CameraView
                  ref={cameraRef}
                  active={visible}
                  animateShutter={false}
                  facing={facing}
                  flash={flashMode}
                  mirror={facing === "front"}
                  mode="picture"
                  onCameraReady={() => {
                    setCameraReady(true);
                    setMessage("准备好了");
                  }}
                  onMountError={(event) => {
                    setCameraMountError(event.message || "camera mount error");
                    setMessage("相机启动失败");
                  }}
                  ratio="4:3"
                  style={StyleSheet.absoluteFill}
                />
              ) : (
                <View style={styles.permissionState}>
                  {cameraStarting || (permission === null && cameraAvailable) ? <ActivityIndicator color={colors.primary} size="small" /> : <Camera color={colors.primaryDark} size={30} strokeWidth={2.2} />}
                  <Text style={styles.permissionTitle}>{cameraStarting ? "镜头准备中" : cameraBlocked ? "相机权限未开启" : cameraAvailable ? "开启相机取景" : "这台设备没有可用相机"}</Text>
                  <Text style={styles.permissionText}>
                    {cameraStarting ? "正在准备取景器，不会影响你改用系统相机或相册。" : cameraBlocked || !cameraAvailable || cameraMountError ? "可以先用系统相机，拍好后继续识别。" : "授权后会进入实时取景，不满意也可以从相册上传。"}
                  </Text>
                  {!hasPermission && canAskAgain && cameraAvailable && !cameraMountError ? (
                    <Pressable disabled={isCapturing} onPress={() => void requestCameraAccess()} style={styles.permissionButton}>
                      <Text style={styles.permissionButtonText}>开启相机</Text>
                    </Pressable>
                  ) : null}
                  <Pressable disabled={isCapturing} onPress={() => void finishWithFallback()} style={styles.permissionGhostButton}>
                    <Text style={styles.permissionGhostText}>用系统相机</Text>
                  </Pressable>
                </View>
              )}

              <View pointerEvents="none" style={styles.focusFrame}>
                <View style={[styles.focusCorner, styles.focusTopLeft]} />
                <View style={[styles.focusCorner, styles.focusTopRight]} />
                <View style={[styles.focusCorner, styles.focusBottomLeft]} />
                <View style={[styles.focusCorner, styles.focusBottomRight]} />
              </View>
              {hasLiveCamera ? <Animated.View pointerEvents="none" style={[styles.scanLine, { transform: [{ translateY: scanTranslateY }] }]} /> : null}
            </View>
          </Animated.View>

          <View style={styles.statusPill}>
            <Text style={styles.statusText}>{message}</Text>
          </View>

          {!compactLayout ? (
            <View style={styles.utilityRow}>
              <Pressable disabled={isCapturing || !hasLiveCamera} onPress={toggleFlash} style={[styles.utilityButton, flashMode !== "off" && styles.utilityButtonActive, (!hasLiveCamera || isCapturing) && styles.disabledControl]}>
                <Zap color={flashMode === "off" ? colors.muted : colors.primaryDark} size={17} strokeWidth={2.2} />
              </Pressable>
              <View style={styles.utilityDot} />
              <View style={[styles.utilityButton, styles.utilityStatic]}>
                <Text style={styles.utilityText}>4:3</Text>
              </View>
              <View style={styles.utilityDot} />
              <View style={[styles.utilityButton, styles.utilityStatic]}>
                <Text style={styles.utilityText}>AI</Text>
              </View>
            </View>
          ) : null}

          <View style={styles.controls}>
            <Pressable disabled={isCapturing} onPress={onOpenLibrary} style={[styles.sideControl, isCapturing && styles.disabledControl]}>
              <ImagePlus color={colors.text} size={22} strokeWidth={2.4} />
            </Pressable>

            <View style={styles.shutterRing}>
              <Animated.View style={{ transform: [{ scale: shutterScale }] }}>
                <Pressable accessibilityLabel="拍照" disabled={isCapturing} onPress={fireShutter} style={[styles.shutterButton, isCapturing && styles.shutterBusy]}>
                  <View style={styles.shutterCore} />
                </Pressable>
              </Animated.View>
            </View>

            <Pressable disabled={isCapturing || !hasLiveCamera} onPress={toggleFacing} style={[styles.sideControl, (!hasLiveCamera || isCapturing) && styles.disabledControl]}>
              <RefreshCw color={colors.text} size={21} strokeWidth={2.4} />
            </Pressable>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  brandArc: {
    borderLeftWidth: 3,
    borderRadius: 16,
    borderRightWidth: 3,
    borderTopWidth: 3,
    height: 16,
    position: "absolute",
  },
  brandArcGreen: {
    borderColor: colors.primary,
    left: 2,
    top: 8,
    width: 26,
  },
  brandArcRed: {
    borderColor: colors.danger,
    left: 10,
    top: 0,
    width: 10,
  },
  brandArcYellow: {
    borderColor: colors.timerZenAccent,
    left: 6,
    top: 4,
    width: 18,
  },
  brandBlock: {
    alignItems: "center",
    flex: 1,
    gap: 4,
  },
  brandMark: {
    height: 25,
    width: 30,
  },
  cameraRoot: {
    alignItems: "center",
    backgroundColor: "#F3EEE8",
    flex: 1,
    height: "100%",
    width: "100%",
  },
  closeButton: {
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.72)",
    borderColor: "rgba(51,51,51,0.08)",
    borderRadius: 20,
    borderWidth: StyleSheet.hairlineWidth,
    height: 40,
    justifyContent: "center",
    width: 40,
  },
  controls: {
    alignItems: "center",
    bottom: 48,
    flexDirection: "row",
    justifyContent: "center",
    left: 0,
    paddingHorizontal: 42,
    position: "absolute",
    right: 0,
  },
  disabledControl: {
    opacity: 0.42,
  },
  docTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "800",
    letterSpacing: 0,
  },
  flash: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.surfacePure,
    zIndex: 10,
  },
  focusBottomLeft: {
    borderBottomWidth: 3,
    borderLeftWidth: 3,
    bottom: 16,
    left: 16,
  },
  focusBottomRight: {
    borderBottomWidth: 3,
    borderRightWidth: 3,
    bottom: 16,
    right: 16,
  },
  focusCorner: {
    borderColor: "rgba(255,255,255,0.86)",
    height: 28,
    position: "absolute",
    width: 28,
  },
  focusFrame: {
    ...StyleSheet.absoluteFillObject,
  },
  focusTopLeft: {
    borderLeftWidth: 3,
    borderTopWidth: 3,
    left: 16,
    top: 16,
  },
  focusTopRight: {
    borderRightWidth: 3,
    borderTopWidth: 3,
    right: 16,
    top: 16,
  },
  modalFill: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#F3EEE8",
  },
  permissionButton: {
    backgroundColor: colors.primary,
    borderRadius: 18,
    paddingHorizontal: spacing.lg,
    paddingVertical: 10,
  },
  permissionButtonText: {
    color: colors.surfacePure,
    fontSize: 13,
    fontWeight: "800",
  },
  permissionGhostButton: {
    borderColor: "rgba(255,255,255,0.32)",
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: spacing.lg,
    paddingVertical: 10,
  },
  permissionGhostText: {
    color: colors.surfacePure,
    fontSize: 13,
    fontWeight: "800",
  },
  permissionState: {
    alignItems: "center",
    backgroundColor: "#232622",
    flex: 1,
    gap: spacing.md,
    justifyContent: "center",
    paddingHorizontal: spacing.xl,
  },
  permissionText: {
    color: "rgba(255,255,255,0.72)",
    fontSize: 12,
    lineHeight: 18,
    textAlign: "center",
  },
  permissionTitle: {
    color: colors.surfacePure,
    fontSize: 16,
    fontWeight: "800",
  },
  previewClip: {
    backgroundColor: "#20231F",
    borderRadius: 22,
    flex: 1,
    overflow: "hidden",
    position: "relative",
    width: "100%",
  },
  privacyBadge: {
    alignItems: "center",
    backgroundColor: colors.primaryMuted,
    borderRadius: 20,
    height: 40,
    justifyContent: "center",
    width: 40,
  },
  scanLine: {
    backgroundColor: "rgba(137,181,154,0.95)",
    height: 3,
    left: 18,
    position: "absolute",
    right: 18,
    shadowColor: colors.primary,
    shadowOpacity: 0.9,
    shadowRadius: 16,
    top: 18,
  },
  shutterBusy: {
    opacity: 0.7,
  },
  shutterButton: {
    alignItems: "center",
    backgroundColor: "#F14E4E",
    borderColor: "#211F1D",
    borderRadius: 37,
    borderWidth: 4,
    height: 74,
    justifyContent: "center",
    shadowColor: "#000000",
    shadowOffset: { height: 8, width: 0 },
    shadowOpacity: 0.18,
    shadowRadius: 12,
    width: 74,
  },
  shutterCore: {
    backgroundColor: "rgba(255,255,255,0.22)",
    borderRadius: 22,
    height: 44,
    width: 44,
  },
  shutterRing: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
  },
  sideControl: {
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.78)",
    borderColor: "rgba(51,51,51,0.1)",
    borderRadius: 26,
    borderWidth: StyleSheet.hairlineWidth,
    height: 52,
    justifyContent: "center",
    shadowColor: "#000000",
    shadowOffset: { height: 4, width: 0 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    width: 52,
  },
  statusPill: {
    backgroundColor: "rgba(255,255,255,0.72)",
    borderColor: "rgba(51,51,51,0.08)",
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    marginTop: 18,
    paddingHorizontal: spacing.lg,
    paddingVertical: 8,
  },
  statusText: {
    color: colors.text,
    fontSize: 12,
    fontWeight: "800",
  },
  topBar: {
    alignItems: "center",
    flexDirection: "row",
    paddingBottom: 18,
    paddingHorizontal: spacing.xl,
    paddingTop: 48,
    width: "100%",
  },
  utilityButton: {
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.74)",
    borderRadius: 20,
    height: 40,
    justifyContent: "center",
    minWidth: 40,
    paddingHorizontal: 12,
  },
  utilityButtonActive: {
    backgroundColor: colors.primaryMuted,
  },
  utilityDot: {
    backgroundColor: "rgba(51,51,51,0.2)",
    borderRadius: 2,
    height: 4,
    width: 4,
  },
  utilityRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 10,
    marginTop: 18,
  },
  utilityStatic: {
    opacity: 0.86,
  },
  utilityText: {
    color: colors.text,
    fontSize: 12,
    fontWeight: "800",
  },
  viewfinder: {
    backgroundColor: "#171717",
    borderColor: "#0F0F0E",
    borderWidth: 9,
    justifyContent: "center",
    marginTop: 14,
    overflow: "hidden",
    padding: 11,
    shadowColor: "#000000",
    shadowOffset: { height: 24, width: 0 },
    shadowOpacity: 0.2,
    shadowRadius: 34,
  },
});
